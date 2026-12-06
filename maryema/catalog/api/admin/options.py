"""Colours, sizes and attributes: what a product can be offered in."""

from django.http import HttpRequest
from ninja import Router
from ninja import Schema

from maryema.catalog import admin_selectors
from maryema.catalog.models import Attribute
from maryema.catalog.models import Color
from maryema.catalog.models import Size

router = Router()


class ColorOut(Schema):
    id: int
    name_ar: str
    name_en: str
    hex: str
    product_count: int


class SizeOut(Schema):
    id: int
    name_ar: str
    name_en: str
    group: str
    position: int
    product_count: int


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


@router.get("/colors", response=list[ColorOut], summary="Colours")
def colors(request: HttpRequest) -> list[Color]:
    return list(admin_selectors.colors())


@router.get("/sizes", response=list[SizeOut], summary="Sizes")
def sizes(request: HttpRequest) -> list[Size]:
    return list(admin_selectors.sizes())


@router.get("/attributes", response=list[AttributeOut], summary="Attributes")
def attributes(request: HttpRequest) -> list[Attribute]:
    return list(admin_selectors.attributes())
