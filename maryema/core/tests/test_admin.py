"""Smoke test: every Django admin page opens for a superuser."""

import pytest
from django.contrib import admin
from django.test import Client
from django.urls import reverse

from maryema.catalog.tests.factories import ProductImageFactory
from maryema.catalog.tests.factories import VariantFactory
from maryema.store.models import StoreSettings
from maryema.users.tests.factories import UserFactory

pytestmark = pytest.mark.django_db


@pytest.fixture
def staff_client(client: Client) -> Client:
    client.force_login(UserFactory(is_staff=True, is_superuser=True))
    return client


def test_every_admin_page_opens(staff_client: Client) -> None:
    VariantFactory()
    ProductImageFactory()
    StoreSettings.load()

    for model, model_admin in admin.site._registry.items():
        meta = model._meta
        prefix = f"admin:{meta.app_label}_{meta.model_name}"
        assert staff_client.get(reverse(f"{prefix}_changelist")).status_code == 200
        obj = model._default_manager.first()
        if obj is not None:
            change = reverse(f"{prefix}_change", args=[obj.pk])
            assert staff_client.get(change).status_code == 200, change
        if model_admin.has_add_permission(staff_client.get("/").wsgi_request):
            assert staff_client.get(reverse(f"{prefix}_add")).status_code == 200


def test_store_settings_add_once_never_delete(staff_client: Client) -> None:
    model_admin = admin.site._registry[StoreSettings]
    request = staff_client.get("/").wsgi_request

    assert model_admin.has_add_permission(request)
    StoreSettings.load()
    assert not model_admin.has_add_permission(request)
    assert not model_admin.has_delete_permission(request)
