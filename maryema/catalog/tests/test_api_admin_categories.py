from typing import Any

import pytest
from django.test import Client

from maryema.catalog.models import Category
from maryema.catalog.models import Product
from maryema.catalog.tests.factories import CategoryFactory
from maryema.catalog.tests.factories import ProductFactory

URL = "/api/v1/admin/categories"

pytestmark = pytest.mark.django_db


def send(client: Client, method: str, url: str, body: dict) -> Any:
    return getattr(client, method)(url, body, content_type="application/json")


def body(
    name_ar: str = "شيفون", name_en: str = "Chiffon", parent_id: Any = None
) -> dict:
    return {"name_ar": name_ar, "name_en": name_en, "parent_id": parent_id}


def test_staff_only(client: Client) -> None:
    assert send(client, "post", URL, body()).status_code == 401


def test_add_a_section_and_a_sub_category_last(staff_client: Client) -> None:
    hijabs = CategoryFactory(position=0)
    CategoryFactory(parent=hijabs, position=3)

    section = send(staff_client, "post", URL, body("فساتين", "Dresses"))
    sub = send(staff_client, "post", URL, body(parent_id=hijabs.pk))

    assert section.status_code == 201
    assert section.json() | {"id": 0, "slug": ""} == {
        "id": 0,
        "parent_id": None,
        "name_ar": "فساتين",
        "name_en": "Dresses",
        "slug": "",
        "image": None,
        "size_guide": "",
        "position": 1,
        "product_count": 0,
    }
    assert sub.status_code == 201
    assert sub.json()["parent_id"] == hijabs.pk
    assert sub.json()["position"] == 4


def test_names_are_needed_and_unique_among_siblings(staff_client: Client) -> None:
    hijabs = CategoryFactory()
    CategoryFactory(parent=hijabs, name_ar="شيفون", name_en="Chiffon")

    blank = send(staff_client, "post", URL, body("  ", "", hijabs.pk))
    taken = send(staff_client, "post", URL, body("شِيفون", "CHIFFON ", hijabs.pk))
    elsewhere = send(staff_client, "post", URL, body())  # top level: free

    assert blank.status_code == 400
    assert blank.json()["errors"] == {"name_ar": "required", "name_en": "required"}
    assert taken.json()["errors"] == {"name_ar": "duplicate", "name_en": "duplicate"}
    assert elsewhere.status_code == 201


def test_two_levels_only(staff_client: Client) -> None:
    hijabs = CategoryFactory()
    chiffon = CategoryFactory(parent=hijabs)

    too_deep = send(staff_client, "post", URL, body(parent_id=chiffon.pk))
    unknown = send(staff_client, "post", URL, body(parent_id=999))
    under_itself = send(
        staff_client, "put", f"{URL}/{hijabs.pk}", body(parent_id=hijabs.pk)
    )
    has_children = send(
        staff_client, "put", f"{URL}/{hijabs.pk}", body(parent_id=CategoryFactory().pk)
    )

    assert too_deep.json()["errors"] == {"parent_id": "too_deep"}
    assert unknown.json()["errors"] == {"parent_id": "unknown"}
    assert under_itself.json()["errors"] == {"parent_id": "unknown"}
    assert has_children.json()["errors"] == {"parent_id": "has_children"}


def test_rename_and_move_keep_the_slug_and_refresh_search(
    staff_client: Client,
) -> None:
    hijabs, abayas = CategoryFactory(position=0), CategoryFactory(position=1)
    chiffon = CategoryFactory(parent=hijabs, name_ar="شيفون")
    ProductFactory(category=chiffon, name_ar="طرحة")

    response = send(
        staff_client, "put", f"{URL}/{chiffon.pk}", body("كريب", "Crepe", abayas.pk)
    )

    assert response.status_code == 200
    assert response.json()["slug"] == chiffon.slug
    assert response.json()["product_count"] == 1
    moved = Category.objects.get(pk=chiffon.pk)
    assert moved.path == f"{abayas.path}{moved.pk}/"
    assert Product.objects.search("كريب").count() == 1
    assert not Product.objects.search("شيفون").exists()


def test_delete_only_an_empty_category(staff_client: Client) -> None:
    hijabs = CategoryFactory()
    chiffon = CategoryFactory(parent=hijabs)
    ProductFactory.create_batch(2, category=chiffon)
    empty = CategoryFactory()

    section = staff_client.delete(f"{URL}/{hijabs.pk}")
    sub = staff_client.delete(f"{URL}/{chiffon.pk}")

    assert section.status_code == 409
    assert section.json() | {"detail": ""} == {
        "detail": "",
        "products": 2,
        "subcategories": 1,
    }
    assert sub.json()["products"] == 2
    assert staff_client.delete(f"{URL}/{empty.pk}").status_code == 204
    assert staff_client.delete(f"{URL}/{empty.pk}").status_code == 404
