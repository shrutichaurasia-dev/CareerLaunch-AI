from typing import Optional, List
from pydantic import BaseModel, Field


class AdminJobCreate(BaseModel):
    title: str = Field(..., min_length=2, max_length=512)
    company_name: str = Field(..., min_length=1, max_length=255)
    company_logo: Optional[str] = None
    company_website: Optional[str] = None
    location: Optional[str] = None
    is_remote: bool = False
    description: Optional[str] = None
    salary_min: Optional[float] = None
    salary_max: Optional[float] = None
    salary_currency: str = "INR"
    salary_period: Optional[str] = None
    experience_min: Optional[int] = None
    experience_max: Optional[int] = None
    job_type: Optional[str] = None
    apply_url: str = Field(..., min_length=5)
    career_portal: Optional[str] = None
    skills_required: Optional[List[str]] = []
    categories: Optional[List[str]] = []


class AdminJobUpdate(BaseModel):
    title: Optional[str] = None
    company_name: Optional[str] = None
    location: Optional[str] = None
    is_remote: Optional[bool] = None
    description: Optional[str] = None
    salary_min: Optional[float] = None
    salary_max: Optional[float] = None
    job_type: Optional[str] = None
    apply_url: Optional[str] = None
    skills_required: Optional[List[str]] = None


class NotificationCreate(BaseModel):
    user_id: str
    type: str
    title: str
    body: Optional[str] = None
    link: Optional[str] = None


class BulkNotifyRequest(BaseModel):
    type: str
    title: str
    body: Optional[str] = None
    link: Optional[str] = None
    user_ids: Optional[List[str]] = None  # None = all users
