from datetime import timedelta
from decimal import Decimal

import pytest
from django.core.exceptions import ValidationError
from django.db import IntegrityError
from django.db.models import ProtectedError
from django.utils import timezone
from django.utils import translation

from maryema.catalog.models import Product
from maryema.catalog.models.product import NEW_FOR_DAYS

from .factories import CategoryFactory
from .factories import ColorFactory
from .factories import ProductFactory
from .factories import ProductImageFactory
from .factories import SizeFactory
from .factories import VariantFactory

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


def test_search_text_covers_category_and_colours() -> None:
    abayas = CategoryFactory(name_ar="عبايات", name_en="Abayas")
    product = ProductFactory(category=CategoryFactory(parent=abayas), name_ar="كريب")
    VariantFactory(product=product, color=ColorFactory(name_ar="موف", name_en="Mauve"))

    assert not Product.objects.search("موف").exists()  # colours need a refresh
    product.refresh_search_text()

    assert list(Product.objects.search("عبايات كريب")) == [product]
    assert list(Product.objects.search("mauve")) == [product]


def test_new_means_published_recently() -> None:
    fresh = ProductFactory(status=Product.Status.PUBLISHED)
    old = ProductFactory(status=Product.Status.PUBLISHED)
    Product.objects.filter(pk=old.pk).update(
        published_at=timezone.now() - timedelta(days=NEW_FOR_DAYS + 1)
    )
    old.refresh_from_db()

    assert fresh.is_new
    assert not old.is_new
    assert not ProductFactory().is_new  # never published
    assert list(Product.objects.new()) == [fresh]


def test_options_come_from_variants() -> None:
    product = ProductFactory()
    large, small = SizeFactory(position=2), SizeFactory(position=1)
    navy, rose = ColorFactory(), ColorFactory()
    VariantFactory(product=product, color=navy, size=large, stock=0)
    VariantFactory(product=product, color=rose, size=small, stock=0)
    VariantFactory(product=product, color=navy, size=small, stock=0)

    assert product.color_options() == [navy, rose]  # order added
    assert product.size_options() == [small, large]  # size position
    assert product.is_sold_out

    product.variants.filter(color=rose).update(stock=1)
    assert not product.is_sold_out


def test_cover_is_the_first_photo() -> None:
    product = ProductFactory()
    assert product.cover is None

    second = ProductImageFactory(product=product, position=2)
    first = ProductImageFactory(product=product, position=1)

    assert product.cover == first != second
