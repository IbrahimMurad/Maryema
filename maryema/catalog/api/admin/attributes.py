"""The admin's attributes (material, sleeves…) and their values."""

from django.http import HttpRequest
from ninja import Router
from ninja import Schema

from maryema.catalog import admin_selectors
from maryema.catalog.models import Attribute

router = Router()


class ValueOut(Schema):
    id: int
    value_ar: str
    value_en: str
    position: int
    product_count: int


class AttributeOut(Schema):
    id: int
    name_ar: str
    name_en: str
    position: int
    values: list[ValueOut]


@router.get("", response=list[AttributeOut], summary="Attributes")
def attributes(request: HttpRequest) -> list[Attribute]:
    return list(admin_selectors.attributes())
