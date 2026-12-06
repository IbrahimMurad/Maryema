"""Changes the owner makes to the store's details. One row: StoreSettings."""

from __future__ import annotations

import re
from dataclasses import asdict
from dataclasses import dataclass

from .models import StoreSettings
from .models import digits_only

# Orders reach an Egyptian mobile: 20, then 10, 11, 12 or 15, then 8 digits.
EGYPTIAN_MOBILE = re.compile(r"^20(10|11|12|15)[0-9]{8}$")
SOCIAL_LINK = re.compile(r"^https://\S+\.\S+$")


class SettingsInvalidError(Exception):
    """errors: field → code: required, or invalid (WhatsApp number, links)."""

    def __init__(self, errors: dict[str, str]) -> None:
        super().__init__("The settings can't be saved as they are.")
        self.errors = errors


@dataclass(frozen=True)
class SettingsData:
    """What the settings page edits. The contact page's phone, email, address
    and map link aren't on it, and stay as they are."""

    name_ar: str
    name_en: str
    whatsapp: str
    greeting_ar: str
    greeting_en: str
    delivery_ar: str
    delivery_en: str
    exchange_ar: str
    exchange_en: str
    hours_ar: str
    hours_en: str
    instagram: str
    facebook: str
    tiktok: str


def _problems(data: SettingsData) -> dict[str, str]:
    errors: dict[str, str] = {}
    for field in ("name_ar", "name_en", "whatsapp"):
        if not getattr(data, field).strip():
            errors[field] = "required"
    if "whatsapp" not in errors and not EGYPTIAN_MOBILE.match(
        digits_only(data.whatsapp)
    ):
        errors["whatsapp"] = "invalid"
    for field in ("instagram", "facebook", "tiktok"):
        link = getattr(data, field).strip()
        if link and not SOCIAL_LINK.match(link):
            errors[field] = "invalid"
    return errors


def save_settings(data: SettingsData) -> StoreSettings:
    if errors := _problems(data):
        raise SettingsInvalidError(errors)
    settings = StoreSettings.load()
    for field, value in asdict(data).items():
        setattr(settings, field, value.strip())
    settings.save()  # keeps the number's digits only
    return settings
