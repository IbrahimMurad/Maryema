# Production image: two stages. The first has uv and build tools, the second
# only Python, the venv and the code. Nothing from the build stage leaks in
# except what is copied explicitly.

# ------------------------------------------------------------------ build
FROM ghcr.io/astral-sh/uv:python3.14-trixie-slim AS build

ENV UV_COMPILE_BYTECODE=1 \
    UV_LINK_MODE=copy \
    UV_PYTHON_DOWNLOADS=0

WORKDIR /app

RUN apt-get update \
    && apt-get install --no-install-recommends -y gettext \
    && apt-get clean

# 1) Dependencies only (cached until pyproject.toml/uv.lock change). No dev deps.
RUN --mount=type=cache,target=/root/.cache/uv \
    --mount=type=bind,source=pyproject.toml,target=pyproject.toml \
    --mount=type=bind,source=uv.lock,target=uv.lock \
    uv sync --locked --no-dev --no-install-project

# 2) The code.
COPY . /app

# 3) Static files and translations are built INTO the image. The settings
#    need these variables to load; nothing here connects to a database or
#    sends email, so throwaway values are enough (.dockerignore keeps the
#    real .envs/ out of the build).
RUN DJANGO_SETTINGS_MODULE=config.settings.production \
    DJANGO_SECRET_KEY=build-only \
    DJANGO_ALLOWED_HOSTS=build \
    DJANGO_EMAIL_HOST=build \
    POSTGRES_HOST=build POSTGRES_DB=build POSTGRES_USER=build POSTGRES_PASSWORD=build \
    sh -c "/app/.venv/bin/python manage.py collectstatic --noinput \
        && /app/.venv/bin/python manage.py compilemessages --ignore=.venv"

# ------------------------------------------------------------------ run
# Same Debian + Python as the build stage's base (the uv image is built on it),
# so the copied venv's interpreter path still exists.
FROM python:3.14-slim-trixie AS run

ENV PYTHONUNBUFFERED=1 \
    PATH="/app/.venv/bin:$PATH" \
    DJANGO_SETTINGS_MODULE=config.settings.production

WORKDIR /app

RUN groupadd --system django \
    && useradd --system --gid django --home /app django

COPY --from=build --chown=django:django /app /app
COPY --chmod=755 ./compose/production/django/start /start

# The media volume is seeded from this folder the first time it's used, so it
# must already belong to the user that writes uploads.
RUN mkdir -p /app/maryema/media \
    && chown django:django /app/maryema/media

USER django

EXPOSE 5000
CMD ["/start"]
