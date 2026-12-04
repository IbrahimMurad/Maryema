from django.db import models
from django.utils.translation import gettext_lazy as _

from maryema.core.i18n import localized


class Size(models.Model):
    """Sorted the way shoppers expect; one-size items use "مقاس واحد"."""

    name_ar = models.CharField(_("Arabic name"), max_length=16, unique=True)
    name_en = models.CharField(_("English name"), max_length=16, blank=True)
    position = models.PositiveSmallIntegerField(default=0)

    class Meta:
        ordering = ["position", "id"]

    def __str__(self) -> str:
        return self.name

    @property
    def name(self) -> str:
        return localized(self, "name")
