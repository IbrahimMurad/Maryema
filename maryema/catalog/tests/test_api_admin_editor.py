import io
from datetime import timedelta
from typing import Any

import pytest
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import Client
from PIL import Image

from maryema.catalog.models import Product
from maryema.catalog.models import ProductImage
from maryema.catalog.models import Variant
from maryema.catalog.services.products import discard_stale_uploads
from maryema.catalog.tests.factories import AttributeValueFactory
from maryema.catalog.tests.factories import CategoryFactory
from maryema.catalog.tests.factories import ColorFactory
from maryema.catalog.tests.factories import ProductFactory
from maryema.catalog.tests.factories import ProductImageFactory
from maryema.catalog.tests.factories import SizeFactory
from maryema.catalog.tests.factories import VariantFactory

URL = "/api/v1/admin/products"


@pytest.fixture(autouse=True)
def _media(settings: Any, tmp_path: Any) -> None:
    settings.MEDIA_ROOT = tmp_path


def photo(kind: str = "PNG", name: str = "p.png") -> SimpleUploadedFile:
    buffer = io.BytesIO()
    Image.new("RGB", (4, 4), "pink").save(buffer, kind)
    return SimpleUploadedFile(name, buffer.getvalue())


def send(client: Client, method: str, url: str, body: dict) -> Any:
    return getattr(client, method)(url, body, content_type="application/json")


def upload(client: Client) -> int:
    response = client.post(f"{URL}/images", {"file": photo()})
    assert response.status_code == 201
    return response.json()["id"]


def complete(client: Client, **fields: Any) -> dict:
    """A body that can be published."""
    black, small = ColorFactory(), SizeFactory()
    return {
        "name_ar": "  عباية  ",
        "name_en": "Abaya",
        "category_id": CategoryFactory().pk,
        "price": "900",
        "status": "published",
        "images": [{"id": upload(client), "color_id": black.pk, "alt": "عباية"}],
        "stock": [{"color_id": black.pk, "size_id": small.pk, "stock": 3}],
    } | fields


def test_a_draft_needs_only_its_arabic_name(staff_client: Client) -> None:
    response = send(staff_client, "post", URL, {"name_ar": "مسودة"})

    assert response.status_code == 201
    body = response.json()
    assert body["status"] == "draft"
    assert body["category_id"] is None
    assert body["price"] == 0


def test_publishing_lists_every_gap(staff_client: Client) -> None:
    body = {"name_ar": "عباية", "status": "published"}

    response = send(staff_client, "post", URL, body)

    assert response.status_code == 400
    assert response.json()["errors"] == {
        "name_en": "required",
        "category": "required",
        "price": "required",
        "images": "required",
        "colors": "required",
        "sizes": "required",
    }
    assert not Product.objects.exists()


def test_create_publishes_with_photos_and_pieces(staff_client: Client) -> None:
    value = AttributeValueFactory()
    body = complete(staff_client, attribute_value_ids=[value.pk])

    response = send(staff_client, "post", URL, body)

    assert response.status_code == 201
    data = response.json()
    assert data["name_ar"] == "عباية"  # trimmed
    assert data["images"][0]["alt"] == "عباية"
    assert data["stock"][0]["stock"] == 3
    assert data["attribute_value_ids"] == [value.pk]
    product = Product.objects.get()
    assert product.published_at is not None
    assert "abaya" in product.search_text


def test_sale_price_must_be_below_price(staff_client: Client) -> None:
    body = {"name_ar": "عباية", "price": "500", "sale_price": "500"}
    response = send(staff_client, "post", URL, body)
    assert response.json()["errors"] == {"sale_price": "not_below_price"}


def test_update_keeps_the_variants_shoppers_hold(staff_client: Client) -> None:
    product = ProductFactory()
    kept = VariantFactory(product=product, stock=1)
    gone = VariantFactory(product=product)
    new_size = SizeFactory()
    body = {
        "name_ar": "اسم جديد",
        "stock": [
            {"color_id": kept.color_id, "size_id": kept.size_id, "stock": 9},
            {"color_id": kept.color_id, "size_id": new_size.pk, "stock": 2},
        ],
    }

    response = send(staff_client, "put", f"{URL}/{product.pk}", body)

    assert response.status_code == 200
    kept.refresh_from_db()
    assert kept.stock == 9
    assert not Variant.objects.filter(pk=gone.pk).exists()
    assert product.variants.count() == 2


def test_photos_are_reordered_and_dropped(staff_client: Client) -> None:
    product = ProductFactory()
    first = ProductImageFactory(product=product)
    second = ProductImageFactory(product=product)
    images = [{"id": second.pk}, {"id": upload(staff_client)}]
    body = {"name_ar": "عباية", "images": images}

    data = send(staff_client, "put", f"{URL}/{product.pk}", body).json()

    ids = [image["id"] for image in data["images"]]
    assert len(ids) == 2
    assert ids[0] == second.pk
    assert not ProductImage.objects.filter(pk=first.pk).exists()


def test_another_products_photo_cant_be_claimed(staff_client: Client) -> None:
    taken = ProductImageFactory()
    body = {"name_ar": "عباية", "images": [{"id": taken.pk}]}
    response = send(staff_client, "post", URL, body)
    assert response.json()["errors"] == {"images": "unknown"}


def test_delete(staff_client: Client) -> None:
    product = ProductFactory()
    ProductImageFactory(product=product)

    assert staff_client.delete(f"{URL}/{product.pk}").status_code == 204
    assert not Product.objects.exists()
    assert not ProductImage.objects.exists()
    assert staff_client.get(f"{URL}/{product.pk}").status_code == 404


def test_upload_takes_jpg_and_png_only(staff_client: Client) -> None:
    jpg = staff_client.post(f"{URL}/images", {"file": photo("JPEG", "a.jpg")})
    assert jpg.status_code == 201
    gif = staff_client.post(f"{URL}/images", {"file": photo("GIF", "a.gif")})
    text = staff_client.post(
        f"{URL}/images", {"file": SimpleUploadedFile("a.png", b"not a picture")}
    )
    assert gif.json()["code"] == "not_image"
    assert text.json()["code"] == "not_image"


def test_stale_uploads_are_discarded(staff_client: Client) -> None:
    upload(staff_client)
    assert discard_stale_uploads() == 0  # too fresh
    assert discard_stale_uploads(older_than=timedelta(0)) == 1


def test_options_lists(staff_client: Client) -> None:
    color = ColorFactory()
    VariantFactory(color=color)
    value = AttributeValueFactory()

    colors = staff_client.get("/api/v1/admin/colors").json()
    attributes = staff_client.get("/api/v1/admin/attributes").json()

    assert [(c["id"], c["product_count"]) for c in colors if c["id"] == color.pk] == [
        (color.pk, 1)
    ]
    assert attributes[0]["values"][0]["id"] == value.pk
    assert staff_client.get("/api/v1/admin/sizes").status_code == 200
