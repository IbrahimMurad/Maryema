"""Owner sign-in for the admin app: Django's session cookie, CSRF-protected.

The app first asks GET /session, which also sets the `csrftoken` cookie; every
POST then sends that token back in the X-CSRFToken header.
"""

from django.contrib import auth
from django.http import HttpRequest
from django.views.decorators.csrf import csrf_protect
from django.views.decorators.csrf import ensure_csrf_cookie
from ninja import Field
from ninja import Router
from ninja import Schema
from ninja import Status
from ninja.decorators import decorate_view
from ninja.throttling import AnonRateThrottle

from maryema.users.models import User

router = Router(tags=["admin auth"])


class UserOut(Schema):
    email: str
    name: str

    @staticmethod
    def resolve_name(obj: User) -> str:
        return obj.get_full_name()


class SessionOut(Schema):
    user: UserOut | None  # null: signed out


class LoginIn(Schema):
    email: str = Field(max_length=254)
    password: str = Field(max_length=128)
    remember: bool = True  # false: signed out when the browser closes


class ErrorOut(Schema):
    detail: str


def staff_user(request: HttpRequest) -> User | None:
    user = request.user
    return user if isinstance(user, User) and user.is_active and user.is_staff else None


@router.get("/session", response=SessionOut, summary="Who is signed in")
@decorate_view(ensure_csrf_cookie)
def session(request: HttpRequest) -> dict:
    return {"user": staff_user(request)}


@router.post(
    "/login",
    response={200: SessionOut, 401: ErrorOut},
    throttle=[AnonRateThrottle("10/m")],  # slows down password guessing
    summary="Sign in",
)
@decorate_view(csrf_protect)
def login(request: HttpRequest, payload: LoginIn) -> object:
    """Staff only: any other account gets the same answer as a wrong password."""
    user = auth.authenticate(request, username=payload.email, password=payload.password)
    if not isinstance(user, User) or not user.is_staff:
        return Status(401, {"detail": "Wrong email or password."})
    auth.login(request, user)
    if not payload.remember:
        request.session.set_expiry(0)
    return {"user": user}


@router.post("/logout", response={204: None}, summary="Sign out")
@decorate_view(csrf_protect)
def logout(request: HttpRequest) -> Status:
    auth.logout(request)
    return Status(204, None)
