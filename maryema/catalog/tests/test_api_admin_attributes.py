from typing import Any

import pytest
from django.test import Client

from maryema.catalog.models import Attribute
from maryema.catalog.tests.factories import AttributeFactory
from maryema.catalog.tests.factories import AttributeValueFactory
from maryema.catalog.tests.factories import ProductFactory

URL = "/api/v1/admin/attributes"

pytestmark = pytest.mark.django_db


def send(client: Client, method: str, url: str, body: dict) -> Any:
    return getattr(client, method)(url, body, content_type="application/json")


def test_staff_only(client: Client) -> None:
    assert send(client, "post", URL, {"name_ar": "الخامة"}).status_code == 401


def test_list_counts_products_once_per_attribute(staff_client: Client) -> None:
    cotton = AttributeValueFactory(attribute__name_ar="الخامة", value_ar="قطن")
    crepe = AttributeValueFactory(attribute=cotton.attribute, value_ar="كريب")
    product = ProductFactory()
    product.attribute_values.add(cotton, crepe)  # both: still one product

    [material] = staff_client.get(URL).json()

    assert material["product_count"] == 1
    assert [value["product_count"] for value in material["values"]] == [1, 1]


def test_add_and_rename(staff_client: Client) -> None:
    AttributeFactory(name_ar="الخامة", position=0)

    added = send(staff_client, "post", URL, {"name_ar": " الموسم ", "name_en": ""})
    taken = send(staff_client, "post", URL, {"name_ar": "الخامه"})
    renamed = send(
        staff_client, "put", f"{URL}/{added.json()['id']}", {"name_ar": "الفصل"}
    )

    assert added.status_code == 201
    assert added.json() | {"id": 0} == {
        "id": 0,
        "name_ar": "الموسم",
        "name_en": "",
        "position": 1,
        "product_count": 0,
        "values": [],
    }
    assert taken.json()["errors"] == {"name_ar": "duplicate"}
    assert renamed.json()["name_ar"] == "الفصل"


def test_reorder(staff_client: Client) -> None:
    first, second, third = AttributeFactory.create_batch(3)

    response = send(
        staff_client, "put", f"{URL}/order", {"ids": [third.pk, first.pk, second.pk]}
    )
    partial = send(staff_client, "put", f"{URL}/order", {"ids": [first.pk]})

    assert response.status_code == 200
    assert [row["id"] for row in response.json()] == [third.pk, first.pk, second.pk]
    assert partial.json()["errors"] == {"ids": "mismatch"}


def test_values(staff_client: Client) -> None:
    material = AttributeFactory()
    AttributeValueFactory(attribute=material, value_ar="قطن", position=4)
    elsewhere = AttributeValueFactory(value_ar="شيفون")  # another attribute's

    added = send(
        staff_client, "post", f"{URL}/{material.pk}/values", {"value_ar": "شيفون"}
    )
    taken = send(
        staff_client, "post", f"{URL}/{material.pk}/values", {"value_ar": "قُطن"}
    )
    blank = send(staff_client, "post", f"{URL}/{material.pk}/values", {"value_ar": " "})

    assert added.status_code == 201
    assert added.json()["position"] == 5
    assert taken.json()["errors"] == {"value_ar": "duplicate"}
    assert blank.json()["errors"] == {"value_ar": "required"}
    wrong_parent = f"{URL}/{material.pk}/values/{elsewhere.pk}"
    assert staff_client.delete(wrong_parent).status_code == 404


def test_deleting_takes_values_off_products(staff_client: Client) -> None:
    cotton = AttributeValueFactory()
    product = ProductFactory()
    product.attribute_values.add(cotton)

    value = staff_client.delete(f"{URL}/{cotton.attribute_id}/values/{cotton.pk}")
    attribute = staff_client.delete(f"{URL}/{cotton.attribute_id}")

    assert (value.status_code, attribute.status_code) == (204, 204)
    assert not product.attribute_values.exists()
    assert not Attribute.objects.exists()
