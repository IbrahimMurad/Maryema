"""Deletes photos uploaded in the editor for products that were never saved.

Run daily, e.g. from cron: python manage.py discard_uploads
"""

from typing import Any

from django.core.management.base import BaseCommand

from maryema.catalog.services.products import discard_stale_uploads


class Command(BaseCommand):
    help = "Delete editor uploads older than a day that no product claimed."

    def handle(self, *args: Any, **options: Any) -> None:
        count = discard_stale_uploads()
        self.stdout.write(f"Discarded {count} unclaimed photo(s).")
