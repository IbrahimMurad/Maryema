"""WhatsApp orders: check the pieces, then write the message the shopper sends.

Phase 1 stores no orders: the message is the order. Its reference gives the
owner and the shopper a name for it ("about M-7K3QX...").
"""

from __future__ import annotations

import secrets
from dataclasses import dataclass
from decimal import Decimal
from urllib.parse import quote

from maryema.catalog.models import Product
from maryema.catalog.models import Variant
from maryema.core.i18n import active_language
from maryema.store.models import StoreSettings

REFERENCE_ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ"  # no 0/O or 1/I/L to misread

LABELS = {
    "ar": {
        "subtotal": "المجموع",
        "ask": "ممكن تأكدولي المتاح ومعاد التوصيل؟",
        "name": "الاسم",
        "phone": "رقم الموبايل",
        "governorate": "المحافظة",
        "address": "العنوان بالتفصيل",
        "note": "ملاحظات",
        "reference": "رقم الطلب",
    },
    "en": {
        "subtotal": "Subtotal",
        "ask": "Can you confirm availability and delivery time?",
        "name": "Name",
        "phone": "Mobile number",
        "governorate": "Governorate",
        "address": "Full address",
        "note": "Notes",
        "reference": "Order number",
    },
}


@dataclass(frozen=True)
class OrderLine:
    variant_id: int
    qty: int


@dataclass(frozen=True)
class Customer:
    """Delivery details from checkout; the governorate as the shopper read it."""

    name: str
    phone: str
    governorate: str
    address: str
    note: str = ""


@dataclass(frozen=True)
class Shortage:
    """A line the shop can't fill: `stock` is what is left (0: gone)."""

    variant_id: int
    stock: int


class PiecesUnavailableError(Exception):
    def __init__(self, shortages: list[Shortage]) -> None:
        super().__init__("Some pieces are no longer available.")
        self.shortages = shortages


@dataclass(frozen=True)
class WhatsAppOrder:
    reference: str
    text: str
    url: str
    total: Decimal


def money(amount: Decimal, language: str) -> str:
    """Decimal("1250") → "1,250 ج.م" / "EGP 1,250", as the storefront writes it."""
    value = f"{amount:,.0f}"
    return f"EGP {value}" if language == "en" else f"{value} ج.م"


def new_reference() -> str:
    return "M-" + "".join(secrets.choice(REFERENCE_ALPHABET) for _ in range(5))


def _merged(lines: list[OrderLine]) -> dict[int, int]:
    """Variant id → pieces, in the order the shopper added them."""
    qty: dict[int, int] = {}
    for line in lines:
        qty[line.variant_id] = qty.get(line.variant_id, 0) + line.qty
    return qty


def _details(customer: Customer | None, labels: dict[str, str]) -> list[str]:
    """Who to deliver to; a quick order from a product page asks instead."""
    if customer is None:
        return [labels["ask"]]
    rows = [
        ("name", customer.name),
        ("phone", customer.phone),
        ("governorate", customer.governorate),
        ("address", customer.address),
        ("note", customer.note),
    ]
    return [f"{labels[key]}: {value}" for key, value in rows if value]


def whatsapp_order(
    lines: list[OrderLine], customer: Customer | None = None
) -> WhatsAppOrder:
    """The message for these pieces, in the active language.

    Raises PiecesUnavailableError when a piece was unpublished or has fewer pieces
    left than asked for, so the shopper can fix the bag first.
    """
    qty = _merged(lines)
    variants = Variant.objects.filter(
        pk__in=qty, product__status=Product.Status.PUBLISHED
    ).select_related("product", "color", "size")
    found = {variant.pk: variant for variant in variants}

    shortages = [
        Shortage(pk, found[pk].stock if pk in found else 0)
        for pk, wanted in qty.items()
        if pk not in found or found[pk].stock < wanted
    ]
    if shortages:
        raise PiecesUnavailableError(shortages)

    language = active_language()
    labels = LABELS.get(language, LABELS["ar"])
    reference = new_reference()
    total = Decimal(0)
    rows = []
    for pk, pieces in qty.items():
        variant = found[pk]
        line_total = variant.product.current_price * pieces
        total += line_total
        rows.append(
            f"• {variant.product.name} ({variant.color.name} · {variant.size.name})"
            f" × {pieces} = {money(line_total, language)}"
        )

    store = StoreSettings.load()
    text = "\n".join(
        [
            store.greeting,
            *rows,
            f"{labels['subtotal']}: {money(total, language)}",
            "",
            *_details(customer, labels),
            f"{labels['reference']}: {reference}",
        ]
    )
    url = f"https://wa.me/{store.whatsapp}?text={quote(text)}"
    return WhatsAppOrder(reference=reference, text=text, url=url, total=total)
