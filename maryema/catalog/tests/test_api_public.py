"""The storefront catalog endpoints, through HTTP: shapes, language, errors."""

from decimal import Decimal

import pytest
from django.test import Client

from maryema.catalog.models import Product

from .factories import AttributeValueFactory
from .factories import CategoryFactory
from .factories import ColorFactory
from .factories import ProductFactory
from .factories import ProductImageFactory
from .factories import SizeFactory
from .factories import VariantFactory

pytestmark = pytest.mark.django_db

API = "/api/v1/catalog"


@pytest.fixture
def abaya() -> Product:
    abayas = CategoryFactory(name_ar="عبايات", name_en="Abayas", size_guide="length")
    product = ProductFactory(
        category=CategoryFactory(parent=abayas, name_ar="يومي", name_en="Everyday"),
        name_ar="عباية كريب",
        name_en="Crepe abaya",
        price=Decimal(850),
        sale_price=Decimal(720),
        status=Product.Status.PUBLISHED,
    )
    mauve = ColorFactory(name_ar="موف", name_en="Mauve", hex="#A9799A")
    VariantFactory(product=product, color=mauve, size=SizeFactory(name_ar="54"))
    ProductImageFactory(product=product, color=mauve)
    product.attribute_values.add(
        AttributeValueFactory(
            attribute__name_ar="الخامة",
            attribute__name_en="Material",
            value_ar="كريب",
            value_en="Crepe",
        )
    )
    return product


def test_categories(client: Client, abaya: Product) -> None:
    body = client.get(f"{API}/categories").json()

    assert body == [
        {
            "id": abaya.category.parent_id,
            "slug": "عبايات",
            "name": "عبايات",
            "count": 1,
            "image": None,
            "size_guide": "length",
            "subcategories": [
                {"id": abaya.category_id, "slug": "يومي", "name": "يومي", "count": 1}
            ],
        }
    ]


def test_product_list_is_paginated_cards(client: Client, abaya: Product) -> None:
    body = client.get(f"{API}/products", {"page_size": 1}).json()

    assert body["count"] == 1
    [card] = body["items"]
    assert card["name"] == "عباية كريب"
    assert card["price"] == 850
    assert card["sale_price"] == 720
    assert card["is_new"] is True
    assert card["sold_out"] is False
    assert card["cover"]["url"].startswith("/media/products/")
    assert [(c["name"], c["hex"]) for c in card["colors"]] == [("موف", "#A9799A")]


def test_product_list_answers_in_english(client: Client, abaya: Product) -> None:
    body = client.get(f"{API}/products", HTTP_ACCEPT_LANGUAGE="en").json()

    assert body["items"][0]["name"] == "Crepe abaya"
    assert body["items"][0]["colors"][0]["name"] == "Mauve"


def test_list_parameters_repeat(client: Client, abaya: Product) -> None:
    color = abaya.variants.get().color_id
    query = f"colors={color}&colors=999&category=عبايات&sort=price_low&in_stock=true"

    assert client.get(f"{API}/products?{query}").json()["count"] == 1
    assert client.get(f"{API}/products?colors=999").json()["count"] == 0


def test_bad_sort_is_rejected(client: Client) -> None:
    assert client.get(f"{API}/products", {"sort": "random"}).status_code == 422


def test_unknown_category_is_404(client: Client) -> None:
    assert client.get(f"{API}/products", {"category": "nope"}).status_code == 404


def test_facets(client: Client, abaya: Product) -> None:
    body = client.get(f"{API}/products/facets", {"sale": "true"}).json()

    assert body["count"] == 1
    assert [c["name"] for c in body["colors"]] == ["موف"]
    assert [s["name"] for s in body["sizes"]] == ["54"]


def test_product_page(client: Client, abaya: Product) -> None:
    response = client.get(f"{API}/products/{abaya.slug}", HTTP_ACCEPT_LANGUAGE="en")

    body = response.json()
    assert response.status_code == 200
    assert body["category"]["name"] == "Everyday"
    assert body["section"]["name"] == "Abayas"
    assert body["size_guide"] == "length"
    assert body["sizes"][0]["name"] == "54"
    assert body["variants"][0]["stock"] == 3
    assert body["images"][0]["alt"] == "Crepe abaya · Mauve"
    assert body["specs"] == [{"name": "Material", "values": ["Crepe"]}]


def test_draft_product_page_is_404(client: Client) -> None:
    assert client.get(f"{API}/products/{ProductFactory().slug}").status_code == 404


def test_related(client: Client, abaya: Product) -> None:
    sibling = ProductFactory(category=abaya.category, status=Product.Status.PUBLISHED)

    body = client.get(f"{API}/products/{abaya.slug}/related").json()

    assert [card["id"] for card in body] == [sibling.pk]


def test_bag_variants(client: Client, abaya: Product) -> None:
    variant = abaya.variants.get()

    body = client.get(f"{API}/variants", {"ids": [variant.pk, 999]}).json()

    assert len(body) == 1
    assert body[0]["product"]["sale_price"] == 720
    assert body[0]["size"] == {"id": variant.size_id, "name": "54", "single": False}
    assert body[0]["image"]["color_id"] == variant.color_id
