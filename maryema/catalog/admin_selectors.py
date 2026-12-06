"""Reads for the owner's admin. The storefront's reads are in selectors.py.

Counts and sums over a product's variants and photos are subqueries rather
than joins: two joins in one query would multiply each other's rows.
"""

from __future__ import annotations

from dataclasses import dataclass
from dataclasses import field
from typing import Any
from typing import Literal

from django.db.models import Count
from django.db.models import IntegerField
from django.db.models import Model
from django.db.models import OuterRef
from django.db.models import Prefetch
from django.db.models import Q
from django.db.models import QuerySet
from django.db.models import Subquery
from django.db.models import Sum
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
from .rules import LOW_STOCK
from .rules import publish_gaps


def _per_product(model: type[Model], value: Any, **filters: Any) -> Coalesce:
    rows = (
        model._default_manager.filter(product=OuterRef("pk"), **filters)
        .order_by()
        .values("product")
        .annotate(value=value)
        .values("value")
    )
    return Coalesce(Subquery(rows, output_field=IntegerField()), 0)


def with_totals(products: QuerySet[Product]) -> QuerySet[Product]:
    """Adds image_count, variant_count, color_count, size_count, stock_total
    and out_count."""
    return products.annotate(
        image_count=_per_product(ProductImage, Count("pk")),
        variant_count=_per_product(Variant, Count("pk")),
        color_count=_per_product(Variant, Count("color", distinct=True)),
        size_count=_per_product(Variant, Count("size", distinct=True)),
        stock_total=_per_product(Variant, Sum("stock")),
        out_count=_per_product(Variant, Count("pk"), stock=0),
    )


def gaps_of(product: Product) -> list[str]:
    """publish_gaps for a product from with_totals()."""
    return publish_gaps(
        name_en=product.name_en,
        category=product.category_id is not None,
        price=product.price,
        images=product.image_count,  # type: ignore[attr-defined]
        colors=product.color_count,  # type: ignore[attr-defined]
        sizes=product.size_count,  # type: ignore[attr-defined]
    )


@dataclass(frozen=True)
class Stats:
    published: int
    drafts: int
    pieces_out: int  # colour-and-size pieces sold out in published products
    categories: int
    top_categories: int


@dataclass(frozen=True)
class Piece:
    color: str
    size: str


@dataclass(frozen=True)
class Attention:
    """A product the owner should look at, and why."""

    product: Product
    kind: Literal["draft", "sold_out", "low"]
    missing: list[str] = field(default_factory=list)  # draft: publish_gaps
    sizes_out: list[str] = field(default_factory=list)  # gone in every colour
    pieces_out: list[Piece] = field(default_factory=list)  # gone, the rest
    pieces_left: int = 0


@dataclass(frozen=True)
class Dashboard:
    stats: Stats
    active_products: int  # everything but the archive: the sidebar's count
    attention: list[Attention]
    attention_count: int
    recent: list[Product]


def _attention(product: Product) -> Attention:
    if product.status == Product.Status.DRAFT:
        return Attention(product, "draft", missing=gaps_of(product))
    if not product.out_count:  # type: ignore[attr-defined]
        return Attention(product, "low", pieces_left=product.stock_total)  # type: ignore[attr-defined]

    variants = sorted(
        product.variants.all(), key=lambda v: (v.size.position, v.size_id, v.pk)
    )
    by_size: dict[int, list[Variant]] = {}
    for variant in variants:
        by_size.setdefault(variant.size_id, []).append(variant)
    gone = {size for size, group in by_size.items() if all(not v.stock for v in group)}
    return Attention(
        product,
        "sold_out",
        sizes_out=[by_size[size][0].size.name_ar for size in by_size if size in gone],
        pieces_out=[
            Piece(v.color.name_ar, v.size.name_ar)
            for v in variants
            if not v.stock and v.size_id not in gone
        ],
    )


def dashboard(attention_limit: int = 5, recent_limit: int = 6) -> Dashboard:
    products = Product.objects.all()
    counts = products.aggregate(
        published=Count("pk", filter=Q(status=Product.Status.PUBLISHED)),
        drafts=Count("pk", filter=Q(status=Product.Status.DRAFT)),
        active=Count("pk", filter=~Q(status=Product.Status.ARCHIVED)),
    )
    categories = Category.objects.aggregate(
        total=Count("pk"), top=Count("pk", filter=Q(parent=None))
    )
    stats = Stats(
        published=counts["published"],
        drafts=counts["drafts"],
        pieces_out=Variant.objects.filter(
            product__status=Product.Status.PUBLISHED, stock=0
        ).count(),
        categories=categories["total"],
        top_categories=categories["top"],
    )

    incomplete = Q(name_en="") | Q(price__lte=0) | Q(image_count=0) | Q(color_count=0)
    needs_look = with_totals(products).filter(
        (Q(status=Product.Status.DRAFT) & incomplete)
        | (
            Q(status=Product.Status.PUBLISHED)
            & (Q(out_count__gt=0) | Q(stock_total__lte=LOW_STOCK))
        )
    )
    shown = needs_look.prefetch_related("images", "variants__color", "variants__size")
    return Dashboard(
        stats=stats,
        active_products=counts["active"],
        attention=[_attention(p) for p in shown[:attention_limit]],
        attention_count=needs_look.count(),
        recent=list(
            products.order_by("-updated_at").prefetch_related("images")[:recent_limit]
        ),
    )


STATUS_COUNTS = {
    "all": Count("pk"),
    "published": Count("pk", filter=Q(status=Product.Status.PUBLISHED)),
    "draft": Count("pk", filter=Q(status=Product.Status.DRAFT)),
    "archived": Count("pk", filter=Q(status=Product.Status.ARCHIVED)),
}


@dataclass(frozen=True)
class ProductList:
    items: list[Product]  # with_totals(), category and parent, photos
    counts: dict[str, int]  # per status tab, within the search and category
    shop_total: int
    shop_published: int


def product_list(
    q: str = "", category: int | None = None, status: str | None = None
) -> ProductList:
    """The products table: searched, in a category (with its sub-categories),
    then one status tab. Newest first."""
    found = Product.objects.all()
    if category is not None:
        picked = Category.objects.filter(pk=category).first()
        found = found.in_category(picked) if picked else found.none()
    if q.strip():
        found = found.search(q)
    shown = found.filter(status=status) if status else found
    shop = Product.objects.aggregate(**STATUS_COUNTS)
    return ProductList(
        items=list(
            with_totals(shown)
            .select_related("category__parent")
            .prefetch_related("images")
        ),
        counts=found.aggregate(**STATUS_COUNTS),
        shop_total=shop["all"],
        shop_published=shop["published"],
    )


def _with_product_count(categories: QuerySet[Category]) -> QuerySet[Category]:
    return categories.annotate(product_count=Count("products"))


def categories() -> list[Category]:
    """Every category, each top-level one followed by its sub-categories,
    with product_count: products filed directly under it."""
    rows = list(_with_product_count(Category.objects.order_by("position", "id")))
    children: dict[int | None, list[Category]] = {}
    for row in rows:
        children.setdefault(row.parent_id, []).append(row)
    return [
        row
        for top in children.get(None, [])
        for row in [top, *children.get(top.pk, [])]
    ]


def category(pk: int) -> Category:
    """One category, with product_count as categories() gives it. Raises Http404."""
    return get_object_or_404(_with_product_count(Category.objects.all()), pk=pk)


def product_for_editor(pk: int) -> Product:
    """One product with everything the editor shows. Raises Http404."""
    return get_object_or_404(
        Product.objects.prefetch_related(
            "images",
            "attribute_values",
            Prefetch("variants", Variant.objects.order_by("pk")),
        ),
        pk=pk,
    )


def _stocked_in() -> Count:
    return Count("variants__product", distinct=True)


def colors() -> QuerySet[Color]:
    """With product_count: products stocked in the colour."""
    # Meta.ordering doesn't apply to aggregating queries: order explicitly.
    return Color.objects.annotate(product_count=_stocked_in()).order_by("name_ar")


def color(pk: int) -> Color:
    """One colour, with product_count. Raises Http404."""
    return get_object_or_404(colors(), pk=pk)


def sizes() -> QuerySet[Size]:
    """In size order, with product_count."""
    return Size.objects.annotate(product_count=_stocked_in()).order_by("position", "id")


def size(pk: int) -> Size:
    """One size, with product_count. Raises Http404."""
    return get_object_or_404(sizes(), pk=pk)


def _values() -> QuerySet[AttributeValue]:
    return AttributeValue.objects.annotate(product_count=Count("products")).order_by(
        "position", "id"
    )


def attributes() -> QuerySet[Attribute]:
    """In the specs table's order, each with its values. product_count: on the
    attribute, products with any of its values; on each value, with that one."""
    return (
        Attribute.objects.annotate(
            product_count=Count("values__products", distinct=True)
        )
        .order_by("position", "id")
        .prefetch_related(Prefetch("values", _values()))
    )


def attribute(pk: int) -> Attribute:
    """One attribute, as attributes() gives it. Raises Http404."""
    return get_object_or_404(attributes(), pk=pk)


def attribute_value(pk: int) -> AttributeValue:
    """One value, with product_count. Raises Http404."""
    return get_object_or_404(_values(), pk=pk)
