from decimal import Decimal
from typing import Any

import pytest
from django.test import Client

from maryema.catalog.models import Product
from maryema.catalog.rules import publish_gaps
from maryema.catalog.tests.factories import CategoryFactory
from maryema.catalog.tests.factories import ColorFactory
from maryema.catalog.tests.factories import ProductFactory
from maryema.catalog.tests.factories import ProductImageFactory
from maryema.catalog.tests.factories import SizeFactory
from maryema.catalog.tests.factories import VariantFactory
from maryema.users.tests.factories import UserFactory

URL = "/api/v1/admin/dashboard"
PUBLISHED = Product.Status.PUBLISHED


def get(client: Client) -> Any:
    response = client.get(URL)
    assert response.status_code == 200
    return response.json()


def ready(status: str = PUBLISHED, stock: int = 10, **fields: Any) -> Product:
    """A complete product: English name, a photo and one piece."""
    product = ProductFactory(status=status, name_en="Dress", **fields)
    ProductImageFactory(product=product)
    VariantFactory(product=product, stock=stock)
    return product


def test_publish_gaps_names_each_missing_field() -> None:
    none = {"images": 0, "colors": 0, "sizes": 0}
    assert publish_gaps(name_en=" ", category=False, price=Decimal(0), **none) == [
        "name_en",
        "category",
        "price",
        "images",
        "colors",
        "sizes",
    ]
    complete = {"images": 1, "colors": 1, "sizes": 1}
    assert (
        publish_gaps(name_en="Dress", category=True, price=Decimal(1), **complete) == []
    )


@pytest.mark.django_db
def test_signed_out_and_shoppers_are_refused(client: Client) -> None:
    assert client.get(URL).status_code == 401
    client.force_login(UserFactory(is_staff=False))
    assert client.get(URL).status_code == 401


def test_stats(staff_client: Client) -> None:
    top = CategoryFactory()
    CategoryFactory(parent=top)
    sold = ready(category=top)
    VariantFactory(product=sold, stock=0)
    ready(category=top)
    ready(status=Product.Status.DRAFT, category=top, stock=0)  # not counted as out
    ready(status=Product.Status.ARCHIVED, category=top)

    data = get(staff_client)

    assert data["stats"] == {
        "published": 2,
        "drafts": 1,
        "pieces_out": 1,
        "categories": 2,
        "top_categories": 1,
    }
    assert data["active_products"] == 3


def test_attention_explains_each_product(staff_client: Client) -> None:
    ready()  # nothing to say
    ready(status=Product.Status.DRAFT)  # complete draft: nothing either
    ready(status=Product.Status.ARCHIVED, stock=0)
    draft = ProductFactory(status=Product.Status.DRAFT, name_ar="مسودة")
    low = ready(stock=3)
    small, medium = SizeFactory(name_ar="S"), SizeFactory(name_ar="M")
    black, beige = ColorFactory(name_ar="أسود"), ColorFactory(name_ar="بيج")
    sold = ready()
    for color, size, stock in [
        (black, small, 0),
        (beige, small, 0),
        (black, medium, 0),
        (beige, medium, 2),
    ]:
        VariantFactory(product=sold, color=color, size=size, stock=stock)

    data = get(staff_client)
    found = {item["product"]["id"]: item for item in data["attention"]}

    assert data["attention_count"] == 3
    assert set(found) == {draft.pk, low.pk, sold.pk}
    assert found[draft.pk]["kind"] == "draft"
    assert found[draft.pk]["missing"] == ["name_en", "images", "colors", "sizes"]
    assert found[low.pk]["kind"] == "low"
    assert found[low.pk]["pieces_left"] == 3
    assert found[sold.pk]["kind"] == "sold_out"
    assert found[sold.pk]["sizes_out"] == ["S"]
    assert found[sold.pk]["pieces_out"] == [{"color": "أسود", "size": "M"}]


def test_attention_lists_five_and_counts_all(staff_client: Client) -> None:
    for _ in range(7):
        ready(stock=1)

    data = get(staff_client)

    assert data["attention_count"] == 7
    assert len(data["attention"]) == 5


def test_recent_is_the_latest_edits_first(
    staff_client: Client, django_assert_max_num_queries: Any
) -> None:
    products = [ready() for _ in range(8)]
    products[0].name_ar = "اتعدل دلوقتي"
    products[0].save()

    with django_assert_max_num_queries(12):
        data = get(staff_client)

    assert len(data["recent"]) == 6
    first = data["recent"][0]
    assert first["id"] == products[0].pk
    assert first["name"] == "اتعدل دلوقتي"
    assert first["cover"]["url"]
