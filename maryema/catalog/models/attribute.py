from django.db import models
from django.utils.translation import gettext_lazy as _

from maryema.core.i18n import localized


class Attribute(models.Model):
    """A describing property the owner defines herself: material, length, sleeves."""

    name_ar = models.CharField(_("Arabic name"), max_length=40, unique=True)
    name_en = models.CharField(_("English name"), max_length=40, blank=True)
    position = models.PositiveSmallIntegerField(default=0)

    class Meta:
        ordering = ["position", "id"]

    def __str__(self) -> str:
        return self.name

    @property
    def name(self) -> str:
        return localized(self, "name")


class AttributeValue(models.Model):
    """One allowed answer: Material → Cotton. Fixed values keep the filters clean."""

    attribute = models.ForeignKey(
        Attribute, on_delete=models.CASCADE, related_name="values"
    )
    value_ar = models.CharField(_("Arabic value"), max_length=40)
    value_en = models.CharField(_("English value"), max_length=40, blank=True)
    position = models.PositiveSmallIntegerField(default=0)

    class Meta:
        ordering = ["attribute", "position", "id"]
        constraints = [
            models.UniqueConstraint(
                fields=["attribute", "value_ar"], name="attribute_value_unique"
            ),
        ]

    def __str__(self) -> str:
        return f"{self.attribute}: {self.value}"

    @property
    def value(self) -> str:
        return localized(self, "value")
