"""Arabic + English columns: pick the active language, fall back to Arabic."""

from django.conf import settings
from django.utils.translation import get_language


def active_language() -> str:
    """ "ar" or "en": the language LocaleMiddleware activated for this request."""
    return (get_language() or settings.LANGUAGE_CODE).split("-")[0]


def localized(obj: object, field: str) -> str:
    """`obj.<field>_en` when English is active and filled in, else `obj.<field>_ar`."""
    language = active_language()
    if language != "ar":
        value = getattr(obj, f"{field}_{language}", "")
        if value:
            return str(value)
    return str(getattr(obj, f"{field}_ar"))
