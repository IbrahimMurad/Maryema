"""The admin's first page: counts, what needs a look, and the latest edits."""

from typing import Literal

from django.http import HttpRequest
from ninja import Router
from ninja import Schema

from maryema.catalog import admin_selectors

from .schemas import ProductRefOut
from .schemas import RecentOut

router = Router()


class StatsOut(Schema):
    published: int
    drafts: int
    pieces_out: int
    categories: int
    top_categories: int


class PieceOut(Schema):
    color: str
    size: str


class AttentionOut(Schema):
    product: ProductRefOut
    kind: Literal["draft", "sold_out", "low"]
    missing: list[str]  # draft: name_en, price, images, colors, sizes
    sizes_out: list[str]  # sold_out: sizes gone in every colour
    pieces_out: list[PieceOut]  # sold_out: the other pieces gone
    pieces_left: int  # low


class DashboardOut(Schema):
    stats: StatsOut
    active_products: int
    attention: list[AttentionOut]
    attention_count: int
    recent: list[RecentOut]


@router.get("", response=DashboardOut, summary="Dashboard")
def dashboard(request: HttpRequest) -> admin_selectors.Dashboard:
    """Shop totals, the first products needing a look, the latest edits."""
    return admin_selectors.dashboard()
