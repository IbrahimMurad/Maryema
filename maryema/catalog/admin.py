"""Django's admin is the superuser's fallback; the owner uses the React admin."""

from typing import Any

from django.contrib import admin

from .models import Attribute
from .models import AttributeValue
from .models import Category
from .models import Color
from .models import Product
from .models import ProductImage
from .models import Size
from .models import Variant


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ("name_ar", "name_en", "parent", "size_guide", "position")
    list_select_related = ("parent",)
    readonly_fields = ("path", "depth")
    search_fields = ("name_ar", "name_en")


class VariantInline(admin.TabularInline):
    model = Variant
    extra = 0
    autocomplete_fields = ("color", "size")


class ProductImageInline(admin.TabularInline):
    model = ProductImage
    extra = 0


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = (
        "name_ar",
        "category",
        "price",
        "sale_price",
        "status",
        "is_featured",
    )
    list_filter = ("status", "is_featured", "category")
    list_select_related = ("category",)
    search_fields = ("name_ar", "name_en")
    autocomplete_fields = ("category",)
    filter_horizontal = ("attribute_values",)
    readonly_fields = ("published_at",)
    inlines = (VariantInline, ProductImageInline)

    def save_related(
        self, request: Any, form: Any, formsets: Any, change: bool
    ) -> None:
        super().save_related(request, form, formsets, change)
        form.instance.refresh_search_text()  # the variants' colours just changed


@admin.register(Color)
class ColorAdmin(admin.ModelAdmin):
    list_display = ("name_ar", "name_en", "hex")
    search_fields = ("name_ar", "name_en")


@admin.register(Size)
class SizeAdmin(admin.ModelAdmin):
    list_display = ("name_ar", "name_en", "group", "position")
    search_fields = ("name_ar", "name_en")


class AttributeValueInline(admin.TabularInline):
    model = AttributeValue
    extra = 0


@admin.register(Attribute)
class AttributeAdmin(admin.ModelAdmin):
    list_display = ("name_ar", "name_en", "position")
    inlines = (AttributeValueInline,)
