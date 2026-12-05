from __future__ import annotations

import re
from typing import Any

from django.db import models
from django.db.models import Q
from django.utils.translation import gettext_lazy as _

from maryema.core.i18n import localized
from maryema.core.models import TimeStampedModel


def digits_only(number: str) -> str:
    """ "+20 100-123 4567" → "201001234567", the form wa.me links need."""
    return re.sub(r"\D", "", number)


class StoreSettings(TimeStampedModel):
    """The one row behind the contact page, the footer and every WhatsApp link."""

    name_ar = models.CharField(_("Arabic name"), max_length=80, default="مريمة")
    name_en = models.CharField(_("English name"), max_length=80, default="Maryema")
    whatsapp = models.CharField(
        _("WhatsApp number"),
        max_length=20,
        blank=True,
        help_text=_("International format, digits only: 201001234567."),
    )
    phone = models.CharField(_("phone"), max_length=20, blank=True)
    email = models.EmailField(_("email"), blank=True)
    instagram = models.URLField(blank=True)
    facebook = models.URLField(blank=True)
    tiktok = models.URLField(blank=True)
    address_ar = models.TextField(_("Arabic address"), blank=True)
    address_en = models.TextField(_("English address"), blank=True)
    map_url = models.URLField(_("map link"), max_length=500, blank=True)
    hours_ar = models.CharField(_("Arabic opening hours"), max_length=120, blank=True)
    hours_en = models.CharField(_("English opening hours"), max_length=120, blank=True)
    delivery_ar = models.TextField(_("Arabic delivery note"), blank=True)
    delivery_en = models.TextField(_("English delivery note"), blank=True)
    exchange_ar = models.TextField(_("Arabic exchange policy"), blank=True)
    exchange_en = models.TextField(_("English exchange policy"), blank=True)
    greeting_ar = models.CharField(
        _("Arabic order greeting"),
        max_length=120,
        default="السلام عليكم، حابة أطلب:",
        help_text=_("The first line of every WhatsApp order."),
    )
    greeting_en = models.CharField(
        _("English order greeting"),
        max_length=120,
        default="Hello, I'd like to order:",
    )

    class Meta:
        verbose_name = verbose_name_plural = _("store settings")
        constraints = [
            models.CheckConstraint(condition=Q(id=1), name="storesettings_single_row"),
            models.CheckConstraint(
                condition=Q(whatsapp="") | Q(whatsapp__regex=r"^[0-9]{8,15}$"),
                name="storesettings_whatsapp_format",
                violation_error_message=_(
                    "Enter the WhatsApp number in international format: 201001234567."
                ),
            ),
        ]

    def __str__(self) -> str:
        return self.name

    def clean(self) -> None:
        super().clean()
        self.whatsapp = digits_only(self.whatsapp)  # before the constraint is checked

    def save(self, *args: Any, **kwargs: Any) -> None:
        self.pk = 1
        self.whatsapp = digits_only(self.whatsapp)
        super().save(*args, **kwargs)

    @classmethod
    def load(cls) -> StoreSettings:
        settings, _created = cls.objects.get_or_create(pk=1)
        return settings

    @property
    def name(self) -> str:
        return localized(self, "name")

    @property
    def address(self) -> str:
        return localized(self, "address")

    @property
    def hours(self) -> str:
        return localized(self, "hours")

    @property
    def delivery(self) -> str:
        return localized(self, "delivery")

    @property
    def exchange(self) -> str:
        return localized(self, "exchange")

    @property
    def greeting(self) -> str:
        return localized(self, "greeting")

    @property
    def whatsapp_url(self) -> str:
        return f"https://wa.me/{self.whatsapp}" if self.whatsapp else ""
