"""Catalog rules the owner's admin applies in more than one place."""

from __future__ import annotations

from decimal import Decimal

LOW_STOCK = 4  # pieces left in a published product before the dashboard says so


MAX_IMAGES = 6


def publish_gaps(
    *,
    name_en: str,
    category: bool,
    price: Decimal,
    images: int,
    colors: int,
    sizes: int,
) -> list[str]:
    """What a product still needs before shoppers can see it, by field.

    The English name is needed for the English storefront; a price of 0 means
    none was set. An empty list: ready to publish.
    """
    gaps = {
        "name_en": not name_en.strip(),
        "category": not category,
        "price": price <= 0,
        "images": images == 0,
        "colors": colors == 0,
        "sizes": sizes == 0,
    }
    return [field for field, missing in gaps.items() if missing]
