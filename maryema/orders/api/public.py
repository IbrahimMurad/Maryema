"""Ordering from the storefront: the shopper sends the message on WhatsApp."""

import re

from django.http import HttpRequest
from ninja import Field
from ninja import Router
from ninja import Schema
from ninja import Status
from pydantic import field_validator

from maryema.orders import services

router = Router(tags=["orders"])


class LineIn(Schema):
    variant_id: int
    qty: int = Field(ge=1, le=99)


class CustomerIn(Schema):
    """Checkout's delivery details, checked as the form checks them."""

    name: str = Field(min_length=2, max_length=80)
    phone: str = Field(pattern=r"^01[0-9]{9}$")  # an Egyptian mobile
    governorate: str = Field(min_length=2, max_length=40)
    address: str = Field(min_length=8, max_length=300)
    note: str = Field("", max_length=300)

    @field_validator("name", "governorate", "address", "note", mode="before")
    @classmethod
    def strip(cls, value: object) -> object:
        return value.strip() if isinstance(value, str) else value

    @field_validator("phone", mode="before")
    @classmethod
    def digits(cls, value: object) -> object:
        return re.sub(r"[\s-]", "", value) if isinstance(value, str) else value


class OrderIn(Schema):
    lines: list[LineIn] = Field(min_length=1, max_length=50)
    customer: CustomerIn | None = None  # none: a quick order from a product page


class OrderOut(Schema):
    reference: str
    text: str
    url: str  # wa.me link with the message filled in
    total: float


class ShortageOut(Schema):
    variant_id: int
    stock: int


class UnavailableOut(Schema):
    detail: str
    shortages: list[ShortageOut]


@router.post(
    "/whatsapp",
    response={200: OrderOut, 409: UnavailableOut},
    summary="WhatsApp order message",
)
def whatsapp_order(request: HttpRequest, payload: OrderIn) -> object:
    """Checks the pieces are still there and writes the order message.

    409 lists the lines to fix: `stock` is how many pieces are left.
    """
    lines = [services.OrderLine(line.variant_id, line.qty) for line in payload.lines]
    customer = (
        services.Customer(**payload.customer.model_dump()) if payload.customer else None
    )
    try:
        return services.whatsapp_order(lines, customer)
    except services.PiecesUnavailableError as error:
        return Status(409, {"detail": str(error), "shortages": error.shortages})
