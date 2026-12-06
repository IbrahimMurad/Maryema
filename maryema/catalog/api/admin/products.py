"""The admin's products table and the changes made from it."""

from typing import Literal

from django.http import HttpRequest
from ninja import Field
from ninja import Query
from ninja import Router
from ninja import Schema

from maryema.catalog import admin_selectors
from maryema.catalog import services
from maryema.catalog.models import Product

from .schemas import ProductRefOut

router = Router()

StatusName = Literal["published", "draft", "archived"]


class ListQuery(Schema):
    q: str = ""
    category: int | None = None  # its sub-categories too
    status: StatusName | None = None


class CategoryRefOut(Schema):
    id: int
    name: str
    parent: str | None  # the top-level category's name, for a sub-category


class ProductRowOut(ProductRefOut):
    category: CategoryRefOut
    price: float
    sale_price: float | None
    variant_count: int
    color_count: int
    size_count: int
    stock_total: int
    out_count: int

    @staticmethod
    def resolve_category(obj: Product) -> dict:
        category = obj.category
        parent = category.parent
        return {
            "id": category.pk,
            "name": category.name_ar,
            "parent": parent.name_ar if parent else None,
        }


class CountsOut(Schema):
    all: int
    published: int
    draft: int
    archived: int


class ProductListOut(Schema):
    items: list[ProductRowOut]
    counts: CountsOut
    shop_total: int
    shop_published: int


class StatusChangeIn(Schema):
    ids: list[int] = Field(min_length=1, max_length=500)
    status: StatusName


class StatusOut(Schema):
    done: list[int]
    skipped: list[int]  # not ready to publish


@router.get("", response=ProductListOut, summary="Products table")
def product_list(
    request: HttpRequest, query: Query[ListQuery]
) -> admin_selectors.ProductList:
    """Search, category and status tab; counts per tab for the same search."""
    return admin_selectors.product_list(query.q, query.category, query.status)


@router.post("/status", response=StatusOut, summary="Change status")
def set_status(request: HttpRequest, payload: StatusChangeIn) -> services.StatusChange:
    """Publish, draft or archive products. Publishing skips any not ready."""
    return services.set_status(payload.ids, payload.status)
