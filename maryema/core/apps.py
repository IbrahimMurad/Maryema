from django.apps import AppConfig


class CoreConfig(AppConfig):
    """Shared building blocks: an abstract base model and text helpers. No tables."""

    name = "maryema.core"
