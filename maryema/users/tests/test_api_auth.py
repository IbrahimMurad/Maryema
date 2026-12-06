from typing import Any

import pytest
from django.core.cache import cache
from django.test import Client

from maryema.users.models import User

from .factories import UserFactory

pytestmark = pytest.mark.django_db

API = "/api/v1/admin/auth"
PASSWORD = "password"  # noqa: S105 - the factory's test password


@pytest.fixture(autouse=True)
def _fresh_throttle() -> None:
    cache.clear()  # the login rate limit counts in the cache


@pytest.fixture
def owner() -> User:
    return UserFactory(email="owner@example.com", is_staff=True)


@pytest.fixture
def browser() -> Client:
    """A client that checks CSRF like a real browser session does."""
    client = Client(enforce_csrf_checks=True)
    client.get(f"{API}/session")  # sets the csrftoken cookie
    return client


def post(client: Client, path: str, data: dict | None = None) -> Any:
    token = client.cookies["csrftoken"].value
    return client.post(
        f"{API}/{path}",
        data or {},
        content_type="application/json",
        HTTP_X_CSRFTOKEN=token,
    )


def login(client: Client, password: str = PASSWORD, **extra: object) -> Any:
    return post(
        client, "login", {"email": "Owner@Example.com", "password": password, **extra}
    )


def test_session_is_empty_and_sets_the_csrf_cookie() -> None:
    client = Client()

    response = client.get(f"{API}/session")

    assert response.json() == {"user": None}
    assert "csrftoken" in response.cookies


def test_owner_signs_in_and_out(browser: Client, owner: User) -> None:
    assert login(browser).json() == {
        "user": {"email": "owner@example.com", "name": "Mariam"}
    }
    assert browser.get(f"{API}/session").json()["user"]["email"] == "owner@example.com"

    assert post(browser, "logout").status_code == 204
    assert browser.get(f"{API}/session").json() == {"user": None}


def test_wrong_password_and_shoppers_are_refused(browser: Client, owner: User) -> None:
    UserFactory(email="shopper@example.com")  # not staff

    assert login(browser, password="nope").status_code == 401
    shopper = post(
        browser, "login", {"email": "shopper@example.com", "password": PASSWORD}
    )
    assert shopper.status_code == 401


def test_login_needs_the_csrf_token(owner: User) -> None:
    client = Client(enforce_csrf_checks=True)

    response = client.post(
        f"{API}/login",
        {"email": "owner@example.com", "password": PASSWORD},
        content_type="application/json",
    )

    assert response.status_code == 403


def test_not_remembered_ends_with_the_browser(browser: Client, owner: User) -> None:
    login(browser, remember=False)

    assert browser.session.get_expire_at_browser_close()


def test_login_is_rate_limited(browser: Client, owner: User) -> None:
    codes = [login(browser, password="nope").status_code for _ in range(11)]

    assert codes[-1] == 429
