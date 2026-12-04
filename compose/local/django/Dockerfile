# Local development image: dev dependencies included, code bind-mounted at runtime.
FROM ghcr.io/astral-sh/uv:python3.14-trixie-slim

ENV PYTHONUNBUFFERED=1 \
    UV_COMPILE_BYTECODE=1 \
    UV_LINK_MODE=copy \
    UV_PYTHON_DOWNLOADS=0 \
    # The venv lives OUTSIDE /app, so the `.:/app` bind mount can't hide it
    # and the host's own .venv is never touched.
    UV_PROJECT_ENVIRONMENT=/opt/venv \
    PATH="/opt/venv/bin:$PATH"

WORKDIR /app

# System packages: gettext for translations (compilemessages).
RUN apt-get update \
    && apt-get install --no-install-recommends -y gettext \
    && apt-get clean

# Dependencies first: this layer is rebuilt only when pyproject.toml/uv.lock change.
RUN --mount=type=cache,target=/root/.cache/uv \
    --mount=type=bind,source=pyproject.toml,target=pyproject.toml \
    --mount=type=bind,source=uv.lock,target=uv.lock \
    uv sync --locked --no-install-project

# A user with my host UID, so files created in the bind mount
# (migrations, .mo files) belong to me, not root.
ARG UID=1000
ARG GID=1000
RUN groupadd --gid "${GID}" dev \
    && useradd --uid "${UID}" --gid dev --create-home --shell /bin/bash dev

COPY --chmod=755 ./compose/local/django/start /start

USER dev

CMD ["/start"]
