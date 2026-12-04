import pytest
from django.contrib.auth import authenticate
from django.db import IntegrityError

from maryema.users.models import User

from .factories import UserFactory

pytestmark = pytest.mark.django_db


def test_custom_user_is_active(django_user_model: type[User]) -> None:
    assert django_user_model is User
    assert User.USERNAME_FIELD == "email"
    assert not hasattr(User(), "username") or User().username is None


def test_create_user_lowercases_email() -> None:
    user = User.objects.create_user("  Owner@Maryema.COM ", "s3cret-pass")

    assert user.email == "owner@maryema.com"
    assert str(user) == "owner@maryema.com"
    assert not user.is_staff
    assert user.check_password("s3cret-pass")


def test_email_is_required() -> None:
    with pytest.raises(ValueError, match="email"):
        User.objects.create_user("", "x")


def test_email_unique_whatever_the_case() -> None:
    UserFactory(email="owner@maryema.com")

    with pytest.raises(IntegrityError):
        UserFactory(email="OWNER@maryema.com")


def test_create_superuser() -> None:
    admin = User.objects.create_superuser("boss@maryema.com", "x")

    assert admin.is_staff
    assert admin.is_superuser


def test_superuser_flags_cannot_be_turned_off() -> None:
    with pytest.raises(ValueError, match="superuser"):
        User.objects.create_superuser("boss@maryema.com", "x", is_staff=False)


def test_login_by_email_ignores_case() -> None:
    user = UserFactory(email="owner@maryema.com")

    assert authenticate(username="Owner@Maryema.com", password="password") == user
    assert authenticate(username="owner@maryema.com", password="wrong") is None
