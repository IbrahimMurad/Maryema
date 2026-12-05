"""Write the demo catalog to the database, photos included."""

from __future__ import annotations

from datetime import timedelta
from decimal import Decimal

from django.core.files.base import ContentFile
from django.db import transaction
from django.utils import timezone

from maryema.catalog.models import Attribute
from maryema.catalog.models import AttributeValue
from maryema.catalog.models import Category
from maryema.catalog.models import Color
from maryema.catalog.models import Product
from maryema.catalog.models import ProductImage
from maryema.catalog.models import Size
from maryema.catalog.models import Variant
from maryema.store.models import StoreSettings

from . import data
from .figure import Look
from .figure import close_up
from .figure import portrait
from .figure import swatch


def clear_catalog() -> None:
    """Delete every catalog row and the photo files behind them."""
    for image in ProductImage.objects.all():
        image.image.delete(save=False)
    for category in Category.objects.exclude(image=""):
        category.image.delete(save=False)
    Product.objects.all().delete()
    Category.objects.filter(parent__isnull=False).delete()  # PROTECT: children first
    Category.objects.all().delete()
    Color.objects.all().delete()
    Size.objects.all().delete()
    Attribute.objects.all().delete()


def look_for(section: str, color_key: str, skin: str) -> Look:
    """How the design dresses the figure for a product in this colour."""
    hex_color = data.COLORS[color_key][2]
    if section == "hijabs":
        return Look("tunic", hex_color, "#E9DCCB", skin, "#453F3D")
    if section == "khimars":
        return Look("khimar", hex_color, "#E9DCCB", skin, "#D08478")
    if section == "isdals":
        return Look("isdal", hex_color, hex_color, skin, "#453F3D")
    if section == "abayas":
        hijab = "#6A615D" if color_key == "beige" else "#D9C2A7"
        return Look("abaya", hijab, hex_color, skin, "#D08478")
    hijab = "#E3A9A0" if color_key == "mauve" else "#A9799A"
    return Look("dress", hijab, hex_color, skin, "#453F3D")


def split_stock(pieces: int, colors: int, index: int) -> int:
    """Share a size's pieces across its colours, as the admin prototype does."""
    if pieces == 0:
        return 0
    return max(1, pieces // colors + (1 if index < pieces % colors else 0))


def _svg(name: str, svg: str) -> ContentFile[bytes]:
    return ContentFile(svg.encode(), name=name)


@transaction.atomic
def load_demo() -> int:
    """Load colours, sizes, attributes, categories and products; return the count."""
    colors = {
        key: Color.objects.create(name_ar=ar, name_en=en, hex=hex_color)
        for key, (ar, en, hex_color) in data.COLORS.items()
    }
    sizes = {
        key: Size.objects.create(name_ar=ar, name_en=en, group=group, position=i)
        for i, (key, (ar, en, group)) in enumerate(data.SIZES.items())
    }
    values: dict[str, AttributeValue] = {}
    for i, (key, (ar, en, options)) in enumerate(data.ATTRIBUTES.items()):
        attribute = Attribute.objects.create(name_ar=ar, name_en=en, position=i)
        for j, (value_key, (value_ar, value_en)) in enumerate(options.items()):
            values[f"{key}:{value_key}"] = attribute.values.create(
                value_ar=value_ar, value_en=value_en, position=j
            )

    categories: dict[str, Category] = {}
    for i, (key, (ar, en, guide, tile, subs)) in enumerate(data.CATEGORIES.items()):
        top = Category(name_ar=ar, name_en=en, size_guide=guide, position=i)
        kind, hijab, outfit, trim, view = tile
        look = Look(kind, hijab, outfit, "#D9AE8E", trim)
        # Drawn for the home page's 84×96 tile; the categories page fits it whole.
        svg = (
            close_up(look, view, width=420, height=480, top=0)
            if view
            else portrait(look, width=420, height=480, top=20)
        )
        top.image.save(f"{key}.svg", _svg(f"{key}.svg", svg), save=False)
        top.save()
        categories[key] = top
        for j, (sub_key, (sub_ar, sub_en)) in enumerate(subs.items()):
            categories[f"{key}/{sub_key}"] = Category.objects.create(
                parent=top, name_ar=sub_ar, name_en=sub_en, position=j
            )

    now = timezone.now()
    for n, row in enumerate(data.PRODUCTS, start=1):
        (section, sub, ar, en, price, sale, color_keys, stock, texts, status, new,
         attributes) = row  # fmt: skip
        description_ar, description_en, care_ar, care_en = data.TEXTS.get(
            texts, ("", "", "", "")
        )
        product = Product.objects.create(
            category=categories[f"{section}/{sub}" if sub else section],
            name_ar=ar,
            name_en=en,
            description_ar=description_ar,
            description_en=description_en,
            care_ar=care_ar,
            care_en=care_en,
            price=Decimal(price),
            sale_price=Decimal(sale) if sale is not None else None,
            status=status,
        )
        product.attribute_values.set([values[key] for key in attributes.split()])
        for ci, color_key in enumerate(color_keys):
            for size_key, pieces in stock.items():
                Variant.objects.create(
                    product=product,
                    color=colors[color_key],
                    size=sizes[size_key],
                    stock=split_stock(pieces, len(color_keys), ci),
                )
        if status != Product.Status.DRAFT:
            _photos(product, section, color_keys, colors, data.SKINS[n % 3])
        product.refresh_search_text()
        if product.published_at is not None:
            # New pieces in the prototype's order; the rest published long ago.
            age = timedelta(hours=n) if new else timedelta(days=40, hours=n)
            Product.objects.filter(pk=product.pk).update(published_at=now - age)

    settings = StoreSettings.load()
    for field, value in data.STORE.items():
        setattr(settings, field, value)
    settings.save()
    return len(data.PRODUCTS)


def _photos(
    product: Product,
    section: str,
    color_keys: list[str],
    colors: dict[str, Color],
    skin: str,
) -> None:
    """Three photos per colour: head to toe, close up, and the fabric."""
    position = 0
    for color_key in color_keys:
        look = look_for(section, color_key, skin)
        shots = {
            "full": portrait(look),
            "close": close_up(look),
            "fabric": swatch(data.COLORS[color_key][2]),
        }
        for shot, svg in shots.items():
            image = ProductImage(
                product=product, color=colors[color_key], position=position
            )
            name = f"{color_key}-{shot}.svg"
            image.image.save(name, _svg(name, svg), save=False)
            image.save()
            position += 1
