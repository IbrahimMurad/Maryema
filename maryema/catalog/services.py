"""Changes the owner makes to the catalog. Reads live in the selectors."""

from __future__ import annotations

from dataclasses import dataclass

from django.db import transaction
from django.utils import timezone

from .admin_selectors import gaps_of
from .admin_selectors import with_totals
from .models import Product


@dataclass(frozen=True)
class StatusChange:
    done: list[int]  # now in the new status
    skipped: list[int]  # not ready to publish: see rules.publish_gaps


def set_status(ids: list[int], status: str) -> StatusChange:
    """Moves products to a status. Publishing skips products that aren't
    ready; ids that don't exist are ignored."""
    products = list(with_totals(Product.objects.filter(pk__in=ids)))
    publishing = status == Product.Status.PUBLISHED
    done = [p.pk for p in products if not (publishing and gaps_of(p))]
    now = timezone.now()
    with transaction.atomic():
        moving = Product.objects.filter(pk__in=done).exclude(status=status)
        # update() skips save(): set what save() would, the first publish too.
        if publishing:
            moving.filter(published_at=None).update(published_at=now)
        moving.update(status=status, updated_at=now)
    return StatusChange(
        done=sorted(done), skipped=sorted({p.pk for p in products} - set(done))
    )
