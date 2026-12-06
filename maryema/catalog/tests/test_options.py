"""Variants, photos, colors, sizes and attributes."""

import re

import pytest
from django.core.exceptions import ValidationError
from django.db import IntegrityError
from django.db.models import ProtectedError
from django.utils import translation

from .factories import AttributeValueFactory
from .factories import ColorFactory
from .factories import ProductImageFactory
from .factories import SizeFactory
from .factories import VariantFactory

pytestmark = pytest.mark.django_db


def test_one_variant_per_color_and_size() -> None:
    variant = VariantFactory()

    with pytest.raises(IntegrityError):
        VariantFactory(product=variant.product, color=variant.color, size=variant.size)


def test_stock() -> None:
    assert VariantFactory(stock=2).in_stock
    assert not VariantFactory(stock=0).in_stock
    with pytest.raises(IntegrityError):
        VariantFactory(stock=-1)


def test_variant_str() -> None:
    variant = VariantFactory(
        product__name_ar="فستان", color__name_ar="وردي", size__name_ar="M"
    )

    assert str(variant) == "فستان · وردي · M"


def test_color_or_size_in_use_cannot_be_deleted() -> None:
    variant = VariantFactory()

    with pytest.raises(ProtectedError):
        variant.color.delete()
    with pytest.raises(ProtectedError):
        variant.size.delete()


def test_deleting_a_product_deletes_its_variants_and_photos() -> None:
    variant = VariantFactory()
    ProductImageFactory(product=variant.product)

    variant.product.delete()

    assert not variant.color.variants.exists()


def test_hex_format() -> None:
    with pytest.raises(ValidationError):
        ColorFactory.build(hex="pink").full_clean()
    with pytest.raises(IntegrityError):
        ColorFactory(hex="#12345")


def test_photo_path_and_alt_text() -> None:
    photo = ProductImageFactory(product__name_ar="فستان", product__name_en="Dress")

    # Named before a product may exist: no product id in the path.
    assert re.fullmatch(r"products/[0-9a-f]{32}\.jpg", photo.image.name)
    assert str(photo) == "فستان"

    photo.color = ColorFactory(name_ar="وردي", name_en="Rose")
    photo.alt_text = "فستان وردي على مانيكان"
    assert photo.alt == "فستان وردي على مانيكان"  # the owner's words, in Arabic
    with translation.override("en"):
        assert photo.alt == "Dress · Rose"


def test_names_and_values() -> None:
    size = SizeFactory(name_ar="مقاس واحد", name_en="One size")
    value = AttributeValueFactory(
        attribute__name_ar="الخامة", value_ar="قطن", value_en="Cotton"
    )

    assert str(size) == "مقاس واحد"
    assert str(value) == "الخامة: قطن"
    with translation.override("en"):
        assert value.value == "Cotton"


def test_attribute_values_unique_per_attribute() -> None:
    cotton = AttributeValueFactory(value_ar="قطن")

    with pytest.raises(IntegrityError):
        AttributeValueFactory(attribute=cotton.attribute, value_ar="قطن")
