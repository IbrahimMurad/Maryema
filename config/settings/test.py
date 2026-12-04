"""Settings for pytest: fast and isolated."""

from .base import *  # noqa: F403
from .base import env
from .base import postgres_database

SECRET_KEY = env("DJANGO_SECRET_KEY", default="django-insecure-test-only")

# Postgres in Docker and CI; SQLite in memory for a quick `uv run pytest` on the host.
if env("POSTGRES_HOST", default=""):
    DATABASES = {"default": postgres_database()}
else:
    DATABASES = {
        "default": {"ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"},
    }

# Hashing passwords properly is slow on purpose; tests don't need that.
PASSWORD_HASHERS = ["django.contrib.auth.hashers.MD5PasswordHasher"]

# Emails go to an in-memory outbox (pytest-django: `mailoutbox` fixture).
MAILERS = {"default": {"BACKEND": "django.core.mail.backends.locmem.EmailBackend"}}

# Tests never run collectstatic: don't scan STATIC_ROOT at startup
# (WhiteNoise would warn "No directory at: …/staticfiles/" on every request).
WHITENOISE_AUTOREFRESH = True

# Uploaded files (product photos) stay in memory: tests never write to disk.
STORAGES = {
    "default": {"BACKEND": "django.core.files.storage.InMemoryStorage"},
    "staticfiles": {"BACKEND": "django.contrib.staticfiles.storage.StaticFilesStorage"},
}
