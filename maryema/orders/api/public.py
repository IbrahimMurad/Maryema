"""Ordering from the storefront: the shopper sends the message on WhatsApp."""

from django.http import HttpRequest
from ninja import Field
from ninja import Router
from ninja import Schema
from ninja import Status

from maryema.orders import services

router = Router(tags=["orders"])


class LineIn(Schema):
    variant_id: int
    qty: int = Field(ge=1, le=99)


class OrderIn(Schema):
    lines: list[LineIn] = Field(min_length=1, max_length=50)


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
    try:
        return services.whatsapp_order(lines)
    except services.PiecesUnavailableError as error:
        return Status(409, {"detail": str(error), "shortages": error.shortages})
