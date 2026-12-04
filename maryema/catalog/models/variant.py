from django.db import models
from django.utils.translation import gettext_lazy as _

from maryema.core.models import TimeStampedModel


class Variant(TimeStampedModel):
    """One color in one size: what a shopper picks and puts in the bag.

    Phase 1: the owner types `stock`. Phase 2: checkout decrements it inside
    select_for_update(), so two buyers can't take the last piece.
    """

    product = models.ForeignKey(
        "Product", on_delete=models.CASCADE, related_name="variants"
    )
    color = models.ForeignKey(
        "Color", on_delete=models.PROTECT, related_name="variants"
    )
    size = models.ForeignKey("Size", on_delete=models.PROTECT, related_name="variants")
    stock = models.PositiveIntegerField(_("pieces in stock"), default=0)

    class Meta:
        ordering = ["product", "id"]
        constraints = [
            models.UniqueConstraint(
                fields=["product", "color", "size"], name="variant_unique_color_size"
            ),
        ]

    def __str__(self) -> str:
        return f"{self.product} · {self.color} · {self.size}"

    @property
    def in_stock(self) -> bool:
        return self.stock > 0
