"""The storefront's catalog endpoints: read-only and open to everyone."""

from django.http import HttpRequest
from ninja import Query
from ninja import Router
from ninja.pagination import PageNumberPagination
from ninja.pagination import paginate

from maryema.catalog import selectors
from maryema.catalog.models import Product
from maryema.catalog.models import Variant

from .schemas import BagVariantOut
from .schemas import CategoryOut
from .schemas import FacetsOut
from .schemas import ProductCardOut
from .schemas import ProductDetailOut
from .schemas import ProductQuery

router = Router(tags=["catalog"])


def _filters(query: ProductQuery) -> selectors.ProductFilters:
    return selectors.ProductFilters(
        category=query.category,
        q=query.q.strip(),
        new=query.new,
        sale=query.sale,
        ids=tuple(query.ids),
        colors=tuple(query.colors),
        sizes=tuple(query.sizes),
        in_stock=query.in_stock,
    )


@router.get("/categories", response=list[CategoryOut], summary="Category tree")
def categories(request: HttpRequest) -> list[selectors.CategoryNode]:
    return selectors.category_tree()


@router.get("/products", response=list[ProductCardOut], summary="Product list")
@paginate(PageNumberPagination, page_size=24, max_page_size=100)
def products(request: HttpRequest, query: Query[ProductQuery]) -> object:
    """A category page, "new in", sales, search results or saved pieces (ids)."""
    return selectors.product_list(_filters(query), query.sort)


@router.get("/products/facets", response=FacetsOut, summary="Filter sheet options")
def facets(request: HttpRequest, query: Query[ProductQuery]) -> selectors.Facets:
    """How many pieces the filters match, and which colours and sizes to offer."""
    return selectors.product_facets(_filters(query))


@router.get("/products/{slug}", response=ProductDetailOut, summary="Product page")
def product(request: HttpRequest, slug: str) -> Product:
    return selectors.product_detail(slug)


@router.get(
    "/products/{slug}/related",
    response=list[ProductCardOut],
    summary="You may also like",
)
def related(request: HttpRequest, slug: str) -> list[Product]:
    return selectors.related_products(slug)


@router.get("/variants", response=list[BagVariantOut], summary="Bag lines")
def variants(request: HttpRequest, ids: list[int] = Query(...)) -> list[Variant]:  # noqa: B008
    """?ids=4&ids=9: the bag's variants with today's price and stock."""
    return selectors.bag_variants(ids[:100])
