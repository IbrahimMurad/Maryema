import pytest

from maryema.catalog.models import Category
from maryema.catalog.tests.factories import CategoryFactory
from maryema.core.text import normalize_search
from maryema.core.text import strip_diacritics
from maryema.core.text import unique_slug


@pytest.mark.parametrize(
    ("typed", "stored"),
    [
        ("فُسْتَان", "فستان"),  # diacritics removed
        ("أحمر", "احمر"),  # hamza on alef
        ("إسدال", "اسدال"),  # hamza under alef
        ("آمنة", "امنه"),  # madda alef, taa marbuta
        ("كرسى", "كرسي"),  # alef maqsura
        ("جـمـيـل", "جميل"),  # tatweel
        ("مقاس ٣٨", "مقاس 38"),  # Arabic-Indic digits
        ("  Linen   DRESS ", "linen dress"),  # spaces and case
    ],
)
def test_normalize_search(typed: str, stored: str) -> None:
    assert normalize_search(typed) == stored


def test_strip_diacritics_keeps_letters() -> None:
    assert strip_diacritics("وَرْدِي") == "وردي"


@pytest.mark.django_db
def test_unique_slug_keeps_arabic_and_counts_up() -> None:
    CategoryFactory(name_ar="فساتين")  # takes the slug "فساتين"
    category = Category(name_ar="فساتين سهرة")

    assert unique_slug(category, "فَساتين", max_length=20) == "فساتين-2"
    assert unique_slug(category, "Evening Dresses", max_length=20) == "evening-dresses"
    assert unique_slug(category, "!!!", max_length=20) == "item"
