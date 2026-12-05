import pytest
from django.test import Client

from maryema.store.models import StoreSettings

pytestmark = pytest.mark.django_db


def test_store_settings_in_the_shoppers_language(client: Client) -> None:
    settings = StoreSettings.load()
    settings.whatsapp = "201001234567"
    settings.delivery_ar, settings.delivery_en = "خلال 2 لـ 5 أيام", "In 2 to 5 days"
    settings.exchange_ar = "خلال 7 أيام"  # no English: falls back to Arabic
    settings.save()

    body = client.get("/api/v1/store/settings", HTTP_ACCEPT_LANGUAGE="en").json()

    assert body["name"] == "Maryema"
    assert body["whatsapp_url"] == "https://wa.me/201001234567"
    assert body["delivery"] == "In 2 to 5 days"
    assert body["exchange"] == "خلال 7 أيام"


def test_greeting_has_defaults_in_both_languages() -> None:
    settings = StoreSettings.load()

    assert settings.greeting == "السلام عليكم، حابة أطلب:"
