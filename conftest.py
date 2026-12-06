from collections.abc import Iterator

import pytest
from django.test import Client
from django.utils import translation


@pytest.fixture(autouse=True)
def _arabic_by_default() -> Iterator[None]:
    """LocaleMiddleware leaves a request's language active in the thread;
    start and end every test in Arabic so none leaks into the next."""
    translation.activate("ar")
    yield
    translation.activate("ar")


@pytest.fixture
def staff_client(db: None, client: Client) -> Client:
    """A test client signed in as the shop's owner, for the admin's endpoints."""
    from maryema.users.tests.factories import UserFactory

    client.force_login(UserFactory(is_staff=True))
    return client
