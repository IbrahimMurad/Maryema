from django.contrib import admin
from django.http import HttpRequest

from .models import StoreSettings


@admin.register(StoreSettings)
class StoreSettingsAdmin(admin.ModelAdmin):
    """One row: add it once, never delete it."""

    def has_add_permission(self, request: HttpRequest) -> bool:
        return not StoreSettings.objects.exists()

    def has_delete_permission(
        self, request: HttpRequest, obj: StoreSettings | None = None
    ) -> bool:
        return False
