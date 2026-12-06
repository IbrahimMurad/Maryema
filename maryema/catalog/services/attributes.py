"""Attributes (material, sleeves…) and the fixed values each one offers."""

from __future__ import annotations

from dataclasses import dataclass

from django.db import IntegrityError
from django.db import transaction
from django.db.models import Max
from django.db.models import QuerySet

from maryema.core.text import normalize_search

from ..models import Attribute
from ..models import AttributeValue


class AttributeInvalidError(Exception):
    """errors: field → code: required, duplicate (spelled either way), or
    mismatch (a new order that doesn't list every attribute once)."""

    def __init__(self, errors: dict[str, str]) -> None:
        super().__init__("This can't be saved as it is.")
        self.errors = errors


def _problem(
    name: str, taken: QuerySet[Attribute] | QuerySet[AttributeValue], field: str
) -> str | None:
    folded = normalize_search(name)
    if not folded:
        return "required"
    if any(
        normalize_search(other) == folded
        for other in taken.values_list(field, flat=True)
    ):
        return "duplicate"
    return None


def _next_position(rows: QuerySet[Attribute] | QuerySet[AttributeValue]) -> int:
    last = rows.aggregate(last=Max("position"))["last"]
    return 0 if last is None else last + 1


@dataclass(frozen=True)
class AttributeData:
    name_ar: str
    name_en: str = ""  # empty: the English shop shows the Arabic name


def save_attribute(
    data: AttributeData, attribute: Attribute | None = None
) -> Attribute:
    """Adds an attribute (last in the specs table) or renames one."""
    others = (
        Attribute.objects.exclude(pk=attribute.pk)
        if attribute
        else Attribute.objects.all()
    )
    if problem := _problem(data.name_ar, others, "name_ar"):
        raise AttributeInvalidError({"name_ar": problem})
    if attribute is None:
        attribute = Attribute(position=_next_position(Attribute.objects.all()))
    attribute.name_ar = data.name_ar.strip()
    attribute.name_en = data.name_en.strip()
    try:
        with transaction.atomic():
            attribute.save()
    except IntegrityError as error:  # another one took the name meanwhile
        raise AttributeInvalidError({"name_ar": "duplicate"}) from error
    return attribute


def reorder_attributes(ids: list[int]) -> None:
    """The specs table's order: every attribute, each once, first to last."""
    attributes = {attribute.pk: attribute for attribute in Attribute.objects.all()}
    if len(ids) != len(set(ids)) or set(ids) != set(attributes):
        raise AttributeInvalidError({"ids": "mismatch"})
    for position, pk in enumerate(ids):
        attributes[pk].position = position
    Attribute.objects.bulk_update(attributes.values(), ["position"])


def delete_attribute(attribute: Attribute) -> None:
    """With its values; products simply stop showing it."""
    attribute.delete()


@dataclass(frozen=True)
class ValueData:
    value_ar: str
    value_en: str = ""


def add_value(attribute: Attribute, data: ValueData) -> AttributeValue:
    """A new value, last among the attribute's."""
    if problem := _problem(data.value_ar, attribute.values.all(), "value_ar"):
        raise AttributeInvalidError({"value_ar": problem})
    try:
        with transaction.atomic():
            return attribute.values.create(
                value_ar=data.value_ar.strip(),
                value_en=data.value_en.strip(),
                position=_next_position(attribute.values.all()),
            )
    except IntegrityError as error:
        raise AttributeInvalidError({"value_ar": "duplicate"}) from error


def delete_value(value: AttributeValue) -> None:
    """Products that had it simply lose it."""
    value.delete()
