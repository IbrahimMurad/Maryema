# ruff: noqa: E501
"""Settings shared by every environment (local, test, production)."""

from pathlib import Path
from typing import Any

import environ
from django.utils.translation import gettext_lazy as _

# Build paths inside the project like this: BASE_DIR / 'subdir'.
# config/settings/base.py → up 3 levels = repo root
BASE_DIR = Path(__file__).resolve().parent.parent.parent
APPS_DIR = BASE_DIR / "maryema"

# Reads os.environ. Values come from .envs/* via docker compose `env_file:`.
env = environ.Env()


DEBUG = env.bool("DJANGO_DEBUG", default=False)

ALLOWED_HOSTS: list[str] = []


# Application definition

INSTALLED_APPS = [
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    # third-party
    "ninja",  # serves the API docs' static files (Swagger UI)
    # my apps
    "maryema.core",
    "maryema.users",
    "maryema.catalog",
    "maryema.store",
    "maryema.orders",
]

MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "whitenoise.middleware.WhiteNoiseMiddleware",  # serves /static/ in production
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.locale.LocaleMiddleware",  # Accept-Language → active language
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]

ROOT_URLCONF = "config.urls"

TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [APPS_DIR / "templates"],
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.request",
                "django.contrib.auth.context_processors.auth",
                "django.contrib.messages.context_processors.messages",
            ],
        },
    },
]

WSGI_APPLICATION = "config.wsgi.application"


# Database: built from the POSTGRES_* variables, the same ones the postgres
# container reads (.envs/*/.postgres), so the password is written only once.
# Each environment decides whether Postgres is required (see local/test/production).
def postgres_database() -> dict[str, Any]:
    return {
        "ENGINE": "django.db.backends.postgresql",
        "HOST": env("POSTGRES_HOST"),
        "PORT": env.int("POSTGRES_PORT", default=5432),
        "NAME": env("POSTGRES_DB"),
        "USER": env("POSTGRES_USER"),
        "PASSWORD": env("POSTGRES_PASSWORD"),
    }


# Password validation
# https://docs.djangoproject.com/en/stable/ref/settings/#auth-password-validators

AUTH_PASSWORD_VALIDATORS = [
    {
        "NAME": "django.contrib.auth.password_validation.UserAttributeSimilarityValidator",
    },
    {
        "NAME": "django.contrib.auth.password_validation.MinimumLengthValidator",
    },
    {
        "NAME": "django.contrib.auth.password_validation.CommonPasswordValidator",
    },
    {
        "NAME": "django.contrib.auth.password_validation.NumericPasswordValidator",
    },
]


# Internationalization
# https://docs.djangoproject.com/en/stable/topics/i18n/

# Arabic first; English is optional per text and falls back to Arabic.
LANGUAGE_CODE = "ar"
LANGUAGES = [("ar", _("Arabic")), ("en", _("English"))]

TIME_ZONE = env("DJANGO_TIME_ZONE", default="UTC")

USE_I18N = True

# Project-wide translations: `just manage makemessages -l ar` writes locale/ar/…
LOCALE_PATHS = [BASE_DIR / "locale"]

USE_TZ = True


# Static files (CSS, JavaScript, Images)
# https://docs.djangoproject.com/en/stable/howto/static-files/

STATIC_URL = "static/"
STATIC_ROOT = BASE_DIR / "staticfiles"  # collectstatic output (prod)
STATICFILES_DIRS = [APPS_DIR / "static"]  # project-wide static files

MEDIA_URL = "media/"
MEDIA_ROOT = APPS_DIR / "media"  # user uploads

# Set before the first migrate: Django can't switch user models once auth tables exist.
AUTH_USER_MODEL = "users.User"


# Email
# https://docs.djangoproject.com/en/stable/topics/email/#topic-email-configuration

# Typed so local/test/production can override it with OPTIONS dicts.
MAILERS: dict[str, dict[str, Any]] = {
    "default": {
        "BACKEND": "django.core.mail.backends.console.EmailBackend",
    },
}

# Admin under a hard-to-guess path in production.
# Django's own admin, a developer tool; /admin is the owner's app.
ADMIN_URL = env("DJANGO_ADMIN_URL", default="django-admin/")
