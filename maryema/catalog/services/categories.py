"""The category tree: two levels, names unique among siblings."""

from __future__ import annotations

from dataclasses import dataclass

from django.db import IntegrityError
from django.db import transaction
from django.db.models import Max
from django.db.models import ProtectedError

from maryema.core.text import normalize_search

from ..models import Category
from ..models import Product


@dataclass(frozen=True)
class CategoryData:
    name_ar: str
    name_en: str
    parent_id: int | None  # None: a top-level section


class CategoryInvalidError(Exception):
    """errors: field → code.

    name_ar / name_en: required or duplicate (a sibling has it, spelled
    either way). parent_id: unknown, too_deep (the parent is a sub-category)
    or has_children (a section with sub-categories stays at the top level).
    """

    def __init__(self, errors: dict[str, str]) -> None:
        super().__init__("The category can't be saved as it is.")
        self.errors = errors


class CategoryInUseError(Exception):
    """Products or sub-categories are filed under it: they'd have nowhere to go."""

    def __init__(self, products: int, subcategories: int) -> None:
        super().__init__("Move what's filed under this category first.")
        self.products = products
        self.subcategories = subcategories


def _parent_problem(parent_id: int | None, category: Category | None) -> str | None:
    if parent_id is None:
        return None
    parent = Category.objects.filter(pk=parent_id).first()
    if parent is None or (category is not None and parent.pk == category.pk):
        return "unknown"
    if parent.parent_id is not None:
        return "too_deep"
    if category is not None and category.children.exists():
        return "has_children"
    return None


def _problems(data: CategoryData, category: Category | None) -> dict[str, str]:
    errors: dict[str, str] = {}
    if problem := _parent_problem(data.parent_id, category):
        errors["parent_id"] = problem
    siblings = Category.objects.filter(parent_id=data.parent_id)
    if category is not None:
        siblings = siblings.exclude(pk=category.pk)
    taken = siblings.values_list("name_ar", "name_en")
    for index, field in enumerate(("name_ar", "name_en")):
        name = normalize_search(getattr(data, field))
        if not name:
            errors[field] = "required"
        elif any(normalize_search(names[index]) == name for names in taken):
            errors[field] = "duplicate"
    return errors


def _refresh_search(category: Category) -> None:
    """Products find themselves by their category's names: rewrite theirs."""
    products = Product.objects.filter(category__path__startswith=category.path)
    for product in products.select_related("category__parent"):
        product.refresh_search_text()


def save_category(data: CategoryData, category: Category | None = None) -> Category:
    """Adds a category, or renames or moves one. A moved or new one goes last
    among its new siblings."""
    if errors := _problems(data, category):
        raise CategoryInvalidError(errors)
    creating = category is None
    category = category or Category()
    before = (category.name_ar, category.name_en, category.parent_id)
    category.name_ar = data.name_ar.strip()
    category.name_en = data.name_en.strip()
    if creating or category.parent_id != data.parent_id:
        category.parent_id = data.parent_id
        last = Category.objects.filter(parent_id=data.parent_id).aggregate(
            last=Max("position")
        )["last"]
        category.position = 0 if last is None else last + 1
    try:
        with transaction.atomic():
            category.save()
            after = (category.name_ar, category.name_en, category.parent_id)
            if not creating and after != before:
                _refresh_search(category)
    except IntegrityError as error:  # a sibling took the name meanwhile
        raise CategoryInvalidError({"name_ar": "duplicate"}) from error
    return category


def _in_use(category: Category) -> CategoryInUseError:
    products = Product.objects.filter(category__path__startswith=category.path)
    return CategoryInUseError(products.count(), category.children.count())


def delete_category(category: Category) -> None:
    """Only an empty one: no products, its sub-categories' included, and no
    sub-categories. Raises CategoryInUseError."""
    error = _in_use(category)
    if error.products or error.subcategories:
        raise error
    try:
        category.delete()
    except ProtectedError:  # something was filed under it meanwhile
        raise _in_use(category) from None
    if category.image:
        category.image.delete(save=False)
