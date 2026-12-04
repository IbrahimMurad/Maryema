"""Settings for my laptop. Never used on a server."""

from .base import *  # noqa: F403
from .base import BASE_DIR
from .base import env
from .base import postgres_database

DEBUG = True

SECRET_KEY = env(
    "DJANGO_SECRET_KEY",
    default="django-insecure-local-only-change-me",
)

ALLOWED_HOSTS = ["localhost", "127.0.0.1", "0.0.0.0"]  # noqa: S104

# Postgres in Docker (POSTGRES_HOST comes from .envs/.local/.postgres);
# SQLite when running `uv run` on the host without Docker.
if env("POSTGRES_HOST", default=""):
    DATABASES = {"default": postgres_database()}
else:
    DATABASES = {
        "default": {
            "ENGINE": "django.db.backends.sqlite3",
            "NAME": BASE_DIR / "db.sqlite3",
        },
    }

# Email: Mailpit when running in Docker (DJANGO_EMAIL_HOST is set by
# .envs/.local/.django), otherwise base.py's console backend.
if env("DJANGO_EMAIL_HOST", default=""):
    MAILERS = {
        "default": {
            "BACKEND": "django.core.mail.backends.smtp.EmailBackend",
            "OPTIONS": {
                "host": env("DJANGO_EMAIL_HOST"),
                "port": env.int("DJANGO_EMAIL_PORT", default=1025),
            },
        },
    }
