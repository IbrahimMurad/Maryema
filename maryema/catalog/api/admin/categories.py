"""The admin's categories: the tree, and adding, renaming, moving, deleting."""

from django.http import HttpRequest
from django.shortcuts import get_object_or_404
from ninja import Field
from ninja import Router
from ninja import Schema
from ninja import Status

from maryema.catalog import admin_selectors
from maryema.catalog.models import Category
from maryema.catalog.services import categories as services

from .schemas import InvalidOut

router = Router()


class CategoryOut(Schema):
    id: int
    parent_id: int | None
    name_ar: str
    name_en: str
    slug: str
    image: str | None
    size_guide: str
    position: int
    product_count: int  # filed directly under it

    @staticmethod
    def resolve_image(obj: Category) -> str | None:
        return obj.image.url if obj.image else None


class CategoryIn(Schema):
    name_ar: str = Field(max_length=64)
    name_en: str = Field(max_length=64)
    parent_id: int | None = None  # none: a top-level section


class InUseOut(Schema):
    detail: str
    products: int  # its sub-categories' included
    subcategories: int


@router.get("", response=list[CategoryOut], summary="Categories")
def categories(request: HttpRequest) -> list[Category]:
    """Each top-level category followed by its sub-categories."""
    return admin_selectors.categories()


def _saved(payload: CategoryIn, category: Category | None, code: int) -> object:
    data = services.CategoryData(**payload.model_dump())
    try:
        saved = services.save_category(data, category)
    except services.CategoryInvalidError as error:
        return Status(400, {"detail": str(error), "errors": error.errors})
    return Status(code, admin_selectors.category(saved.pk))


@router.post("", response={201: CategoryOut, 400: InvalidOut}, summary="Add category")
def create(request: HttpRequest, payload: CategoryIn) -> object:
    """400 errors: name_ar / name_en required or duplicate; parent_id
    unknown or too_deep."""
    return _saved(payload, None, 201)


@router.put(
    "/{int:category_id}",
    response={200: CategoryOut, 400: InvalidOut},
    summary="Rename or move category",
)
def update(request: HttpRequest, category_id: int, payload: CategoryIn) -> object:
    """As adding, and parent_id has_children: a section with sub-categories
    stays at the top level."""
    return _saved(payload, get_object_or_404(Category, pk=category_id), 200)


@router.delete(
    "/{int:category_id}",
    response={204: None, 409: InUseOut},
    summary="Delete category",
)
def delete(request: HttpRequest, category_id: int) -> object:
    """Only an empty category; 409 says what's still filed under it."""
    category = get_object_or_404(Category, pk=category_id)
    try:
        services.delete_category(category)
    except services.CategoryInUseError as error:
        return Status(
            409,
            {
                "detail": str(error),
                "products": error.products,
                "subcategories": error.subcategories,
            },
        )
    return Status(204, None)
