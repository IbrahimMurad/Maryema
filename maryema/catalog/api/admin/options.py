"""Colours and sizes: what a product's stock can be offered in."""

from typing import Literal

from django.http import HttpRequest
from django.shortcuts import get_object_or_404
from ninja import Field
from ninja import Router
from ninja import Schema
from ninja import Status

from maryema.catalog import admin_selectors
from maryema.catalog.models import Color
from maryema.catalog.models import Size
from maryema.catalog.services import options as services

from .schemas import InvalidOut

router = Router()


class ColorOut(Schema):
    id: int
    name_ar: str
    name_en: str
    hex: str
    product_count: int  # stocked in it


class ColorIn(Schema):
    name_ar: str = Field(max_length=40)
    name_en: str = Field(max_length=40)
    hex: str = Field(max_length=7)


class SizeOut(Schema):
    id: int
    name_ar: str
    name_en: str
    group: str
    position: int
    product_count: int


class SizeIn(Schema):
    name: str = Field(max_length=16)
    group: Literal["one", "free", "letters", "length"]


class InUseOut(Schema):
    detail: str
    products: int  # stocked in it


def _in_use(error: services.OptionInUseError) -> Status:
    return Status(409, {"detail": str(error), "products": error.products})


def _invalid(error: services.OptionInvalidError) -> Status:
    return Status(400, {"detail": str(error), "errors": error.errors})


@router.get("/colors", response=list[ColorOut], summary="Colours")
def colors(request: HttpRequest) -> list[Color]:
    return list(admin_selectors.colors())


def _saved_color(payload: ColorIn, color: Color | None, code: int) -> Status:
    try:
        saved = services.save_color(services.ColorData(**payload.model_dump()), color)
    except services.OptionInvalidError as error:
        return _invalid(error)
    return Status(code, admin_selectors.color(saved.pk))


@router.post("/colors", response={201: ColorOut, 400: InvalidOut}, summary="Add colour")
def add_color(request: HttpRequest, payload: ColorIn) -> Status:
    """400 errors: name_ar required or duplicate, name_en required, hex invalid."""
    return _saved_color(payload, None, 201)


@router.put(
    "/colors/{int:color_id}",
    response={200: ColorOut, 400: InvalidOut},
    summary="Edit colour",
)
def edit_color(request: HttpRequest, color_id: int, payload: ColorIn) -> Status:
    return _saved_color(payload, get_object_or_404(Color, pk=color_id), 200)


@router.delete(
    "/colors/{int:color_id}",
    response={204: None, 409: InUseOut},
    summary="Delete colour",
)
def delete_color(request: HttpRequest, color_id: int) -> Status:
    """Only a colour no product is stocked in."""
    try:
        services.delete_color(get_object_or_404(Color, pk=color_id))
    except services.OptionInUseError as error:
        return _in_use(error)
    return Status(204, None)


@router.get("/sizes", response=list[SizeOut], summary="Sizes")
def sizes(request: HttpRequest) -> list[Size]:
    return list(admin_selectors.sizes())


@router.post("/sizes", response={201: SizeOut, 400: InvalidOut}, summary="Add size")
def add_size(request: HttpRequest, payload: SizeIn) -> Status:
    """Goes last in its group. 400 errors: name required, too_long or duplicate."""
    try:
        size = services.add_size(services.SizeData(**payload.model_dump()))
    except services.OptionInvalidError as error:
        return _invalid(error)
    return Status(201, admin_selectors.size(size.pk))


@router.delete(
    "/sizes/{int:size_id}",
    response={204: None, 409: InUseOut},
    summary="Delete size",
)
def delete_size(request: HttpRequest, size_id: int) -> Status:
    """Only a size no product is stocked in."""
    try:
        services.delete_size(get_object_or_404(Size, pk=size_id))
    except services.OptionInUseError as error:
        return _in_use(error)
    return Status(204, None)
