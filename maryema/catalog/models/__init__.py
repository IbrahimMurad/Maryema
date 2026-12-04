"""One model per file. Import them from the package:

from maryema.catalog.models import Product
"""

from .attribute import Attribute
from .attribute import AttributeValue
from .category import Category
from .color import Color
from .image import ProductImage
from .product import Product
from .size import Size
from .variant import Variant

__all__ = [
    "Attribute",
    "AttributeValue",
    "Category",
    "Color",
    "Product",
    "ProductImage",
    "Size",
    "Variant",
]
