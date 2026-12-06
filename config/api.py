"""The HTTP API: one NinjaAPI, mounted at /api/v1/ in config/urls.py.

Each app adds its own Router here, e.g. api.add_router("/products/", router).
Interactive docs: /api/v1/docs · OpenAPI schema: /api/v1/openapi.json
"""

from django.http import HttpRequest
from ninja import NinjaAPI
from ninja import Schema

from maryema.catalog.api.admin import router as catalog_admin_router
from maryema.catalog.api.public import router as catalog_router
from maryema.orders.api.public import router as orders_router
from maryema.store.api.admin import router as store_admin_router
from maryema.store.api.public import router as store_router
from maryema.users.api.auth import router as admin_auth_router

api = NinjaAPI(title="Maryema API", version="1.0.0")
api.add_router("/catalog/", catalog_router)
api.add_router("/store/", store_router)
api.add_router("/orders/", orders_router)
api.add_router("/admin/auth/", admin_auth_router)
api.add_router("/admin/settings", store_admin_router)
api.add_router("/admin/", catalog_admin_router)


class HealthOut(Schema):
    status: str


@api.get("/health", response=HealthOut, tags=["meta"], summary="Liveness check")
def health(request: HttpRequest) -> HealthOut:
    """Answers without touching the database: for proxies and deploy checks."""
    return HealthOut(status="ok")
