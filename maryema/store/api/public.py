"""What the storefront shows about the store: contact links, policies, hours."""

from django.http import HttpRequest
from ninja import Router
from ninja import Schema

from maryema.store.models import StoreSettings

router = Router(tags=["store"])


class StoreOut(Schema):
    name: str
    whatsapp: str
    whatsapp_url: str
    phone: str
    email: str
    instagram: str
    facebook: str
    tiktok: str
    address: str
    map_url: str
    hours: str
    delivery: str
    exchange: str


@router.get("/settings", response=StoreOut, summary="Store details")
def store_settings(request: HttpRequest) -> StoreSettings:
    return StoreSettings.load()
