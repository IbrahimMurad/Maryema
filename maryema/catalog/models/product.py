from __future__ import annotations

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


class ProductQuerySet(models.QuerySet["Product"]):
    def published(self) -> ProductQuerySet:
        return self.filter(status=Product.Status.PUBLISHED)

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

    category = models.ForeignKey(
        "Category", on_delete=models.PROTECT, related_name="products"
    )
    name_ar = models.CharField(_("Arabic name"), max_length=120)
    name_en = models.CharField(_("English name"), max_length=120, blank=True)
    description_ar = models.TextField(_("Arabic description"), blank=True)
    description_en = models.TextField(_("English description"), blank=True)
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
        self.search_text = normalize_search(f"{self.name_ar} {self.name_en}")
        if self.status == self.Status.PUBLISHED and self.published_at is None:
            self.published_at = timezone.now()  # first publish only: "New arrivals"
        super().save(*args, **kwargs)

    @property
    def name(self) -> str:
        return localized(self, "name")

    @property
    def description(self) -> str:
        return localized(self, "description")

    @property
    def is_on_sale(self) -> bool:
        return self.sale_price is not None

    @property
    def current_price(self) -> Decimal:
        return self.sale_price if self.sale_price is not None else self.price
