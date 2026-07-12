import uuid
import enum
from datetime import datetime
from sqlalchemy import (
    Column, String, Boolean, DateTime, Text, Integer,
    Enum as SAEnum, ForeignKey, JSON, Float
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from ..database import Base
from ..config import get_settings
from .compat import CompatUUID, make_uuid_column_type, make_array_column_type

_use_native = not get_settings().sqlite_mode
_UUID  = make_uuid_column_type(_use_native)
_ARRAY = lambda: make_array_column_type(String, _use_native)  # noqa: E731


class ApplicationStatus(str, enum.Enum):
    SAVED       = "saved"
    APPLIED     = "applied"
    INTERVIEWING = "interviewing"
    OFFERED     = "offered"
    REJECTED    = "rejected"
    WITHDRAWN   = "withdrawn"


class InteractionType(str, enum.Enum):
    LIKE    = "like"
    DISLIKE = "dislike"
    SHARE   = "share"
    VIEW    = "view"


class Job(Base):
    """Cached/persisted job listing (deduplicated)."""
    __tablename__ = "jobs"

    id              = Column(_UUID, primary_key=True, default=uuid.uuid4, index=True)
    external_id     = Column(String(512), unique=True, nullable=True, index=True)  # source_id:job_id
    source          = Column(String(64), nullable=False, index=True)  # jsearch, adzuna, greenhouse, lever, remotive

    title           = Column(String(512), nullable=False)
    company_name    = Column(String(255), nullable=False, index=True)
    company_logo    = Column(Text, nullable=True)
    company_website = Column(String(500), nullable=True)

    location        = Column(String(512), nullable=True)
    country         = Column(String(100), nullable=True)
    is_remote       = Column(Boolean, default=False, nullable=False)

    description     = Column(Text, nullable=True)
    requirements    = Column(Text, nullable=True)

    salary_min      = Column(Float, nullable=True)
    salary_max      = Column(Float, nullable=True)
    salary_currency = Column(String(10), default="INR", nullable=True)
    salary_period   = Column(String(20), nullable=True)  # yearly, monthly, hourly

    experience_min  = Column(Integer, nullable=True)  # years
    experience_max  = Column(Integer, nullable=True)
    job_type        = Column(String(64), nullable=True)  # full-time, part-time, contract
    employment_type = Column(String(64), nullable=True)

    apply_url       = Column(Text, nullable=False)
    career_portal   = Column(Text, nullable=True)

    skills_required = Column(_ARRAY(), default=[], nullable=True)
    categories      = Column(_ARRAY(), default=[], nullable=True)

    posted_at       = Column(DateTime(timezone=True), nullable=True)
    expires_at      = Column(DateTime(timezone=True), nullable=True)
    fetched_at      = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    view_count      = Column(Integer, default=0, nullable=False)
    like_count      = Column(Integer, default=0, nullable=False)
    apply_count     = Column(Integer, default=0, nullable=False)

    # Relationships
    interactions    = relationship("JobInteraction", back_populates="job", cascade="all, delete-orphan")
    applications    = relationship("JobApplication", back_populates="job", cascade="all, delete-orphan")


class JobInteraction(Base):
    """User likes, dislikes, views, shares per job."""
    __tablename__ = "job_interactions"

    id              = Column(_UUID, primary_key=True, default=uuid.uuid4)
    user_id         = Column(CompatUUID(), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    job_id          = Column(CompatUUID(), ForeignKey("jobs.id",  ondelete="CASCADE"), nullable=False, index=True)
    interaction     = Column(SAEnum(InteractionType), nullable=False)
    created_at      = Column(DateTime(timezone=True), server_default=func.now())

    job             = relationship("Job", back_populates="interactions")


class JobApplication(Base):
    """User job applications with status tracking."""
    __tablename__ = "job_applications"

    id              = Column(_UUID, primary_key=True, default=uuid.uuid4)
    user_id         = Column(CompatUUID(), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    job_id          = Column(CompatUUID(), ForeignKey("jobs.id",  ondelete="CASCADE"), nullable=False, index=True)
    status          = Column(SAEnum(ApplicationStatus), default=ApplicationStatus.APPLIED, nullable=False)
    notes           = Column(Text, nullable=True)
    applied_at      = Column(DateTime(timezone=True), nullable=True)
    interview_date  = Column(DateTime(timezone=True), nullable=True)
    offer_date      = Column(DateTime(timezone=True), nullable=True)
    created_at      = Column(DateTime(timezone=True), server_default=func.now())
    updated_at      = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    job             = relationship("Job", back_populates="applications")


class UserPreference(Base):
    """Aggregated preference signals for recommendation."""
    __tablename__ = "user_preferences"

    id                  = Column(_UUID, primary_key=True, default=uuid.uuid4)
    user_id             = Column(CompatUUID(), ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False, index=True)
    liked_skills        = Column(_ARRAY(), default=[], nullable=True)
    disliked_skills     = Column(_ARRAY(), default=[], nullable=True)
    liked_companies     = Column(_ARRAY(), default=[], nullable=True)
    disliked_companies  = Column(_ARRAY(), default=[], nullable=True)
    liked_roles         = Column(_ARRAY(), default=[], nullable=True)
    disliked_roles      = Column(_ARRAY(), default=[], nullable=True)
    liked_locations     = Column(_ARRAY(), default=[], nullable=True)
    interaction_counts  = Column(JSON, default={}, nullable=True)
    updated_at          = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
