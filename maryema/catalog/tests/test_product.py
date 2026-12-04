from decimal import Decimal

import pytest
from django.core.exceptions import ValidationError
from django.db import IntegrityError
from django.db.models import ProtectedError
from django.utils import translation

from maryema.catalog.models import Product

from .factories import CategoryFactory
from .factories import ProductFactory

pytestmark = pytest.mark.django_db


def test_slug_from_arabic_name_and_unique() -> None:
    first = ProductFactory(name_ar="فستان كتان")
    second = ProductFactory(name_ar="فُستان كتان")

    assert first.slug == "فستان-كتان"
    assert second.slug == "فستان-كتان-2"


def test_published_at_set_on_first_publish_only() -> None:
    product = ProductFactory()
    assert product.published_at is None

    product.status = Product.Status.PUBLISHED
    product.save()
    first = product.published_at
    assert first is not None

    product.status = Product.Status.DRAFT
    product.save()
    product.status = Product.Status.PUBLISHED
    product.save()
    assert product.published_at == first


def test_published_queryset() -> None:
    shown = ProductFactory(status=Product.Status.PUBLISHED)
    ProductFactory(status=Product.Status.DRAFT)
    ProductFactory(status=Product.Status.ARCHIVED)

    assert list(Product.objects.published()) == [shown]


def test_in_category_includes_sub_categories() -> None:
    women, men = CategoryFactory(), CategoryFactory()
    dresses = CategoryFactory(parent=women)
    in_women = ProductFactory(category=women)
    in_dresses = ProductFactory(category=dresses)
    ProductFactory(category=men)

    assert set(Product.objects.in_category(women)) == {in_women, in_dresses}
    assert set(Product.objects.in_category(dresses)) == {in_dresses}


@pytest.mark.parametrize(
    ("query", "found"),
    [("فستان احمر", True), ("فُسْتان أحمر", True), ("LINEN", True), ("ازرق", False)],
)
def test_search_ignores_diacritics_hamza_and_case(query: str, found: bool) -> None:
    product = ProductFactory(name_ar="فستان أحمر", name_en="Red linen dress")

    assert (product in Product.objects.search(query)) is found


def test_sale_price_must_be_below_price() -> None:
    product = ProductFactory(price=Decimal(300))
    product.sale_price = Decimal(300)

    with pytest.raises(ValidationError, match="below"):
        product.clean()
    with pytest.raises(IntegrityError):
        product.save()


def test_price_cannot_be_negative() -> None:
    with pytest.raises(IntegrityError):
        ProductFactory(price=Decimal(-1))


def test_prices() -> None:
    regular = ProductFactory(price=Decimal(500))
    on_sale = ProductFactory(price=Decimal(500), sale_price=Decimal(400))

    assert (regular.current_price, regular.is_on_sale) == (500, False)
    assert (on_sale.current_price, on_sale.is_on_sale) == (400, True)


def test_localized_text() -> None:
    product = ProductFactory(
        name_ar="فستان", name_en="Dress", description_ar="قطن", description_en=""
    )

    with translation.override("en"):
        assert (str(product), product.description) == ("Dress", "قطن")


def test_category_in_use_cannot_be_deleted() -> None:
    product = ProductFactory()

    with pytest.raises(ProtectedError):
        product.category.delete()
