from typing import Any

import pytest
from django.test import Client

from maryema.catalog.models import Product
from maryema.catalog.tests.factories import ProductFactory
from maryema.catalog.tests.factories import VariantFactory

pytestmark = pytest.mark.django_db

URL = "/api/v1/orders/whatsapp"


def post(client: Client, lines: list[dict], customer: dict | None = None) -> Any:
    """The test client's response."""
    payload = {"lines": lines, "customer": customer}
    return client.post(URL, payload, content_type="application/json")


def test_whatsapp_order(client: Client) -> None:
    variant = VariantFactory(product=ProductFactory(status=Product.Status.PUBLISHED))

    body = post(client, [{"variant_id": variant.pk, "qty": 2}]).json()

    assert body["total"] == 900
    assert body["reference"] in body["text"]
    assert body["url"].startswith("https://wa.me/")


def test_unavailable_pieces_are_409(client: Client) -> None:
    variant = VariantFactory(product=ProductFactory(status=Product.Status.PUBLISHED))

    response = post(client, [{"variant_id": variant.pk, "qty": 4}])

    assert response.status_code == 409
    assert response.json()["shortages"] == [{"variant_id": variant.pk, "stock": 3}]


@pytest.mark.parametrize("lines", [[], [{"variant_id": 1, "qty": 0}]])
def test_bad_lines_are_422(client: Client, lines: list[dict]) -> None:
    assert post(client, lines).status_code == 422


def test_checkout_details_are_cleaned_and_checked(client: Client) -> None:
    variant = VariantFactory(product=ProductFactory(status=Product.Status.PUBLISHED))
    customer = {
        "name": " مريم ",
        "phone": "010 0123 4567",
        "governorate": "الجيزة",
        "address": "شارع الهرم، عمارة 5",
        "note": "",
    }
    lines = [{"variant_id": variant.pk, "qty": 1}]

    body = post(client, lines, customer).json()

    assert "الاسم: مريم\nرقم الموبايل: 01001234567" in body["text"]
    bad_phone = {**customer, "phone": "123"}
    assert post(client, lines, bad_phone).status_code == 422
