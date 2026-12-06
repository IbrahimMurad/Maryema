"""Shapes of the admin's product endpoints: the table and the editor."""

from datetime import datetime
from decimal import Decimal
from typing import Literal

from ninja import Field
from ninja import Schema
from pydantic import field_validator

from maryema.catalog.models import Product
from maryema.catalog.rules import MAX_IMAGES

from .schemas import ProductRefOut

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
    category: CategoryRefOut | None  # a draft may not have one yet
    price: float
    sale_price: float | None
    variant_count: int
    color_count: int
    size_count: int
    stock_total: int
    out_count: int

    @staticmethod
    def resolve_category(obj: Product) -> dict | None:
        category = obj.category
        if category is None:
            return None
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


# The editor ------------------------------------------------------------------


class ImageIn(Schema):
    id: int
    color_id: int | None = None
    alt: str = Field("", max_length=160)


class StockIn(Schema):
    color_id: int
    size_id: int
    stock: int = Field(ge=0, le=9999)


class ProductIn(Schema):
    """A draft needs only its Arabic name; publishing needs the rest."""

    name_ar: str = Field(min_length=1, max_length=120)
    name_en: str = Field("", max_length=120)
    description_ar: str = Field("", max_length=600)
    description_en: str = Field("", max_length=600)
    category_id: int | None = None  # a sub-category, or a top-level one
    price: Decimal = Field(Decimal(0), ge=0, le=1_000_000, decimal_places=2)
    sale_price: Decimal | None = Field(None, ge=0, le=1_000_000, decimal_places=2)
    status: StatusName = "draft"
    attribute_value_ids: list[int] = Field(default_factory=list, max_length=100)
    images: list[ImageIn] = Field(default_factory=list, max_length=MAX_IMAGES)
    stock: list[StockIn] = Field(default_factory=list, max_length=500)

    @field_validator(
        "name_ar", "name_en", "description_ar", "description_en", mode="before"
    )
    @classmethod
    def strip(cls, value: object) -> object:
        return value.strip() if isinstance(value, str) else value


class EditImageOut(Schema):
    id: int
    url: str
    color_id: int | None
    alt: str


class StockOut(Schema):
    color_id: int
    size_id: int
    stock: int


class ProductEditOut(Schema):
    id: int
    slug: str
    name_ar: str
    name_en: str
    description_ar: str
    description_en: str
    category_id: int | None
    price: float
    sale_price: float | None
    status: str
    attribute_value_ids: list[int]
    images: list[EditImageOut]
    stock: list[StockOut]  # each colour in the order it was added
    updated_at: datetime

    @staticmethod
    def resolve_attribute_value_ids(obj: Product) -> list[int]:
        return [value.pk for value in obj.attribute_values.all()]

    @staticmethod
    def resolve_images(obj: Product) -> list[dict]:
        return [
            {"id": i.pk, "url": i.image.url, "color_id": i.color_id, "alt": i.alt_text}
            for i in obj.images.all()
        ]

    @staticmethod
    def resolve_stock(obj: Product) -> list[dict]:
        return [
            {"color_id": v.color_id, "size_id": v.size_id, "stock": v.stock}
            for v in obj.variants.all()
        ]


class InvalidOut(Schema):
    detail: str
    errors: dict[str, str]  # field → required, not_below_price, unknown…


class UploadOut(Schema):
    id: int
    url: str


class RejectedOut(Schema):
    detail: str
    code: str  # too_big or not_image
