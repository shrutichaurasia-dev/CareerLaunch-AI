import uuid
from datetime import datetime
from sqlalchemy import (
    Column, String, Boolean, DateTime, Text, Integer, ForeignKey, JSON
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from ..database import Base
from ..config import get_settings
from .compat import CompatUUID, make_uuid_column_type

_use_native = not get_settings().sqlite_mode
_UUID = make_uuid_column_type(_use_native)


class ChatSession(Base):
    __tablename__ = "chat_sessions"

    id          = Column(_UUID, primary_key=True, default=uuid.uuid4, index=True)
    user_id     = Column(CompatUUID(), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    title       = Column(String(255), nullable=True, default="New Conversation")
    created_at  = Column(DateTime(timezone=True), server_default=func.now())
    updated_at  = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    messages    = relationship("ChatMessage", back_populates="session", cascade="all, delete-orphan", order_by="ChatMessage.created_at")


class ChatMessage(Base):
    __tablename__ = "chat_messages"

    id          = Column(_UUID, primary_key=True, default=uuid.uuid4)
    session_id  = Column(CompatUUID(), ForeignKey("chat_sessions.id", ondelete="CASCADE"), nullable=False, index=True)
    role        = Column(String(16), nullable=False)  # user | assistant
    content     = Column(Text, nullable=False)
    created_at  = Column(DateTime(timezone=True), server_default=func.now())

    session     = relationship("ChatSession", back_populates="messages")


class ResumeAnalysis(Base):
    __tablename__ = "resume_analyses"

    id                  = Column(_UUID, primary_key=True, default=uuid.uuid4)
    user_id             = Column(CompatUUID(), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    filename            = Column(String(255), nullable=True)
    ats_score           = Column(Integer, nullable=True)
    extracted_skills    = Column(JSON, default=[], nullable=True)
    missing_skills      = Column(JSON, default=[], nullable=True)
    suggestions         = Column(JSON, default=[], nullable=True)
    raw_text_preview    = Column(Text, nullable=True)
    full_analysis       = Column(JSON, nullable=True)
    created_at          = Column(DateTime(timezone=True), server_default=func.now())
