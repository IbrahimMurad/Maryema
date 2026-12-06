from decimal import Decimal
from urllib.parse import unquote

import pytest
from django.utils import translation

from maryema.catalog.models import Product
from maryema.catalog.models import Variant
from maryema.catalog.tests.factories import ColorFactory
from maryema.catalog.tests.factories import ProductFactory
from maryema.catalog.tests.factories import SizeFactory
from maryema.catalog.tests.factories import VariantFactory
from maryema.orders import services
from maryema.orders.services import Customer
from maryema.orders.services import OrderLine
from maryema.orders.services import PiecesUnavailableError
from maryema.orders.services import Shortage
from maryema.store.models import StoreSettings

pytestmark = pytest.mark.django_db


@pytest.fixture
def hijab() -> Variant:
    return VariantFactory(
        product=ProductFactory(
            name_ar="طرحة جيرسيه",
            name_en="Jersey hijab",
            price=Decimal(180),
            sale_price=Decimal(150),
            status=Product.Status.PUBLISHED,
        ),
        color=ColorFactory(name_ar="مرجاني", name_en="Coral"),
        size=SizeFactory(name_ar="مقاس واحد", name_en="One size"),
        stock=5,
    )


def test_message_lists_pieces_at_the_price_paid(hijab: Variant) -> None:
    order = services.whatsapp_order([OrderLine(hijab.pk, 2), OrderLine(hijab.pk, 1)])

    assert order.total == Decimal(450)
    assert order.text.splitlines()[:3] == [
        "السلام عليكم، حابة أطلب:",
        "• طرحة جيرسيه (مرجاني · مقاس واحد) × 3 = 450 ج.م",
        "المجموع: 450 ج.م",
    ]
    assert order.text.endswith(f"رقم الطلب: {order.reference}")


def test_message_in_english(hijab: Variant) -> None:
    with translation.override("en"):
        order = services.whatsapp_order([OrderLine(hijab.pk, 1)])

    assert "• Jersey hijab (Coral · One size) × 1 = EGP 150" in order.text
    assert order.text.startswith("Hello, I'd like to order:")


def test_link_opens_the_stores_chat_with_the_message(hijab: Variant) -> None:
    settings = StoreSettings.load()
    settings.whatsapp = "201001234567"
    settings.save()

    order = services.whatsapp_order([OrderLine(hijab.pk, 1)])

    assert order.url.startswith("https://wa.me/201001234567?text=")
    assert unquote(order.url.split("text=")[1]) == order.text


def test_shortages_list_what_is_left(hijab: Variant) -> None:
    draft = VariantFactory()  # its product is not published

    with pytest.raises(PiecesUnavailableError) as error:
        services.whatsapp_order(
            [OrderLine(hijab.pk, 6), OrderLine(draft.pk, 1), OrderLine(999, 1)]
        )

    assert error.value.shortages == [
        Shortage(hijab.pk, 5),
        Shortage(draft.pk, 0),
        Shortage(999, 0),
    ]


def test_references_are_short_and_readable() -> None:
    reference = services.new_reference()

    assert len(reference) == 7
    assert reference.startswith("M-")
    assert set(reference[2:]) <= set(services.REFERENCE_ALPHABET)


def test_checkout_message_has_the_delivery_details(hijab: Variant) -> None:
    customer = Customer("مريم", "01001234567", "الجيزة", "شارع الهرم، عمارة 5")

    order = services.whatsapp_order([OrderLine(hijab.pk, 1)], customer)

    assert order.text.split("\n\n")[1].splitlines() == [
        "الاسم: مريم",
        "رقم الموبايل: 01001234567",
        "المحافظة: الجيزة",
        "العنوان بالتفصيل: شارع الهرم، عمارة 5",  # no note: no line
        f"رقم الطلب: {order.reference}",
    ]
