from __future__ import annotations

from pathlib import Path
from typing import Any
from uuid import uuid4

from django.core.exceptions import ValidationError
from django.db import models
from django.db import transaction
from django.db.models import Q
from django.utils.translation import gettext_lazy as _

from maryema.core.i18n import localized
from maryema.core.models import TimeStampedModel
from maryema.core.text import unique_slug

# 0 = top level, 1 = one level below it: two levels in all. Raising it later
# also needs Category.save() to rewrite a moved category's subtree paths.
MAX_DEPTH = 1


def category_image_path(instance: Category, filename: str) -> str:
    return f"categories/{uuid4().hex}{Path(filename).suffix.lower()}"


class CategoryQuerySet(models.QuerySet["Category"]):
    def roots(self) -> CategoryQuerySet:
        return self.filter(parent__isnull=True)

    def subtree_of(self, category: Category) -> CategoryQuerySet:
        """The category and everything under it: one indexed prefix lookup."""
        return self.filter(path__startswith=category.path)


class Category(TimeStampedModel):
    """A self-referencing tree; a category with no parent is a top-level section.

    `path` ("/1/4/") and `depth` are derived from the parent on every save.
    """

    class SizeGuide(models.TextChoices):
        """Which size-guide table the product page offers; set on top-level ones."""

        NONE = "", _("No size guide")
        ONE = "one", _("One size (hijabs)")
        FREE = "free", _("Free size (prayer wear)")
        LENGTH = "length", _("Lengths (abayas)")
        KHIMAR = "khimar", _("Khimar lengths")
        DRESS = "dress", _("Dress sizes")

    parent = models.ForeignKey(
        "self",
        on_delete=models.PROTECT,
        null=True,
        blank=True,
        related_name="children",
        verbose_name=_("parent"),
    )
    name_ar = models.CharField(_("Arabic name"), max_length=64)
    name_en = models.CharField(_("English name"), max_length=64, blank=True)
    slug = models.SlugField(max_length=80, unique=True, allow_unicode=True, blank=True)
    image = models.ImageField(upload_to=category_image_path, blank=True)
    size_guide = models.CharField(
        _("size guide"), max_length=8, choices=SizeGuide.choices, blank=True
    )
    position = models.PositiveSmallIntegerField(default=0)
    path = models.CharField(max_length=255, editable=False, db_index=True)
    depth = models.PositiveSmallIntegerField(default=0, editable=False)

    objects = CategoryQuerySet.as_manager()

    class Meta:
        ordering = ["position", "id"]
        verbose_name_plural = _("categories")
        constraints = [
            models.CheckConstraint(
                condition=Q(depth__lte=MAX_DEPTH), name="category_depth_max"
            ),
            models.CheckConstraint(
                condition=Q(parent__isnull=True, depth=0)
                | Q(parent__isnull=False, depth__gt=0),
                name="category_depth_matches_parent",
            ),
            models.UniqueConstraint(
                fields=["parent", "name_ar"],
                condition=Q(parent__isnull=False),
                name="category_unique_name_in_parent",
            ),
            models.UniqueConstraint(
                fields=["name_ar"],
                condition=Q(parent__isnull=True),
                name="category_unique_top_level_name",
            ),
        ]

    def __str__(self) -> str:
        return self.name

    def clean(self) -> None:
        super().clean()
        self.check_tree()

    def save(self, *args: Any, **kwargs: Any) -> None:
        self.check_tree()
        if not self.slug:
            self.slug = unique_slug(self, self.name_ar, max_length=80)
        self.depth = self.parent.depth + 1 if self.parent else 0
        with transaction.atomic():
            super().save(*args, **kwargs)
            # The path holds the category's own id, known only after the insert.
            path = f"{self.parent.path if self.parent else '/'}{self.pk}/"
            if path != self.path:
                self.path = path
                type(self)._default_manager.filter(pk=self.pk).update(path=path)

    def check_tree(self) -> None:
        parent = self.parent
        if parent is None:
            return
        if self.pk is not None and parent.pk == self.pk:
            raise ValidationError({"parent": _("A category cannot be its own parent.")})
        if parent.depth >= MAX_DEPTH:
            raise ValidationError(
                {"parent": _("Categories go two levels deep: pick a top-level parent.")}
            )
        if self.pk is not None and self.children.exists():
            raise ValidationError(
                {"parent": _("A category with sub-categories stays at the top level.")}
            )

    @property
    def name(self) -> str:
        return localized(self, "name")
