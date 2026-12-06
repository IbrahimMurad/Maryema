"""The admin's categories."""

from django.http import HttpRequest
from ninja import Router
from ninja import Schema

from maryema.catalog import admin_selectors
from maryema.catalog.models import Category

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


@router.get("", response=list[CategoryOut], summary="Categories")
def categories(request: HttpRequest) -> list[Category]:
    """Each top-level category followed by its sub-categories."""
    return admin_selectors.categories()
