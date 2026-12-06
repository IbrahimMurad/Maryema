from __future__ import annotations

from pathlib import Path
from uuid import uuid4

from django.db import models
from django.utils.translation import gettext_lazy as _

from maryema.core.i18n import active_language
from maryema.core.models import TimeStampedModel


def product_image_path(instance: ProductImage, filename: str) -> str:
    # Uploaded before the product may exist, so the name can't use its id.
    return f"products/{uuid4().hex}{Path(filename).suffix.lower()}"


class ProductImage(TimeStampedModel):
    """A gallery photo. Tagging a color lets the gallery follow the picked swatch.

    The admin uploads a photo as soon as it is picked, before a new product is
    saved: until then it has no product, and saving the product claims it.
    """

    product = models.ForeignKey(
        "Product",
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name="images",
    )
    color = models.ForeignKey(
        "Color", on_delete=models.PROTECT, null=True, blank=True, related_name="+"
    )
    image = models.ImageField(upload_to=product_image_path)
    position = models.PositiveSmallIntegerField(default=0)  # the first is the cover
    alt_text = models.CharField(
        _("description for screen readers"), max_length=160, blank=True
    )

    class Meta:
        ordering = ["position", "id"]

    def __str__(self) -> str:
        return self.alt

    @property
    def alt(self) -> str:
        """Alt text in the page's language: the owner's description on Arabic
        pages, otherwise built from the product's name and the colour."""
        if self.alt_text and active_language() == "ar":
            return self.alt_text
        name = self.product.name if self.product else ""
        return f"{name} · {self.color.name}" if self.color else name
