from django.core.validators import RegexValidator
from django.db import models
from django.db.models import Q
from django.utils.translation import gettext_lazy as _

from maryema.core.i18n import localized

HEX_PATTERN = r"^#[0-9A-Fa-f]{6}$"


class Color(models.Model):
    """Each color the store sells, once; variants and photos point at it."""

    name_ar = models.CharField(_("Arabic name"), max_length=40, unique=True)
    name_en = models.CharField(_("English name"), max_length=40, blank=True)
    hex = models.CharField(
        _("swatch"),
        max_length=7,
        validators=[RegexValidator(HEX_PATTERN, _("Use the #RRGGBB format."))],
    )

    class Meta:
        ordering = ["name_ar"]
        constraints = [
            models.CheckConstraint(
                condition=Q(hex__regex=HEX_PATTERN), name="color_hex_format"
            ),
        ]

    def __str__(self) -> str:
        return self.name

    @property
    def name(self) -> str:
        return localized(self, "name")
