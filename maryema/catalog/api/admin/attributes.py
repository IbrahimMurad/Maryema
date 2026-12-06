"""The admin's attributes (material, sleeves…) and their values."""

from django.http import HttpRequest
from django.shortcuts import get_object_or_404
from ninja import Field
from ninja import Router
from ninja import Schema
from ninja import Status

from maryema.catalog import admin_selectors
from maryema.catalog.models import Attribute
from maryema.catalog.models import AttributeValue
from maryema.catalog.services import attributes as services

from .schemas import InvalidOut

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
    product_count: int  # products with any of its values
    values: list[ValueOut]


class AttributeIn(Schema):
    name_ar: str = Field(max_length=40)
    name_en: str = Field("", max_length=40)


class OrderIn(Schema):
    ids: list[int]  # every attribute, first to last


class ValueIn(Schema):
    value_ar: str = Field(max_length=40)
    value_en: str = Field("", max_length=40)


def _invalid(error: services.AttributeInvalidError) -> Status:
    return Status(400, {"detail": str(error), "errors": error.errors})


@router.get("", response=list[AttributeOut], summary="Attributes")
def attributes(request: HttpRequest) -> list[Attribute]:
    return list(admin_selectors.attributes())


def _saved(payload: AttributeIn, attribute: Attribute | None, code: int) -> Status:
    data = services.AttributeData(**payload.model_dump())
    try:
        saved = services.save_attribute(data, attribute)
    except services.AttributeInvalidError as error:
        return _invalid(error)
    return Status(code, admin_selectors.attribute(saved.pk))


@router.post("", response={201: AttributeOut, 400: InvalidOut}, summary="Add attribute")
def add(request: HttpRequest, payload: AttributeIn) -> Status:
    """Goes last. 400 errors: name_ar required or duplicate."""
    return _saved(payload, None, 201)


@router.put(
    "/order",
    response={200: list[AttributeOut], 400: InvalidOut},
    summary="Reorder attributes",
)
def reorder(request: HttpRequest, payload: OrderIn) -> object:
    """The order product pages list them in. 400 errors: ids mismatch."""
    try:
        services.reorder_attributes(payload.ids)
    except services.AttributeInvalidError as error:
        return _invalid(error)
    return list(admin_selectors.attributes())


@router.put(
    "/{int:attribute_id}",
    response={200: AttributeOut, 400: InvalidOut},
    summary="Rename attribute",
)
def rename(request: HttpRequest, attribute_id: int, payload: AttributeIn) -> Status:
    return _saved(payload, get_object_or_404(Attribute, pk=attribute_id), 200)


@router.delete("/{int:attribute_id}", response={204: None}, summary="Delete attribute")
def delete(request: HttpRequest, attribute_id: int) -> Status:
    """With its values: products stop showing it."""
    services.delete_attribute(get_object_or_404(Attribute, pk=attribute_id))
    return Status(204, None)


@router.post(
    "/{int:attribute_id}/values",
    response={201: ValueOut, 400: InvalidOut},
    summary="Add value",
)
def add_value(request: HttpRequest, attribute_id: int, payload: ValueIn) -> Status:
    """Goes last. 400 errors: value_ar required or duplicate."""
    attribute = get_object_or_404(Attribute, pk=attribute_id)
    try:
        value = services.add_value(
            attribute, services.ValueData(**payload.model_dump())
        )
    except services.AttributeInvalidError as error:
        return _invalid(error)
    return Status(201, admin_selectors.attribute_value(value.pk))


@router.delete(
    "/{int:attribute_id}/values/{int:value_id}",
    response={204: None},
    summary="Delete value",
)
def delete_value(request: HttpRequest, attribute_id: int, value_id: int) -> Status:
    """Products that had it lose it."""
    value = get_object_or_404(AttributeValue, pk=value_id, attribute_id=attribute_id)
    services.delete_value(value)
    return Status(204, None)
