"""Products: the status buttons, the editor and its photo uploads."""

from __future__ import annotations

from dataclasses import dataclass
from dataclasses import field
from datetime import timedelta
from decimal import Decimal
from functools import partial

from django.core.files import File
from django.core.files.storage import default_storage
from django.db import transaction
from django.db.models import Model
from django.db.models import Q
from django.db.models import QuerySet
from django.utils import timezone
from PIL import Image as PILImage

from ..admin_selectors import gaps_of
from ..admin_selectors import with_totals
from ..models import AttributeValue
from ..models import Category
from ..models import Color
from ..models import Product
from ..models import ProductImage
from ..models import Size
from ..models import Variant
from ..rules import MAX_IMAGES
from ..rules import publish_gaps


@dataclass(frozen=True)
class StatusChange:
    done: list[int]  # now in the new status
    skipped: list[int]  # not ready to publish: see rules.publish_gaps


def set_status(ids: list[int], status: str) -> StatusChange:
    """Moves products to a status. Publishing skips products that aren't
    ready; ids that don't exist are ignored."""
    products = list(with_totals(Product.objects.filter(pk__in=ids)))
    publishing = status == Product.Status.PUBLISHED
    done = [p.pk for p in products if not (publishing and gaps_of(p))]
    now = timezone.now()
    with transaction.atomic():
        moving = Product.objects.filter(pk__in=done).exclude(status=status)
        # update() skips save(): set what save() would, the first publish too.
        if publishing:
            moving.filter(published_at=None).update(published_at=now)
        moving.update(status=status, updated_at=now)
    return StatusChange(
        done=sorted(done), skipped=sorted({p.pk for p in products} - set(done))
    )


# The editor ------------------------------------------------------------------

MAX_UPLOAD_BYTES = 5 * 1024 * 1024
UPLOAD_FORMATS = {"JPEG", "PNG"}


@dataclass(frozen=True)
class ImageData:
    id: int
    color_id: int | None  # the gallery shows it with this colour
    alt: str = ""


@dataclass(frozen=True)
class StockData:
    color_id: int
    size_id: int
    stock: int


@dataclass(frozen=True)
class ProductData:
    """Everything the editor saves. The colours and sizes are those in stock,
    each colour in the order it first appears there."""

    name_ar: str
    name_en: str
    description_ar: str
    description_en: str
    category_id: int | None
    price: Decimal
    sale_price: Decimal | None
    status: str
    attribute_value_ids: list[int] = field(default_factory=list)
    images: list[ImageData] = field(default_factory=list)
    stock: list[StockData] = field(default_factory=list)


class ProductInvalidError(Exception):
    """errors: field → code, e.g. {"sale_price": "not_below_price"}.

    Codes: required (needed to publish), not_below_price, unknown (an id that
    doesn't exist or isn't allowed here), duplicate, too_many.
    """

    def __init__(self, errors: dict[str, str]) -> None:
        super().__init__("The product can't be saved as it is.")
        self.errors = errors


class ImageRejectedError(Exception):
    """code: too_big or not_image."""

    def __init__(self, code: str) -> None:
        super().__init__(f"Image rejected: {code}")
        self.code = code


def _exist(model: type[Model], ids: set[int]) -> bool:
    return model._default_manager.filter(pk__in=ids).count() == len(ids)


def _problems(data: ProductData, product: Product | None) -> dict[str, str]:
    errors: dict[str, str] = {}
    colors = {row.color_id for row in data.stock}
    sizes = {row.size_id for row in data.stock}
    images = [image.id for image in data.images]

    if data.sale_price is not None and data.sale_price >= data.price:
        errors["sale_price"] = "not_below_price"
    if data.category_id is not None and not _exist(Category, {data.category_id}):
        errors["category"] = "unknown"
    if not (_exist(Color, colors) and _exist(Size, sizes)):
        errors["stock"] = "unknown"
    elif len({(row.color_id, row.size_id) for row in data.stock}) < len(data.stock):
        errors["stock"] = "duplicate"
    if len(images) > MAX_IMAGES:
        errors["images"] = "too_many"
    else:
        claimable = ProductImage.objects.filter(pk__in=images).filter(
            Q(product=None) | Q(product=product) if product else Q(product=None)
        )
        if len(set(images)) < len(images) or claimable.count() < len(images):
            errors["images"] = "unknown"
    if not _exist(AttributeValue, set(data.attribute_value_ids)):
        errors["attributes"] = "unknown"

    if data.status == Product.Status.PUBLISHED:
        gaps = publish_gaps(
            name_en=data.name_en,
            category=data.category_id is not None,
            price=data.price,
            images=len(images),
            colors=len(colors),
            sizes=len(sizes),
        )
        errors |= {gap: "required" for gap in gaps if gap not in errors}
    return errors


def _save_variants(product: Product, stock: list[StockData]) -> None:
    """Updates pieces in place: shoppers' bags hold variant ids."""
    current = {(v.color_id, v.size_id): v for v in product.variants.all()}
    wanted = {(row.color_id, row.size_id): row.stock for row in stock}
    product.variants.exclude(
        pk__in=[v.pk for key, v in current.items() if key in wanted]
    ).delete()
    changed = []
    for key, variant in current.items():
        if key in wanted and variant.stock != wanted[key]:
            variant.stock = wanted[key]
            changed.append(variant)
    Variant.objects.bulk_update(changed, ["stock", "updated_at"])
    Variant.objects.bulk_create(
        Variant(product=product, color_id=c, size_id=s, stock=n)
        for (c, s), n in wanted.items()
        if (c, s) not in current
    )


def _delete_files(images: QuerySet[ProductImage]) -> None:
    names = [image.image.name for image in images if image.image.name]
    images.delete()
    for name in names:
        # Only once the rows are gone for good: a rollback keeps the files.
        transaction.on_commit(partial(default_storage.delete, name))


def _save_images(product: Product, images: list[ImageData], colors: set[int]) -> None:
    _delete_files(product.images.exclude(pk__in=[image.id for image in images]))
    rows = {
        row.pk: row
        for row in ProductImage.objects.filter(pk__in=[i.id for i in images])
    }
    for position, image in enumerate(images):
        row = rows[image.id]
        row.product = product
        row.position = position
        row.color_id = image.color_id if image.color_id in colors else None
        row.alt_text = image.alt.strip()
    ProductImage.objects.bulk_update(
        rows.values(), ["product", "position", "color", "alt_text", "updated_at"]
    )


def save_product(data: ProductData, product: Product | None = None) -> Product:
    """Creates or updates a product from the editor.

    Raises ProductInvalidError; publishing needs everything publish_gaps asks.
    """
    errors = _problems(data, product)
    if errors:
        raise ProductInvalidError(errors)

    product = product or Product()
    product.name_ar = data.name_ar
    product.name_en = data.name_en
    product.description_ar = data.description_ar
    product.description_en = data.description_en
    product.category_id = data.category_id
    product.price = data.price
    product.sale_price = data.sale_price
    product.status = data.status
    with transaction.atomic():
        product.save()
        product.attribute_values.set(data.attribute_value_ids)
        _save_variants(product, data.stock)
        _save_images(product, data.images, {row.color_id for row in data.stock})
        product.refresh_search_text()  # the colours are part of it
    return product


def delete_product(product: Product) -> None:
    with transaction.atomic():
        _delete_files(product.images.all())
        product.delete()


def upload_image(file: File) -> ProductImage:
    """Keeps a photo for a product yet to be saved. JPG or PNG, up to 5 MB."""
    if file.size is None or file.size > MAX_UPLOAD_BYTES:
        raise ImageRejectedError("too_big")
    try:
        with PILImage.open(file) as picture:
            picture.verify()
            kind = picture.format
    except (OSError, SyntaxError) as error:
        raise ImageRejectedError("not_image") from error
    if kind not in UPLOAD_FORMATS:
        raise ImageRejectedError("not_image")
    file.seek(0)
    return ProductImage.objects.create(image=file)


def discard_stale_uploads(older_than: timedelta = timedelta(days=1)) -> int:
    """Deletes photos uploaded for products that were never saved."""
    stale = ProductImage.objects.filter(
        product=None, created_at__lt=timezone.now() - older_than
    )
    count = stale.count()
    with transaction.atomic():
        _delete_files(stale)
    return count
