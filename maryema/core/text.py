"""Arabic-aware text helpers: search normalization and unicode slugs."""

import re

from django.db import models
from django.utils.text import slugify

# Harakat (fathatan … sukun), superscript alef, and tatweel (the stretching "ـ").
_DIACRITICS = re.compile("[ً-ْٰـ]")

# Spellings shoppers mix up, folded to one form; Arabic-Indic and
# Persian digits become 0-9.
_FOLD = str.maketrans(
    {
        "أ": "ا",
        "إ": "ا",
        "آ": "ا",
        "ٱ": "ا",
        "ة": "ه",
        "ى": "ي",
        **{chr(0x0660 + d): str(d) for d in range(10)},
        **{chr(0x06F0 + d): str(d) for d in range(10)},
    }
)


def strip_diacritics(text: str) -> str:
    return _DIACRITICS.sub("", text)


def normalize_search(text: str) -> str:
    """One form for every spelling.

    "فُستان" and "فستان" match, as do أ/ا, ة/ه, ى/ي and ٣٨/38.
    """
    folded = strip_diacritics(text).translate(_FOLD).casefold()
    return " ".join(folded.split())


def unique_slug(instance: models.Model, source: str, *, max_length: int) -> str:
    """A slug from `source` (Arabic letters kept), with -2, -3… if it's taken."""
    base = slugify(strip_diacritics(source), allow_unicode=True)[:max_length].strip("-")
    base = base or "item"
    others = type(instance)._default_manager.exclude(pk=instance.pk)
    slug, n = base, 2
    while others.filter(slug=slug).exists():
        suffix = f"-{n}"
        slug = f"{base[: max_length - len(suffix)]}{suffix}"
        n += 1
    return slug
