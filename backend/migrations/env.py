import sys
from pathlib import Path
from logging.config import fileConfig

from sqlalchemy import engine_from_config, inspect as sa_inspect, pool, text

from alembic import context

BACKEND_DIR = Path(__file__).resolve().parent.parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app.database import DATABASE_URL, base, get_connect_args  # noqa: E402
from app import models as _models  # noqa: F401, E402

config = context.config
if not config.get_main_option("sqlalchemy.url") or config.get_main_option("sqlalchemy.url") == "sqlite:///./inventory.db":
    config.set_main_option("sqlalchemy.url", DATABASE_URL.replace("%", "%%"))

if config.config_file_name is not None:
    fileConfig(config.config_file_name, disable_existing_loggers=False)

target_metadata = base.metadata


ALEMBIC_VERSION_WIDTH = 128


def _ensure_postgresql_alembic_version_width(connection) -> None:
    """Ensure PostgreSQL alembic_version.version_num accommodates revision IDs > 32 chars."""
    if connection.dialect.name != "postgresql":
        return

    insp = sa_inspect(connection)
    if not insp.has_table("alembic_version"):
        connection.execute(
            text(
                f"CREATE TABLE IF NOT EXISTS alembic_version ("
                f"version_num VARCHAR({ALEMBIC_VERSION_WIDTH}) NOT NULL, "
                f"CONSTRAINT alembic_version_pkc PRIMARY KEY (version_num)"
                f")"
            )
        )
        return

    cols = insp.get_columns("alembic_version")
    ver_col = next((c for c in cols if c.get("name") == "version_num"), None)
    cur_len = getattr(ver_col.get("type"), "length", None) if ver_col else None
    if cur_len is not None and cur_len < ALEMBIC_VERSION_WIDTH:
        connection.execute(
            text(
                f"ALTER TABLE alembic_version "
                f"ALTER COLUMN version_num TYPE VARCHAR({ALEMBIC_VERSION_WIDTH})"
            )
        )


def run_migrations_offline() -> None:
    """Run migrations in 'offline' mode."""
    url = config.get_main_option("sqlalchemy.url") or DATABASE_URL
    is_sqlite = url.startswith("sqlite")
    context.configure(
        url=url,
        target_metadata=target_metadata,
        literal_binds=True,
        render_as_batch=is_sqlite,
        dialect_opts={"paramstyle": "named"},
    )

    with context.begin_transaction():
        context.run_migrations()


def run_migrations_online() -> None:
    """Run migrations in 'online' mode, supporting injected connections or URL config."""
    provided_connection = config.attributes.get("connection")
    if provided_connection is not None:
        context.configure(
            connection=provided_connection,
            target_metadata=target_metadata,
            render_as_batch=(provided_connection.dialect.name == "sqlite"),
            compare_type=True,
        )
        with context.begin_transaction():
            _ensure_postgresql_alembic_version_width(provided_connection)
            context.run_migrations()
        return

    url = config.get_main_option("sqlalchemy.url") or DATABASE_URL
    connectable = engine_from_config(
        config.get_section(config.config_ini_section, {}),
        prefix="sqlalchemy.",
        poolclass=pool.NullPool,
        connect_args=get_connect_args(url),
    )

    with connectable.connect() as connection:
        context.configure(
            connection=connection,
            target_metadata=target_metadata,
            render_as_batch=(connection.dialect.name == "sqlite"),
            compare_type=True,
        )
        with context.begin_transaction():
            _ensure_postgresql_alembic_version_width(connection)
            context.run_migrations()


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
