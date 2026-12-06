from typing import Any

import pytest
from django.test import Client

from maryema.store.models import StoreSettings

URL = "/api/v1/admin/settings"

pytestmark = pytest.mark.django_db

VALID = {
    "name_ar": "مريمة",
    "name_en": "Maryema",
    "whatsapp": "+20 101 234 5678",
    "greeting_ar": "السلام عليكم، حابة أطلب:",
    "greeting_en": "Hello, I'd like to order:",
    "delivery_ar": "لكل المحافظات",
    "delivery_en": "",
    "exchange_ar": "",
    "exchange_en": "",
    "hours_ar": "",
    "hours_en": "",
    "instagram": "https://instagram.com/maryema",
    "facebook": "",
    "tiktok": "",
}


def put(client: Client, body: dict) -> Any:
    return client.put(URL, body, content_type="application/json")


def test_staff_only(client: Client) -> None:
    assert client.get(URL).status_code == 401


def test_save_keeps_the_numbers_digits(staff_client: Client) -> None:
    StoreSettings.objects.create(phone="0223456789")  # not on the page: kept

    response = put(staff_client, VALID)

    assert response.status_code == 200
    assert response.json()["whatsapp"] == "201012345678"
    saved = StoreSettings.load()
    assert saved.phone == "0223456789"
    assert saved.whatsapp_url.startswith("https://wa.me/201012345678")
    assert staff_client.get(URL).json()["delivery_ar"] == "لكل المحافظات"


def test_checks(staff_client: Client) -> None:
    blank = put(staff_client, VALID | {"name_ar": " ", "whatsapp": ""})
    landline = put(staff_client, VALID | {"whatsapp": "20223456789"})
    link = put(staff_client, VALID | {"facebook": "facebook.com/maryema"})

    assert blank.status_code == 400
    assert blank.json()["errors"] == {"name_ar": "required", "whatsapp": "required"}
    assert landline.json()["errors"] == {"whatsapp": "invalid"}
    assert link.json()["errors"] == {"facebook": "invalid"}
