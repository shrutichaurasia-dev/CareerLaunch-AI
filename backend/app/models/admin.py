"""Admin-related models."""
import uuid
from datetime import datetime
from sqlalchemy import Column, String, Boolean, DateTime, Text, JSON, ForeignKey, Integer
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from ..database import Base
from ..config import get_settings
from .compat import CompatUUID, make_uuid_column_type

_use_native = not get_settings().sqlite_mode
_UUID = make_uuid_column_type(_use_native)


class AdminLog(Base):
    __tablename__ = "admin_logs"
    id         = Column(_UUID, primary_key=True, default=uuid.uuid4)
    admin_id   = Column(CompatUUID(), ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    action     = Column(String(128), nullable=False)
    resource   = Column(String(64), nullable=True)
    resource_id= Column(String(128), nullable=True)
    detail     = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class Notification(Base):
    __tablename__ = "notifications"
    id         = Column(_UUID, primary_key=True, default=uuid.uuid4, index=True)
    user_id    = Column(CompatUUID(), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    type       = Column(String(64), nullable=False)   # job_match | deadline | status_change | recommendation
    title      = Column(String(255), nullable=False)
    body       = Column(Text, nullable=True)
    link       = Column(String(500), nullable=True)
    is_read    = Column(Boolean, default=False, nullable=False)
    meta       = Column(JSON, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), index=True)
