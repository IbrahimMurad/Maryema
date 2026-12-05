"""Storefront output: names arrive in the shopper's language (Accept-Language).

Fields like `name` read the model's localized properties, so the same schema
answers in Arabic or English. Prices are plain numbers; totals that matter are
computed on the server with Decimal.
"""

from __future__ import annotations

from ninja import Field
from ninja import Schema

from maryema.catalog.models import Category
from maryema.catalog.models import Product
from maryema.catalog.models import ProductImage
from maryema.catalog.models import Variant
from maryema.catalog.selectors import Sort
from maryema.catalog.selectors import photo_for
from maryema.catalog.selectors import product_specs


class ColorOut(Schema):
    id: int
    name: str
    hex: str


class SizeOut(Schema):
    id: int
    name: str
    single: bool = Field(alias="is_single")  # one size / free size


class ImageOut(Schema):
    url: str
    alt: str
    color_id: int | None

    @staticmethod
    def resolve_url(obj: ProductImage) -> str:
        return obj.image.url


class CategoryRefOut(Schema):
    id: int
    slug: str
    name: str


class SubcategoryOut(CategoryRefOut):
    count: int = Field(alias="product_count")


class CategoryOut(SubcategoryOut):
    image: str | None
    size_guide: str
    subcategories: list[SubcategoryOut]


class ProductCardOut(Schema):
    id: int
    slug: str
    name: str
    price: float
    sale_price: float | None
    is_new: bool
    sold_out: bool = Field(alias="is_sold_out")
    cover: ImageOut | None
    colors: list[ColorOut]

    @staticmethod
    def resolve_colors(obj: Product) -> list:
        return obj.color_options()


class SpecOut(Schema):
    name: str
    values: list[str]


class VariantOut(Schema):
    id: int
    color_id: int
    size_id: int
    stock: int


class ProductDetailOut(ProductCardOut):
    description: str
    care: str
    category: CategoryRefOut
    section: CategoryRefOut  # the top-level category: page title, size guide
    size_guide: str
    sizes: list[SizeOut]
    variants: list[VariantOut]
    images: list[ImageOut]
    specs: list[SpecOut]

    @staticmethod
    def resolve_section(obj: Product) -> Category:
        return obj.category.parent or obj.category

    @staticmethod
    def resolve_size_guide(obj: Product) -> str:
        return (obj.category.parent or obj.category).size_guide

    @staticmethod
    def resolve_sizes(obj: Product) -> list:
        return obj.size_options()

    @staticmethod
    def resolve_variants(obj: Product) -> list:
        return list(obj.variants.all())

    @staticmethod
    def resolve_images(obj: Product) -> list:
        return list(obj.images.all())

    @staticmethod
    def resolve_specs(obj: Product) -> list[SpecOut]:
        return [
            SpecOut(name=attribute.name, values=[value.value for value in values])
            for attribute, values in product_specs(obj)
        ]


class FacetsOut(Schema):
    count: int
    colors: list[ColorOut]
    sizes: list[SizeOut]


class BagProductOut(Schema):
    id: int
    slug: str
    name: str
    price: float
    sale_price: float | None


class BagVariantOut(Schema):
    id: int
    stock: int
    product: BagProductOut
    color: ColorOut
    size: SizeOut
    image: ImageOut | None

    @staticmethod
    def resolve_image(obj: Variant) -> ProductImage | None:
        return photo_for(obj.product, obj.color_id)


class ProductQuery(Schema):
    """Query string of the product list and its facets.

    Repeat a list parameter for several values: ?colors=3&colors=7.
    """

    category: str = ""
    q: str = Field("", max_length=100)
    new: bool = False
    sale: bool = False
    ids: list[int] = Field(default_factory=list, max_length=100)
    colors: list[int] = Field(default_factory=list)
    sizes: list[int] = Field(default_factory=list)
    in_stock: bool = False
    sort: Sort = Sort.NEW
