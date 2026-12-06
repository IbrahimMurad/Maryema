from __future__ import annotations

from datetime import datetime
from datetime import timedelta
from decimal import Decimal
from typing import TYPE_CHECKING
from typing import Any

from django.core.exceptions import ValidationError
from django.db import models
from django.db.models import F
from django.db.models import Q
from django.utils import timezone
from django.utils.translation import gettext_lazy as _

from maryema.core.i18n import localized
from maryema.core.models import TimeStampedModel
from maryema.core.text import normalize_search
from maryema.core.text import unique_slug

if TYPE_CHECKING:
    from .attribute import AttributeValue
    from .category import Category
    from .color import Color
    from .image import ProductImage
    from .size import Size

# "New in" = first published within this many days.
NEW_FOR_DAYS = 30


def new_since() -> datetime:
    return timezone.now() - timedelta(days=NEW_FOR_DAYS)


class ProductQuerySet(models.QuerySet["Product"]):
    def published(self) -> ProductQuerySet:
        return self.filter(status=Product.Status.PUBLISHED)

    def new(self) -> ProductQuerySet:
        return self.filter(published_at__gte=new_since())

    def on_sale(self) -> ProductQuerySet:
        return self.filter(sale_price__isnull=False)

    def in_category(self, category: Category) -> ProductQuerySet:
        """Products in the category or any category under it."""
        return self.filter(category__path__startswith=category.path)

    def search(self, query: str) -> ProductQuerySet:
        """Every word must appear; "فستان أحمر" finds "فُستان احمر"."""
        products = self
        for word in normalize_search(query).split():
            products = products.filter(search_text__contains=word)
        return products


class Product(TimeStampedModel):
    class Status(models.TextChoices):
        DRAFT = "draft", _("Draft")
        PUBLISHED = "published", _("Published")
        ARCHIVED = "archived", _("Archived")

    # A draft may wait for its category; a published product always has one.
    category = models.ForeignKey(
        "Category",
        on_delete=models.PROTECT,
        null=True,
        blank=True,
        related_name="products",
    )
    name_ar = models.CharField(_("Arabic name"), max_length=120)
    name_en = models.CharField(_("English name"), max_length=120, blank=True)
    description_ar = models.TextField(_("Arabic description"), blank=True)
    description_en = models.TextField(_("English description"), blank=True)
    care_ar = models.TextField(_("Arabic fabric and care"), blank=True)
    care_en = models.TextField(_("English fabric and care"), blank=True)
    slug = models.SlugField(max_length=140, unique=True, allow_unicode=True, blank=True)
    price = models.DecimalField(_("price"), max_digits=10, decimal_places=2)
    sale_price = models.DecimalField(
        _("sale price"), max_digits=10, decimal_places=2, null=True, blank=True
    )
    attribute_values: models.ManyToManyField[AttributeValue, Any] = (
        models.ManyToManyField("AttributeValue", blank=True, related_name="products")
    )
    status = models.CharField(
        max_length=10, choices=Status.choices, default=Status.DRAFT, db_index=True
    )
    is_featured = models.BooleanField(_("featured"), default=False)
    published_at = models.DateTimeField(null=True, blank=True, editable=False)
    search_text = models.TextField(editable=False, default="")

    objects = ProductQuerySet.as_manager()

    class Meta:
        ordering = ["-created_at", "-id"]
        constraints = [
            models.CheckConstraint(
                condition=Q(price__gte=0), name="product_price_not_negative"
            ),
            models.CheckConstraint(
                condition=Q(sale_price__isnull=True)
                | Q(sale_price__gte=0, sale_price__lt=F("price")),
                name="product_sale_below_price",
            ),
            models.CheckConstraint(
                condition=Q(category__isnull=False) | ~Q(status="published"),
                name="product_published_has_category",
            ),
        ]

    def __str__(self) -> str:
        return self.name

    def clean(self) -> None:
        super().clean()
        if (
            self.sale_price is not None
            and self.price is not None
            and not 0 <= self.sale_price < self.price
        ):
            raise ValidationError(
                {"sale_price": _("The sale price must be below the regular price.")}
            )

    def save(self, *args: Any, **kwargs: Any) -> None:
        if not self.slug:
            self.slug = unique_slug(self, self.name_ar, max_length=140)
        self.search_text = self.build_search_text()
        if self.status == self.Status.PUBLISHED and self.published_at is None:
            self.published_at = timezone.now()  # first publish only: "New arrivals"
        super().save(*args, **kwargs)

    def build_search_text(self) -> str:
        """Names, the category and its parent, and every colour on sale.

        So "عباية موف" finds a mauve abaya. Colours live on the variants: after
        changing those, call refresh_search_text().
        """
        words = [self.name_ar, self.name_en]
        category: Category | None = self.category
        while category is not None:
            words += [category.name_ar, category.name_en]
            category = category.parent
        if self.pk is not None:
            colors = self.variants.values_list("color__name_ar", "color__name_en")
            words += [name for pair in colors.distinct() for name in pair]
        return normalize_search(" ".join(words))

    def refresh_search_text(self) -> None:
        self.search_text = self.build_search_text()
        type(self)._default_manager.filter(pk=self.pk).update(
            search_text=self.search_text
        )

    @property
    def name(self) -> str:
        return localized(self, "name")

    @property
    def description(self) -> str:
        return localized(self, "description")

    @property
    def care(self) -> str:
        return localized(self, "care")

    @property
    def section(self) -> Category:
        """The top-level category it is filed under. Published products always
        have a category (a constraint says so), so the storefront can rely on it."""
        if self.category is None:
            raise ValueError(f"Product {self.pk} has no category yet.")
        return self.category.parent or self.category

    @property
    def is_on_sale(self) -> bool:
        return self.sale_price is not None

    @property
    def current_price(self) -> Decimal:
        return self.sale_price if self.sale_price is not None else self.price

    @property
    def is_new(self) -> bool:
        return self.published_at is not None and self.published_at >= new_since()

    # The helpers below read self.variants / self.images through .all(), so a
    # list prefetched by the selectors is reused instead of queried again.

    @property
    def cover(self) -> ProductImage | None:
        images = self.images.all()
        return images[0] if images else None

    @property
    def is_sold_out(self) -> bool:
        return not any(variant.stock > 0 for variant in self.variants.all())

    def color_options(self) -> list[Color]:
        """Each colour once, in the order its first variant was added."""
        colors: dict[int, Color] = {}
        for variant in self.variants.all():
            colors.setdefault(variant.color_id, variant.color)
        return list(colors.values())

    def size_options(self) -> list[Size]:
        sizes = {variant.size_id: variant.size for variant in self.variants.all()}
        return sorted(sizes.values(), key=lambda size: (size.position, size.pk))
