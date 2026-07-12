"""
SQLAlchemy database setup.

Supports both PostgreSQL (production) and SQLite (local dev / CI).
SQLite requires connect_args={"check_same_thread": False}.
PostgreSQL gets a connection pool.
"""
import logging
from sqlalchemy import create_engine, event
from sqlalchemy.orm import declarative_base, sessionmaker

from .config import get_settings

log = logging.getLogger(__name__)
settings = get_settings()

# ─── Engine ───────────────────────────────────────────────────────────────────

if settings.sqlite_mode:
    log.info("Database: SQLite (development mode) → %s", settings.DATABASE_URL)
    engine = create_engine(
        settings.DATABASE_URL,
        connect_args={"check_same_thread": False},
        echo=settings.DEBUG,
    )
    # Enable WAL mode and foreign keys for SQLite
    @event.listens_for(engine, "connect")
    def _set_sqlite_pragmas(dbapi_conn, _rec):
        cur = dbapi_conn.cursor()
        cur.execute("PRAGMA journal_mode=WAL")
        cur.execute("PRAGMA foreign_keys=ON")
        cur.close()
else:
    log.info("Database: PostgreSQL")
    engine = create_engine(
        settings.DATABASE_URL,
        pool_pre_ping=True,
        pool_size=10,
        max_overflow=20,
        echo=settings.DEBUG,
    )

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()


# ─── Dependency ───────────────────────────────────────────────────────────────

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# ─── Schema creation ──────────────────────────────────────────────────────────

def create_tables():
    from .models import user, job, ai, admin  # noqa: F401
    Base.metadata.create_all(bind=engine)
