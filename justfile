# Every `docker compose` call below uses the local stack.
export COMPOSE_FILE := "docker-compose.local.yml"

project := "maryema"

# List the recipes.
default:
    @just --list --unsorted

# ---------------------------------------------------------------- stack

# Build the images (after changing a Dockerfile, pyproject.toml or uv.lock).
build *args:
    docker compose build {{ args }}

# Start everything in the background: Django :8000, Mailpit :8025.
up:
    docker compose up -d --remove-orphans

# Stop everything (data is kept).
down:
    docker compose down

# Stop everything AND delete the database volume.
prune:
    docker compose down -v

# Follow the logs (all services, or one: `just logs django`).
logs *args:
    docker compose logs -f {{ args }}

# Show the containers and their health.
ps:
    docker compose ps

# ---------------------------------------------------------------- django

# Any manage.py command: `just manage makemigrations`.
manage +args:
    docker compose run --rm django python manage.py {{ args }}

# Django shell (with auto-imports).
shell:
    docker compose run --rm django python manage.py shell

# Any command in a fresh django container: `just run bash`.
run +args:
    docker compose run --rm django {{ args }}

# Create an app inside the project package: `just newapp blog`.
newapp name:
    docker compose run --rm django sh -c \
        "mkdir -p {{ project }}/{{ name }} && django-admin startapp {{ name }} {{ project }}/{{ name }}"
    # startapp writes name = 'blog'; the full dotted path is needed (either quote style)
    sed -i.bak "s/name = .{{ name }}./name = \"{{ project }}.{{ name }}\"/" {{ project }}/{{ name }}/apps.py
    rm {{ project }}/{{ name }}/apps.py.bak
    @echo "Now add \"{{ project }}.{{ name }}\" to INSTALLED_APPS in config/settings/base.py"

# ---------------------------------------------------------------- quality

# Tests against Postgres: `just test -k user -x`.
test *args:
    docker compose run --rm django pytest {{ args }}

# Tests with the coverage report (fails under the floor in pyproject.toml).
coverage:
    docker compose run --rm django sh -c "coverage run -m pytest && coverage report"

# Every pre-commit hook on every file (ruff, mypy, …), on the host.
lint:
    uv run pre-commit run --all-files

# ---------------------------------------------------------------- database

# psql inside the postgres container.
psql:
    docker compose exec postgres sh -c 'psql -U "$POSTGRES_USER" "$POSTGRES_DB"'

# Back up the database to the backups volume.
backup:
    docker compose exec postgres backup

# List the backups.
backups:
    docker compose exec postgres backups

# Restore a backup: `just restore backup_2026_01_01T09_00_00.sql.gz`.
restore file:
    docker compose exec postgres restore {{ file }}
