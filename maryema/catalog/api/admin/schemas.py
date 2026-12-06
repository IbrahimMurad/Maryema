"""Shapes the admin's catalog endpoints share. The admin reads Arabic names."""

from datetime import datetime

from ninja import Schema

from maryema.catalog.api.schemas import ImageOut


class ProductRefOut(Schema):
    id: int
    name: str
    status: str
    cover: ImageOut | None

    @staticmethod
    def resolve_name(obj: object) -> str:
        return obj.name_ar  # type: ignore[attr-defined]


class RecentOut(ProductRefOut):
    updated_at: datetime


class InvalidOut(Schema):
    """A form the server turned down: field → code (required, duplicate…)."""

    detail: str
    errors: dict[str, str]
