from collections.abc import Iterator

import pytest
from django.utils import translation


@pytest.fixture(autouse=True)
def _arabic_by_default() -> Iterator[None]:
    """LocaleMiddleware leaves a request's language active in the thread;
    start and end every test in Arabic so none leaks into the next."""
    translation.activate("ar")
    yield
    translation.activate("ar")
