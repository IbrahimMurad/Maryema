"""The owner's store settings, mounted at /api/v1/admin/settings. Staff only."""

from datetime import datetime

from django.http import HttpRequest
from ninja import Field
from ninja import Router
from ninja import Schema
from ninja import Status
from ninja.security import SessionAuthIsStaff

from maryema.store import services
from maryema.store.models import StoreSettings

router = Router(auth=SessionAuthIsStaff(), tags=["admin"])


class SettingsIn(Schema):
    name_ar: str = Field(max_length=80)
    name_en: str = Field(max_length=80)
    whatsapp: str = Field(max_length=20)  # 201012345678; spaces and + are dropped
    greeting_ar: str = Field("", max_length=120)
    greeting_en: str = Field("", max_length=120)
    delivery_ar: str = Field("", max_length=600)
    delivery_en: str = Field("", max_length=600)
    exchange_ar: str = Field("", max_length=600)
    exchange_en: str = Field("", max_length=600)
    hours_ar: str = Field("", max_length=120)
    hours_en: str = Field("", max_length=120)
    instagram: str = Field("", max_length=200)
    facebook: str = Field("", max_length=200)
    tiktok: str = Field("", max_length=200)


class SettingsOut(SettingsIn):
    updated_at: datetime


class InvalidOut(Schema):
    detail: str
    errors: dict[str, str]  # field → required or invalid


@router.get("", response=SettingsOut, summary="Store settings")
def settings(request: HttpRequest) -> StoreSettings:
    return StoreSettings.load()


@router.put("", response={200: SettingsOut, 400: InvalidOut}, summary="Save settings")
def save(request: HttpRequest, payload: SettingsIn) -> object:
    """400 errors: name_ar / name_en / whatsapp required; whatsapp invalid (an
    Egyptian mobile with 20 first); instagram / facebook / tiktok invalid
    (https:// links)."""
    try:
        return services.save_settings(services.SettingsData(**payload.model_dump()))
    except services.SettingsInvalidError as error:
        return Status(400, {"detail": str(error), "errors": error.errors})
