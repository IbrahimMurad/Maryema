from typing import Any

from django.test import Client

from maryema.catalog.models import Product
from maryema.catalog.tests.factories import CategoryFactory
from maryema.catalog.tests.factories import ProductFactory
from maryema.catalog.tests.factories import ProductImageFactory
from maryema.catalog.tests.factories import VariantFactory

URL = "/api/v1/admin/products"
Status = Product.Status


def get(client: Client, **params: Any) -> Any:
    response = client.get(URL, params)
    assert response.status_code == 200
    return response.json()


def change(client: Client, ids: list[int], status: str) -> Any:
    response = client.post(
        f"{URL}/status", {"ids": ids, "status": status}, content_type="application/json"
    )
    assert response.status_code == 200
    return response.json()


def ready(**fields: Any) -> Product:
    product = ProductFactory(name_en="Dress", **fields)
    ProductImageFactory(product=product)
    VariantFactory(product=product)
    return product


def test_signed_out_is_refused(client: Client, db: None) -> None:
    assert client.get(URL).status_code == 401
    assert client.post(f"{URL}/status", {}).status_code == 401


def test_rows_carry_category_and_stock(staff_client: Client) -> None:
    top = CategoryFactory(name_ar="عبايات")
    sub = CategoryFactory(name_ar="كاجوال", parent=top)
    product = ProductFactory(category=sub, status=Status.PUBLISHED)
    VariantFactory(product=product, stock=4)
    VariantFactory(product=product, stock=0)

    [row] = get(staff_client)["items"]

    assert row["category"] == {"id": sub.pk, "name": "كاجوال", "parent": "عبايات"}
    assert row["stock_total"] == 4
    assert row["out_count"] == 1
    assert row["variant_count"] == 2
    assert row["cover"] is None


def test_tabs_count_within_search_and_category(staff_client: Client) -> None:
    abayas = CategoryFactory()
    casual = CategoryFactory(parent=abayas)
    ProductFactory(name_ar="عباية سوداء", category=casual, status=Status.PUBLISHED)
    ProductFactory(name_ar="عبايه بيج", category=abayas, status=Status.DRAFT)
    ProductFactory(name_ar="عباية كحلي", status=Status.PUBLISHED)  # other category
    ProductFactory(name_ar="فستان", category=abayas, status=Status.PUBLISHED)

    data = get(staff_client, q="عبايه", category=abayas.pk, status="published")

    assert [row["name"] for row in data["items"]] == ["عباية سوداء"]
    assert data["counts"] == {"all": 2, "published": 1, "draft": 1, "archived": 0}
    assert (data["shop_total"], data["shop_published"]) == (4, 3)


def test_unknown_category_lists_nothing(staff_client: Client) -> None:
    ProductFactory()
    assert get(staff_client, category=999)["items"] == []


def test_list_queries_stay_flat(
    staff_client: Client, django_assert_max_num_queries: Any
) -> None:
    for _ in range(5):
        ready(category=CategoryFactory(parent=CategoryFactory()))
    with django_assert_max_num_queries(8):
        assert len(get(staff_client)["items"]) == 5


def test_publishing_skips_products_not_ready(staff_client: Client) -> None:
    complete = ready()
    bare = ProductFactory()

    assert change(staff_client, [complete.pk, bare.pk, 999], "published") == {
        "done": [complete.pk],
        "skipped": [bare.pk],
    }
    complete.refresh_from_db()
    bare.refresh_from_db()
    assert complete.status == Status.PUBLISHED
    assert complete.published_at is not None
    assert bare.status == Status.DRAFT


def test_archiving_keeps_the_first_publish_date(staff_client: Client) -> None:
    product = ready(status=Status.PUBLISHED)
    first = product.published_at
    edited = product.updated_at

    change(staff_client, [product.pk], "archived")
    change(staff_client, [product.pk], "published")

    product.refresh_from_db()
    assert product.status == Status.PUBLISHED
    assert product.published_at == first  # not "new" again
    assert product.updated_at > edited


def test_status_must_be_known(staff_client: Client) -> None:
    payload = {"ids": [1], "status": "deleted"}
    response = staff_client.post(
        f"{URL}/status", payload, content_type="application/json"
    )
    assert response.status_code == 422


def test_categories_list_the_tree_in_order(staff_client: Client) -> None:
    second = CategoryFactory(position=2)
    first = CategoryFactory(position=1)
    child = CategoryFactory(parent=first)
    ProductFactory(category=child)

    data = staff_client.get("/api/v1/admin/categories").json()

    assert [row["id"] for row in data] == [first.pk, child.pk, second.pk]
    assert data[1]["parent_id"] == first.pk
    assert [row["product_count"] for row in data] == [0, 1, 0]
