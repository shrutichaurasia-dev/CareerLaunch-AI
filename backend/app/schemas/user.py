import uuid
from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, EmailStr, HttpUrl, validator, Field
from ..models.user import ExperienceLevel, AuthProvider


# ─── Auth ────────────────────────────────────────────────────────────────────

class SignupRequest(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=8, max_length=128)
    full_name: str = Field(..., min_length=2, max_length=255)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class FirebaseAuthRequest(BaseModel):
    id_token: str


class ForgotPasswordRequest(BaseModel):
    email: EmailStr


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    user_id: str
    is_profile_complete: bool


class RefreshTokenRequest(BaseModel):
    refresh_token: str


# ─── Profile ─────────────────────────────────────────────────────────────────

class ProfileUpdateRequest(BaseModel):
    full_name: Optional[str] = Field(None, min_length=2, max_length=255)
    phone: Optional[str] = Field(None, max_length=20)
    bio: Optional[str] = Field(None, max_length=1000)
    degree: Optional[str] = Field(None, max_length=255)
    college: Optional[str] = Field(None, max_length=500)
    graduation_year: Optional[int] = Field(None, ge=1980, le=2035)
    experience_level: Optional[ExperienceLevel] = None
    years_of_experience: Optional[int] = Field(None, ge=0, le=50)
    current_role: Optional[str] = Field(None, max_length=255)
    current_company: Optional[str] = Field(None, max_length=255)
    skills: Optional[List[str]] = None
    preferred_roles: Optional[List[str]] = None
    preferred_locations: Optional[List[str]] = None
    preferred_job_types: Optional[List[str]] = None
    expected_salary_min: Optional[int] = Field(None, ge=0)
    expected_salary_max: Optional[int] = Field(None, ge=0)
    linkedin_url: Optional[str] = None
    github_url: Optional[str] = None
    portfolio_url: Optional[str] = None


class ProfileResponse(BaseModel):
    id: str
    user_id: str
    full_name: Optional[str]
    phone: Optional[str]
    avatar_url: Optional[str]
    bio: Optional[str]
    degree: Optional[str]
    college: Optional[str]
    graduation_year: Optional[int]
    experience_level: Optional[ExperienceLevel]
    years_of_experience: Optional[int]
    current_role: Optional[str]
    current_company: Optional[str]
    skills: Optional[List[str]]
    preferred_roles: Optional[List[str]]
    preferred_locations: Optional[List[str]]
    preferred_job_types: Optional[List[str]]
    expected_salary_min: Optional[int]
    expected_salary_max: Optional[int]
    linkedin_url: Optional[str]
    github_url: Optional[str]
    portfolio_url: Optional[str]
    resume_url: Optional[str]
    resume_filename: Optional[str]
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


# ─── User ─────────────────────────────────────────────────────────────────────

class UserResponse(BaseModel):
    id: str
    email: str
    auth_provider: AuthProvider
    is_active: bool
    is_verified: bool
    is_profile_complete: bool
    created_at: datetime
    profile: Optional[ProfileResponse] = None

    class Config:
        from_attributes = True
