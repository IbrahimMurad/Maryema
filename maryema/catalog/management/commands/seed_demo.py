"""manage.py seed_demo: the prototype's catalog, for trying the site locally."""

from typing import Any

from django.conf import settings
from django.core.management.base import BaseCommand
from django.core.management.base import CommandError
from django.core.management.base import CommandParser

from maryema.catalog.demo.load import clear_catalog
from maryema.catalog.demo.load import load_demo
from maryema.catalog.models import Category
from maryema.catalog.models import Product


class Command(BaseCommand):
    help = (
        "Load the demo catalog: 15 products with drawn photos, in Arabic and English."
    )

    def add_arguments(self, parser: CommandParser) -> None:
        parser.add_argument(
            "--reset", action="store_true", help="Delete the current catalog first."
        )
        parser.add_argument(
            "--force", action="store_true", help="Run even though DEBUG is off."
        )

    def handle(self, *args: Any, reset: bool, force: bool, **options: Any) -> None:
        if not settings.DEBUG and not force:
            raise CommandError(
                "seed_demo is for development and DEBUG is off. "
                "Pass --force if you really mean it."
            )
        if Product.objects.exists() or Category.objects.exists():
            if not reset:
                raise CommandError(
                    "The catalog is not empty. Pass --reset to replace it."
                )
            clear_catalog()
        count = load_demo()
        self.stdout.write(self.style.SUCCESS(f"Loaded {count} demo products."))
