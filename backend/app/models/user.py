import uuid
import enum
from datetime import datetime
from sqlalchemy import (
    Column, String, Boolean, DateTime, Text, Integer,
    Enum as SAEnum, ForeignKey, JSON
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from ..database import Base
from ..config import get_settings
from .compat import CompatUUID, CompatARRAY, make_uuid_column_type, make_array_column_type

_use_native = not get_settings().sqlite_mode
_UUID  = make_uuid_column_type(_use_native)
_ARRAY = lambda: make_array_column_type(String, _use_native)  # noqa: E731


class ExperienceLevel(str, enum.Enum):
    FRESHER = "fresher"
    JUNIOR  = "junior"
    MID     = "mid"
    SENIOR  = "senior"
    LEAD    = "lead"


class AuthProvider(str, enum.Enum):
    EMAIL  = "email"
    GOOGLE = "google"


class User(Base):
    __tablename__ = "users"

    id           = Column(_UUID, primary_key=True, default=uuid.uuid4, index=True)
    is_superuser = Column(Boolean, default=False, nullable=False)
    firebase_uid = Column(String(128), unique=True, nullable=True, index=True)
    email = Column(String(255), unique=True, nullable=False, index=True)
    hashed_password = Column(String(255), nullable=True)
    auth_provider = Column(SAEnum(AuthProvider), default=AuthProvider.EMAIL, nullable=False)

    # Status
    is_active = Column(Boolean, default=True, nullable=False)
    is_verified = Column(Boolean, default=False, nullable=False)
    is_profile_complete = Column(Boolean, default=False, nullable=False)

    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)
    last_login = Column(DateTime(timezone=True), nullable=True)

    # Relationship
    profile = relationship("UserProfile", back_populates="user", uselist=False, cascade="all, delete-orphan")


class UserProfile(Base):
    __tablename__ = "user_profiles"

    id = Column(_UUID, primary_key=True, default=uuid.uuid4, index=True)
    user_id = Column(CompatUUID(), ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)

    # Basic Info
    full_name = Column(String(255), nullable=True)
    phone = Column(String(20), nullable=True)
    avatar_url = Column(Text, nullable=True)
    bio = Column(Text, nullable=True)

    # Education
    degree = Column(String(255), nullable=True)
    college = Column(String(500), nullable=True)
    graduation_year = Column(Integer, nullable=True)

    # Professional
    experience_level = Column(SAEnum(ExperienceLevel), default=ExperienceLevel.FRESHER, nullable=True)
    years_of_experience = Column(Integer, default=0, nullable=True)
    current_role = Column(String(255), nullable=True)
    current_company = Column(String(255), nullable=True)

    # Skills & Preferences
    skills = Column(_ARRAY(), default=[], nullable=True)
    preferred_roles = Column(_ARRAY(), default=[], nullable=True)
    preferred_locations = Column(_ARRAY(), default=[], nullable=True)
    preferred_job_types = Column(_ARRAY(), default=[], nullable=True)
    expected_salary_min = Column(Integer, nullable=True)
    expected_salary_max = Column(Integer, nullable=True)

    # Links
    linkedin_url = Column(String(500), nullable=True)
    github_url = Column(String(500), nullable=True)
    portfolio_url = Column(String(500), nullable=True)
    resume_url = Column(Text, nullable=True)
    resume_filename = Column(String(255), nullable=True)

    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)

    # Relationship
    user = relationship("User", back_populates="profile")
