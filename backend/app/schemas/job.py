from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel


class InteractionRequest(BaseModel):
    interaction: str  # like | dislike | share | view


class ApplicationRequest(BaseModel):
    notes: Optional[str] = None


class ApplicationUpdateRequest(BaseModel):
    status: Optional[str] = None
    notes: Optional[str] = None
    interview_date: Optional[datetime] = None
    offer_date: Optional[datetime] = None


class JobSearchResponse(BaseModel):
    jobs: List[dict]
    total: int
    page: int
    per_page: int
    pages: int


class JobDetailResponse(BaseModel):
    id: str
    title: str
    company_name: str
    location: Optional[str]
    is_remote: bool
    description: Optional[str]
    apply_url: str


class ApplicationResponse(BaseModel):
    id: str
    status: str
    applied_at: Optional[datetime]
    job: Optional[dict]


class DashboardStatsResponse(BaseModel):
    stats: dict
    activity: List[dict]
    trending_companies: List[dict]
