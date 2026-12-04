from __future__ import annotations

from pathlib import Path
from uuid import uuid4

from django.db import models

from maryema.core.models import TimeStampedModel


def product_image_path(instance: ProductImage, filename: str) -> str:
    return (
        f"products/{instance.product_id}/{uuid4().hex}{Path(filename).suffix.lower()}"
    )


class ProductImage(TimeStampedModel):
    """A gallery photo. Tagging a color lets the gallery follow the picked swatch."""

    product = models.ForeignKey(
        "Product", on_delete=models.CASCADE, related_name="images"
    )
    color = models.ForeignKey(
        "Color", on_delete=models.PROTECT, null=True, blank=True, related_name="+"
    )
    image = models.ImageField(upload_to=product_image_path)
    position = models.PositiveSmallIntegerField(default=0)  # the first is the cover

    class Meta:
        ordering = ["position", "id"]

    def __str__(self) -> str:
        return self.alt

    @property
    def alt(self) -> str:
        """Alt text in the page's language, built rather than stored."""
        if self.color is None:
            return self.product.name
        return f"{self.product.name} · {self.color.name}"
