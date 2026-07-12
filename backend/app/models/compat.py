"""
Database-agnostic column type helpers.

PostgreSQL:  native UUID + ARRAY types (best performance, proper indexing)
SQLite/other: UUID → String(36), ARRAY → JSON  (fully functional for dev/test)
"""
import uuid as _uuid
from sqlalchemy import String, JSON
from sqlalchemy.types import TypeDecorator, CHAR


# ─── UUID ─────────────────────────────────────────────────────────────────────

class CompatUUID(TypeDecorator):
    """Stores UUIDs as CHAR(36) strings.  Works on any database."""
    impl = CHAR(36)
    cache_ok = True

    def process_bind_param(self, value, dialect):
        if value is None:
            return None
        if isinstance(value, _uuid.UUID):
            return str(value)
        try:
            return str(_uuid.UUID(str(value)))
        except (ValueError, AttributeError):
            return str(value)

    def process_result_value(self, value, dialect):
        if value is None:
            return None
        if isinstance(value, _uuid.UUID):
            return value
        try:
            return _uuid.UUID(str(value))
        except (ValueError, AttributeError):
            return value


# ─── ARRAY ────────────────────────────────────────────────────────────────────

class CompatARRAY(TypeDecorator):
    """Stores Python lists as JSON arrays.  Works on any database."""
    impl = JSON
    cache_ok = True

    def process_bind_param(self, value, dialect):
        if value is None:
            return []
        return list(value)

    def process_result_value(self, value, dialect):
        if value is None:
            return []
        return list(value)


# ─── Factory functions ────────────────────────────────────────────────────────

def make_uuid_column_type(use_native: bool):
    """Return native UUID (PostgreSQL) or CompatUUID (everything else)."""
    if use_native:
        try:
            from sqlalchemy.dialects.postgresql import UUID as PG_UUID
            return PG_UUID(as_uuid=True)
        except ImportError:
            pass
    return CompatUUID()


def make_array_column_type(item_type, use_native: bool):
    """Return native ARRAY (PostgreSQL) or CompatARRAY (everything else)."""
    if use_native:
        try:
            from sqlalchemy.dialects.postgresql import ARRAY as PG_ARRAY
            return PG_ARRAY(item_type)
        except ImportError:
            pass
    return CompatARRAY()
