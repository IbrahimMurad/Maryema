from typing import Any

import pytest
from django.test import Client

from maryema.catalog.models import Product
from maryema.catalog.models import ProductImage
from maryema.catalog.models import Size
from maryema.catalog.tests.factories import ColorFactory
from maryema.catalog.tests.factories import ProductImageFactory
from maryema.catalog.tests.factories import SizeFactory
from maryema.catalog.tests.factories import VariantFactory

URL = "/api/v1/admin"

pytestmark = pytest.mark.django_db


def send(client: Client, method: str, url: str, body: dict) -> Any:
    return getattr(client, method)(url, body, content_type="application/json")


def color(name_ar: str = "زيتي", name_en: str = "Olive", hex: str = "#7a8b5e") -> dict:
    return {"name_ar": name_ar, "name_en": name_en, "hex": hex}


def test_staff_only(client: Client) -> None:
    assert send(client, "post", f"{URL}/colors", color()).status_code == 401
    assert client.delete(f"{URL}/sizes/1").status_code == 401


def test_add_and_check_a_colour(staff_client: Client) -> None:
    ColorFactory(name_ar="موف")

    added = send(staff_client, "post", f"{URL}/colors", color())
    bad = send(staff_client, "post", f"{URL}/colors", color("مُوف", " ", "#12345"))

    assert added.status_code == 201
    assert added.json() | {"id": 0} == {
        "id": 0,
        "name_ar": "زيتي",
        "name_en": "Olive",
        "hex": "#7A8B5E",
        "product_count": 0,
    }
    assert bad.status_code == 400
    assert bad.json()["errors"] == {
        "name_ar": "duplicate",
        "name_en": "required",
        "hex": "invalid",
    }


def test_renaming_a_colour_refreshes_search(staff_client: Client) -> None:
    variant = VariantFactory(color__name_ar="موف", color__name_en="Mauve")

    response = send(
        staff_client, "put", f"{URL}/colors/{variant.color.pk}", color("ليلكي", "Lilac")
    )

    assert response.status_code == 200
    assert response.json()["product_count"] == 1
    assert Product.objects.search("ليلكي").count() == 1


def test_delete_only_an_unused_colour(staff_client: Client) -> None:
    variant = VariantFactory()
    VariantFactory(product=variant.product, color=variant.color)  # still one product
    tagged = ColorFactory()
    photo = ProductImageFactory(color=tagged)

    in_use = staff_client.delete(f"{URL}/colors/{variant.color.pk}")
    unused = staff_client.delete(f"{URL}/colors/{tagged.pk}")

    assert in_use.status_code == 409
    assert in_use.json()["products"] == 1
    assert unused.status_code == 204
    assert (
        ProductImage.objects.get(pk=photo.pk).color is None
    )  # shown with every colour


def test_a_size_goes_last_in_its_group(staff_client: Client) -> None:
    for position, (name, group) in enumerate(
        [("مقاس واحد", "one"), ("S", "letters"), ("XL", "letters"), ("52", "length")]
    ):
        SizeFactory(name_ar=name, group=group, position=position)

    added = send(
        staff_client, "post", f"{URL}/sizes", {"name": " xxl ", "group": "letters"}
    )
    free = send(
        staff_client, "post", f"{URL}/sizes", {"name": "فري سايز", "group": "free"}
    )

    assert added.status_code == 201
    assert added.json()["name_ar"] == "XXL"
    assert free.status_code == 201
    order = list(Size.objects.values_list("name_ar", flat=True))
    assert order == ["مقاس واحد", "فري سايز", "S", "XL", "XXL", "52"]


def test_size_names(staff_client: Client) -> None:
    SizeFactory(name_ar="XL")

    def errors(name: str) -> Any:
        body = {"name": name, "group": "letters"}
        return send(staff_client, "post", f"{URL}/sizes", body).json()["errors"]

    assert errors("  ") == {"name": "required"}
    assert errors("xl") == {"name": "duplicate"}
    assert errors("123456789") == {"name": "too_long"}


def test_delete_only_an_unused_size(staff_client: Client) -> None:
    variant = VariantFactory()
    unused = SizeFactory()

    in_use = staff_client.delete(f"{URL}/sizes/{variant.size.pk}")

    assert in_use.status_code == 409
    assert in_use.json()["products"] == 1
    assert staff_client.delete(f"{URL}/sizes/{unused.pk}").status_code == 204
