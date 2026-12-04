import pytest
from django.core.exceptions import ValidationError
from django.db import IntegrityError

from maryema.store.models import StoreSettings

pytestmark = pytest.mark.django_db


def test_load_creates_the_single_row_with_defaults() -> None:
    settings = StoreSettings.load()

    assert settings.pk == 1
    assert str(settings) == "مريمة"
    assert StoreSettings.load() == settings
    assert StoreSettings.objects.count() == 1


def test_first_save_takes_id_1() -> None:
    StoreSettings(name_ar="مريمة للأزياء").save()

    assert StoreSettings.load().name_ar == "مريمة للأزياء"


def test_database_allows_only_id_1() -> None:
    with pytest.raises(IntegrityError):
        # bulk_create skips save(), so this reaches the check constraint
        StoreSettings.objects.bulk_create([StoreSettings(id=2)])


def test_whatsapp_number_is_cleaned_to_digits() -> None:
    settings = StoreSettings.load()
    settings.whatsapp = "+20 100-123 4567"
    settings.full_clean()
    settings.save()

    assert settings.whatsapp == "201001234567"
    assert settings.whatsapp_url == "https://wa.me/201001234567"


def test_whatsapp_number_too_short() -> None:
    settings = StoreSettings.load()
    settings.whatsapp = "12 34"

    with pytest.raises(ValidationError, match="international format"):
        settings.full_clean()


def test_no_whatsapp_no_link() -> None:
    assert StoreSettings.load().whatsapp_url == ""
