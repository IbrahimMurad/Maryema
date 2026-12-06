"""Colours and sizes: the lists every product's stock picks from."""

from __future__ import annotations

import re
from dataclasses import dataclass

from django.db import IntegrityError
from django.db import transaction
from django.db.models import F
from django.db.models import Max
from django.db.models import ProtectedError
from django.db.models import QuerySet

from maryema.core.text import normalize_search

from ..models import Color
from ..models import Product
from ..models import ProductImage
from ..models import Size
from ..models.color import HEX_PATTERN

MAX_SIZE_LABEL = 8
# The order sizes are listed in, in the editor and the shop's filters.
GROUP_ORDER = [Size.Group.ONE, Size.Group.FREE, Size.Group.LETTERS, Size.Group.LENGTH]


class OptionInvalidError(Exception):
    """errors: field → code: required, duplicate (spelled either way),
    invalid (hex), too_long (size), unknown (size group)."""

    def __init__(self, errors: dict[str, str]) -> None:
        super().__init__("This can't be saved as it is.")
        self.errors = errors


class OptionInUseError(Exception):
    """Products are stocked in it: their stock would lose its colour or size."""

    def __init__(self, products: int) -> None:
        super().__init__("Remove it from these products first.")
        self.products = products


def _taken(name: str, names: QuerySet[Color] | QuerySet[Size], field: str) -> bool:
    folded = normalize_search(name)
    return any(
        normalize_search(other) == folded
        for other in names.values_list(field, flat=True)
    )


def _stocked_in(**lookup: object) -> QuerySet[Product]:
    return Product.objects.filter(
        **{f"variants__{key}": value for key, value in lookup.items()}
    ).distinct()


# Colours ---------------------------------------------------------------------


@dataclass(frozen=True)
class ColorData:
    name_ar: str
    name_en: str
    hex: str  # #RRGGBB


def save_color(data: ColorData, color: Color | None = None) -> Color:
    """Adds a colour or edits one. Products find themselves by their colours'
    names, so a rename rewrites their search text."""
    others = Color.objects.exclude(pk=color.pk) if color else Color.objects.all()
    errors: dict[str, str] = {}
    if not data.name_ar.strip():
        errors["name_ar"] = "required"
    elif _taken(data.name_ar, others, "name_ar"):
        errors["name_ar"] = "duplicate"
    if not data.name_en.strip():
        errors["name_en"] = "required"
    if not re.fullmatch(HEX_PATTERN, data.hex.strip()):
        errors["hex"] = "invalid"
    if errors:
        raise OptionInvalidError(errors)

    color = color or Color()
    names = (color.name_ar, color.name_en)
    color.name_ar = data.name_ar.strip()
    color.name_en = data.name_en.strip()
    color.hex = data.hex.strip().upper()
    try:
        with transaction.atomic():
            color.save()
            if names != (color.name_ar, color.name_en):
                for product in _stocked_in(color=color).select_related(
                    "category__parent"
                ):
                    product.refresh_search_text()
    except IntegrityError as error:  # another colour took the name meanwhile
        raise OptionInvalidError({"name_ar": "duplicate"}) from error
    return color


def delete_color(color: Color) -> None:
    """Only a colour no product is stocked in. Raises OptionInUseError."""
    if products := _stocked_in(color=color).count():
        raise OptionInUseError(products)
    try:
        with transaction.atomic():
            # A photo may still name it without stock in it: show it with every colour.
            ProductImage.objects.filter(color=color).update(color=None)
            color.delete()
    except ProtectedError:  # stocked meanwhile
        raise OptionInUseError(_stocked_in(color=color).count()) from None


# Sizes -----------------------------------------------------------------------


@dataclass(frozen=True)
class SizeData:
    name: str  # "XXL", "60": the same in both languages
    group: str


def _slot(group: str) -> int:
    """The position after the last size of the group, or of the groups before it."""
    earlier = GROUP_ORDER[: GROUP_ORDER.index(Size.Group(group)) + 1]
    last = Size.objects.filter(group__in=earlier).aggregate(last=Max("position"))[
        "last"
    ]
    return 0 if last is None else last + 1


def add_size(data: SizeData) -> Size:
    """Adds a size at the end of its group."""
    name = " ".join(data.name.split()).upper()
    errors: dict[str, str] = {}
    if not name:
        errors["name"] = "required"
    elif len(name) > MAX_SIZE_LABEL:
        errors["name"] = "too_long"
    elif _taken(name, Size.objects.all(), "name_ar"):
        errors["name"] = "duplicate"
    if data.group not in Size.Group.values:
        errors["group"] = "unknown"
    if errors:
        raise OptionInvalidError(errors)
    position = _slot(data.group)
    try:
        with transaction.atomic():
            Size.objects.filter(position__gte=position).update(
                position=F("position") + 1
            )
            return Size.objects.create(
                name_ar=name, group=data.group, position=position
            )
    except IntegrityError as error:
        raise OptionInvalidError({"name": "duplicate"}) from error


def delete_size(size: Size) -> None:
    """Only a size no product is stocked in. Raises OptionInUseError."""
    if products := _stocked_in(size=size).count():
        raise OptionInUseError(products)
    try:
        size.delete()
    except ProtectedError:
        raise OptionInUseError(_stocked_in(size=size).count()) from None
