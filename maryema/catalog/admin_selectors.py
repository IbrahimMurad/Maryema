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
from django.db.models import Q
from django.db.models import QuerySet
from django.db.models import Subquery
from django.db.models import Sum
from django.db.models.functions import Coalesce

from .models import Category
from .models import Product
from .models import ProductImage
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
    """Adds image_count, color_count, size_count, stock_total and out_count."""
    return products.annotate(
        image_count=_per_product(ProductImage, Count("pk")),
        color_count=_per_product(Variant, Count("color", distinct=True)),
        size_count=_per_product(Variant, Count("size", distinct=True)),
        stock_total=_per_product(Variant, Sum("stock")),
        out_count=_per_product(Variant, Count("pk"), stock=0),
    )


def gaps_of(product: Product) -> list[str]:
    """publish_gaps for a product from with_totals()."""
    return publish_gaps(
        name_en=product.name_en,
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
