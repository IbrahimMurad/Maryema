"""Reads for the storefront. Every catalog query the public API makes lives here.

The API layer stays thin: it parses input, calls a selector and hands the
result to a schema. Selectors return querysets or model instances whose
related rows are already loaded, so schemas never trigger extra queries.
"""

from __future__ import annotations

from dataclasses import dataclass
from dataclasses import field
from enum import StrEnum

from django.db.models import Count
from django.db.models import Exists
from django.db.models import OuterRef
from django.db.models import Prefetch
from django.db.models import QuerySet
from django.db.models.functions import Coalesce
from django.shortcuts import get_object_or_404

from .models import Attribute
from .models import AttributeValue
from .models import Category
from .models import Color
from .models import Product
from .models import ProductImage
from .models import Size
from .models import Variant


class Sort(StrEnum):
    NEW = "new"
    PRICE_LOW = "price_low"
    PRICE_HIGH = "price_high"


_ORDER = {
    Sort.NEW: ("-published_at", "-id"),
    Sort.PRICE_LOW: ("price_now", "-published_at", "-id"),
    Sort.PRICE_HIGH: ("-price_now", "-published_at", "-id"),
}


@dataclass(frozen=True)
class ProductFilters:
    """What a product list shows.

    The first group picks the set (a category page, "new in", search results);
    the second narrows it, the way the filter sheet does. Facets describe the
    first group only, so a colour never disappears from the sheet once ticked.
    """

    category: str = ""  # slug; sub-categories are included
    q: str = ""
    new: bool = False
    sale: bool = False
    ids: tuple[int, ...] = ()

    colors: tuple[int, ...] = ()
    sizes: tuple[int, ...] = ()  # only sizes with stock count
    in_stock: bool = False


@dataclass
class CategoryNode:
    """A category with its published-piece count and its sub-categories."""

    category: Category
    product_count: int = 0
    subcategories: list[CategoryNode] = field(default_factory=list)

    # Read straight off the node by the schema.
    @property
    def id(self) -> int:
        return self.category.pk

    @property
    def slug(self) -> str:
        return self.category.slug

    @property
    def name(self) -> str:
        return self.category.name

    @property
    def image(self) -> str | None:
        return self.category.image.url if self.category.image else None

    @property
    def size_guide(self) -> str:
        return self.category.size_guide


@dataclass(frozen=True)
class Facets:
    count: int
    colors: list[Color]
    sizes: list[Size]


# ── building blocks ──────────────────────────────────────────────────────────


def _with_card_data(products: QuerySet[Product]) -> QuerySet[Product]:
    """Everything a product card shows: cover photo, colour dots, sold-out."""
    return products.select_related("category").prefetch_related(
        Prefetch("images", queryset=ProductImage.objects.select_related("color")),
        Prefetch(
            "variants",
            queryset=Variant.objects.select_related("color", "size").order_by("id"),
        ),
    )


def _base(filters: ProductFilters) -> QuerySet[Product]:
    products = Product.objects.published()
    if filters.ids:
        products = products.filter(pk__in=filters.ids)
    if filters.category:
        category = get_object_or_404(Category, slug=filters.category)
        products = products.in_category(category)
    if filters.q:
        products = products.search(filters.q)
    if filters.new:
        products = products.new()
    if filters.sale:
        products = products.on_sale()
    return products


def _variant_exists(**lookups: object) -> Exists:
    return Exists(Variant.objects.filter(product=OuterRef("pk"), **lookups))


def _narrow(products: QuerySet[Product], filters: ProductFilters) -> QuerySet[Product]:
    # Exists() rather than a join: a product with three matching variants
    # must still appear once, without DISTINCT.
    if filters.colors:
        products = products.filter(_variant_exists(color__in=filters.colors))
    if filters.sizes:
        products = products.filter(_variant_exists(size__in=filters.sizes, stock__gt=0))
    if filters.in_stock:
        products = products.filter(_variant_exists(stock__gt=0))
    return products


# ── selectors ────────────────────────────────────────────────────────────────


def category_tree() -> list[CategoryNode]:
    """Top-level categories with their sub-categories, in the owner's order.

    Two queries whatever the size of the tree. A parent's count includes its
    sub-categories' published pieces.
    """
    counts = dict(
        Product.objects.published()
        .order_by()  # drop the default ordering, or it splits the GROUP BY
        .values_list("category")
        .annotate(n=Count("id"))
        .values_list("category", "n")
    )
    nodes = {
        category.pk: CategoryNode(category, counts.get(category.pk, 0))
        for category in Category.objects.all()
    }
    roots = []
    for node in nodes.values():  # dicts keep the queryset's order
        parent_id = node.category.parent_id
        if parent_id is None:
            roots.append(node)
            continue
        nodes[parent_id].subcategories.append(node)
        nodes[parent_id].product_count += node.product_count
    return roots


def product_list(filters: ProductFilters, sort: Sort = Sort.NEW) -> QuerySet[Product]:
    products = _narrow(_base(filters), filters)
    if sort is not Sort.NEW:
        products = products.annotate(price_now=Coalesce("sale_price", "price"))
    return _with_card_data(products.order_by(*_ORDER[sort]))


def product_facets(filters: ProductFilters) -> Facets:
    """The filter sheet: matching count, and the colours and sizes to offer."""
    base = _base(filters)
    variants = Variant.objects.filter(product__in=base.values("pk"))
    colors = Color.objects.filter(Exists(variants.filter(color=OuterRef("pk"))))
    sizes = (
        Size.objects.filter(Exists(variants.filter(size=OuterRef("pk"))))
        # nothing to choose between in a one-size or free-size piece
        .exclude(group__in=[Size.Group.ONE, Size.Group.FREE])
    )
    return Facets(
        count=_narrow(base, filters).count(), colors=list(colors), sizes=list(sizes)
    )


def product_detail(slug: str) -> Product:
    values = AttributeValue.objects.select_related("attribute").order_by(
        "attribute__position", "attribute__id", "position", "id"
    )
    products = _with_card_data(
        Product.objects.published().select_related("category__parent")
    ).prefetch_related(Prefetch("attribute_values", queryset=values))
    return get_object_or_404(products, slug=slug)


def product_specs(product: Product) -> list[tuple[Attribute, list[AttributeValue]]]:
    """The specs table: each attribute once, with all its values in order."""
    specs: dict[int, tuple[Attribute, list[AttributeValue]]] = {}
    for value in product.attribute_values.all():
        specs.setdefault(value.attribute_id, (value.attribute, []))[1].append(value)
    return list(specs.values())


def related_products(slug: str, limit: int = 4) -> list[Product]:
    """More from the same section, topped up with new pieces from others."""
    product = get_object_or_404(
        Product.objects.published().select_related("category__parent"), slug=slug
    )
    section = product.category.parent or product.category
    newest = Product.objects.published().order_by("-published_at", "-id")
    related = list(
        _with_card_data(newest.in_category(section).exclude(pk=product.pk))[:limit]
    )
    if len(related) < limit:
        others = newest.new().exclude(category__path__startswith=section.path)
        related += _with_card_data(others)[: limit - len(related)]
    return related


def bag_variants(ids: list[int]) -> list[Variant]:
    """The bag's lines as they stand now: price, stock and photo may have changed.

    Variants of products that were unpublished are left out, so the bag can
    drop them.
    """
    images = ProductImage.objects.select_related("color")
    return list(
        Variant.objects.filter(pk__in=ids, product__status=Product.Status.PUBLISHED)
        .select_related("product", "color", "size")
        .prefetch_related(Prefetch("product__images", queryset=images))
    )


def photo_for(product: Product, color_id: int) -> ProductImage | None:
    """The first photo tagged with the colour, else the cover."""
    images = list(product.images.all())
    for image in images:
        if image.color_id == color_id:
            return image
    return images[0] if images else None
