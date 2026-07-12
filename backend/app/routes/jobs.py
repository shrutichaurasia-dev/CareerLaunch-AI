"""
Job search, filter, interact, save, apply, and dashboard stats routes.
"""
import asyncio
from datetime import datetime
from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import func, and_, or_

from ..database import get_db
from ..models.user import User, UserProfile
from ..models.job import (
    Job, JobInteraction, JobApplication, UserPreference,
    InteractionType, ApplicationStatus,
)
from ..schemas.job import (
    JobSearchResponse, JobDetailResponse, InteractionRequest,
    ApplicationRequest, ApplicationUpdateRequest,
    DashboardStatsResponse, ApplicationResponse,
)
from ..core.security import get_current_user
from ..services.job_search import search_all_sources
from ..services.recommendation import rank_jobs

router = APIRouter(prefix="/jobs", tags=["Jobs"])


# ─── helpers ──────────────────────────────────────────────────────────────────

def _upsert_job(db: Session, job_data: dict) -> Job:
    """Insert or return existing Job by external_id."""
    existing = db.query(Job).filter(Job.external_id == job_data["external_id"]).first()
    if existing:
        return existing
    job = Job(**{k: v for k, v in job_data.items() if hasattr(Job, k)})
    db.add(job)
    db.flush()
    return job


def _get_pref(db: Session, user_id) -> Optional[UserPreference]:
    return db.query(UserPreference).filter(UserPreference.user_id == user_id).first()


def _get_profile_dict(db: Session, user_id) -> dict:
    p = db.query(UserProfile).filter(UserProfile.user_id == user_id).first()
    if not p:
        return {}
    return {
        "skills": p.skills or [],
        "preferred_roles": p.preferred_roles or [],
        "preferred_locations": p.preferred_locations or [],
        "expected_salary_min": p.expected_salary_min,
        "expected_salary_max": p.expected_salary_max,
    }


def _job_to_dict(j: Job) -> dict:
    return {
        "external_id": str(j.external_id) if j.external_id else None,
        "source": j.source,
        "title": j.title,
        "company_name": j.company_name,
        "company_logo": j.company_logo,
        "company_website": j.company_website,
        "location": j.location,
        "country": j.country,
        "is_remote": j.is_remote,
        "description": j.description,
        "salary_min": j.salary_min,
        "salary_max": j.salary_max,
        "salary_currency": j.salary_currency,
        "salary_period": j.salary_period,
        "experience_min": j.experience_min,
        "experience_max": j.experience_max,
        "job_type": j.job_type,
        "apply_url": j.apply_url,
        "career_portal": j.career_portal,
        "skills_required": j.skills_required or [],
        "categories": j.categories or [],
        "posted_at": j.posted_at.isoformat() if j.posted_at else None,
        "id": str(j.id),
        "like_count": j.like_count,
        "apply_count": j.apply_count,
    }


# ─── Search ───────────────────────────────────────────────────────────────────

@router.get("/search")
async def search_jobs(
    q: str = Query(..., min_length=1, description="Search query"),
    location: str = Query("", description="Location filter"),
    remote: bool = Query(False),
    salary_min: Optional[int] = Query(None),
    salary_max: Optional[int] = Query(None),
    experience: Optional[str] = Query(None, description="fresher|junior|mid|senior|lead"),
    job_type: Optional[str] = Query(None),
    company: Optional[str] = Query(None),
    sort: str = Query("relevance", description="relevance|date|salary"),
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=50),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    raw_jobs = await search_all_sources(q, location, page, remote_only=remote)

    # Client-side filters
    if salary_min:
        raw_jobs = [j for j in raw_jobs if j.get("salary_min") and j["salary_min"] >= salary_min]
    if salary_max:
        raw_jobs = [j for j in raw_jobs if j.get("salary_max") and j["salary_max"] <= salary_max]
    if job_type:
        raw_jobs = [j for j in raw_jobs if job_type.lower() in (j.get("job_type") or "").lower()]
    if company:
        raw_jobs = [j for j in raw_jobs if company.lower() in (j.get("company_name") or "").lower()]

    # Experience filter
    exp_map = {"fresher": (0, 1), "junior": (0, 2), "mid": (2, 5), "senior": (5, 10), "lead": (8, 50)}
    if experience and experience in exp_map:
        lo, hi = exp_map[experience]
        raw_jobs = [j for j in raw_jobs if
                    (j.get("experience_min") is None or j["experience_min"] <= hi) and
                    (j.get("experience_max") is None or j["experience_max"] >= lo)]

    # Persist & deduplicate in DB
    db_jobs = []
    for jd in raw_jobs:
        if jd.get("external_id"):
            try:
                j = _upsert_job(db, jd)
                db_jobs.append((_job_to_dict(j), jd))
            except Exception:
                db_jobs.append((jd, jd))
        else:
            db_jobs.append((jd, jd))
    try:
        db.commit()
    except Exception:
        db.rollback()
        db_jobs = [(jd, jd) for jd in raw_jobs]

    # Rank by profile
    profile_dict = _get_profile_dict(db, current_user.id)
    pref = _get_pref(db, current_user.id)
    pref_dict = {
        "liked_roles": pref.liked_roles if pref else [],
        "disliked_roles": pref.disliked_roles if pref else [],
        "liked_companies": pref.liked_companies if pref else [],
        "disliked_companies": pref.disliked_companies if pref else [],
    } if pref else {}

    flat = [j for j, _ in db_jobs]
    if sort == "relevance":
        flat = rank_jobs(flat, profile_dict, pref_dict)
    elif sort == "date":
        flat.sort(key=lambda x: x.get("posted_at") or "", reverse=True)
    elif sort == "salary":
        flat.sort(key=lambda x: x.get("salary_max") or 0, reverse=True)

    # Get user interactions for these jobs
    job_ids = [j.get("id") for j in flat if j.get("id")]
    user_interactions = {}
    if job_ids:
        rows = db.query(JobInteraction).filter(
            JobInteraction.user_id == current_user.id,
            JobInteraction.job_id.in_(job_ids)
        ).all()
        for row in rows:
            user_interactions[str(row.job_id)] = row.interaction.value

    saved_ids = {
        str(r.job_id) for r in db.query(JobApplication).filter(
            JobApplication.user_id == current_user.id,
            JobApplication.status == ApplicationStatus.SAVED,
        ).all()
    }
    applied_ids = {
        str(r.job_id) for r in db.query(JobApplication).filter(
            JobApplication.user_id == current_user.id,
            JobApplication.status != ApplicationStatus.SAVED,
        ).all()
    }

    for j in flat:
        jid = j.get("id", "")
        j["user_interaction"] = user_interactions.get(jid)
        j["is_saved"]  = jid in saved_ids
        j["is_applied"] = jid in applied_ids

    # Paginate
    start = (page - 1) * per_page
    total = len(flat)
    paginated = flat[start: start + per_page]

    return {
        "jobs": paginated,
        "total": total,
        "page": page,
        "per_page": per_page,
        "pages": (total + per_page - 1) // per_page,
    }


# ─── Recommended Jobs ─────────────────────────────────────────────────────────

@router.get("/recommended")
async def get_recommended(
    limit: int = Query(10, ge=1, le=30),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    profile = db.query(UserProfile).filter(UserProfile.user_id == current_user.id).first()
    if not profile or not profile.preferred_roles:
        return {"jobs": [], "message": "Complete your profile to get recommendations"}

    query = " ".join((profile.preferred_roles or [])[:3])
    location = " ".join((profile.preferred_locations or [])[:2])
    raw = await search_all_sources(query, location)

    profile_dict = _get_profile_dict(db, current_user.id)
    pref = _get_pref(db, current_user.id)
    pref_dict = {
        "liked_roles": pref.liked_roles if pref else [],
        "disliked_roles": pref.disliked_roles if pref else [],
        "liked_companies": pref.liked_companies if pref else [],
        "disliked_companies": pref.disliked_companies if pref else [],
    } if pref else {}

    ranked = rank_jobs(raw, profile_dict, pref_dict)
    return {"jobs": ranked[:limit]}


# ─── Interact: Like / Dislike / Share / View ──────────────────────────────────

@router.post("/{job_id}/interact")
def interact_with_job(
    job_id: str,
    payload: InteractionRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    # Remove existing interaction of same type
    existing = db.query(JobInteraction).filter(
        JobInteraction.user_id == current_user.id,
        JobInteraction.job_id  == job_id,
        JobInteraction.interaction.in_([InteractionType.LIKE, InteractionType.DISLIKE]),
    ).first()

    if existing:
        if existing.interaction.value == payload.interaction:
            # Toggle off
            db.delete(existing)
            if payload.interaction == "like":   job.like_count = max(0, job.like_count - 1)
            db.commit()
            return {"action": "removed"}
        else:
            existing.interaction = InteractionType(payload.interaction)
    else:
        db.add(JobInteraction(
            user_id=current_user.id,
            job_id=job_id,
            interaction=InteractionType(payload.interaction),
        ))

    if payload.interaction == "like":
        job.like_count += 1

    # Update preference model
    _update_preferences(db, current_user.id, job, payload.interaction)
    db.commit()
    return {"action": "recorded", "interaction": payload.interaction}


def _update_preferences(db: Session, user_id, job: Job, interaction: str):
    pref = db.query(UserPreference).filter(UserPreference.user_id == user_id).first()
    if not pref:
        pref = UserPreference(user_id=user_id)
        db.add(pref)
        db.flush()

    positive = interaction == "like"
    co_name = (job.company_name or "").lower()
    title   = (job.title or "").lower()

    if positive:
        pref.liked_companies = list({*(pref.liked_companies or []), co_name})[:20]
        pref.liked_roles     = list({*(pref.liked_roles or []), title})[:20]
        pref.liked_skills    = list({*(pref.liked_skills or []), *(job.skills_required or [])})[:50]
    else:
        pref.disliked_companies = list({*(pref.disliked_companies or []), co_name})[:20]
        pref.disliked_roles     = list({*(pref.disliked_roles or []), title})[:20]


# ─── Save / Apply ─────────────────────────────────────────────────────────────

@router.post("/{job_id}/save")
def save_job(
    job_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    existing = db.query(JobApplication).filter(
        JobApplication.user_id == current_user.id,
        JobApplication.job_id  == job_id,
    ).first()
    if existing:
        if existing.status == ApplicationStatus.SAVED:
            db.delete(existing)
            db.commit()
            return {"action": "unsaved"}
        existing.status = ApplicationStatus.SAVED
        db.commit()
        return {"action": "saved"}

    db.add(JobApplication(user_id=current_user.id, job_id=job_id, status=ApplicationStatus.SAVED))
    db.commit()
    return {"action": "saved"}


@router.post("/{job_id}/apply")
def mark_applied(
    job_id: str,
    payload: ApplicationRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    existing = db.query(JobApplication).filter(
        JobApplication.user_id == current_user.id,
        JobApplication.job_id  == job_id,
    ).first()
    if existing:
        existing.status     = ApplicationStatus.APPLIED
        existing.applied_at = datetime.utcnow()
        existing.notes      = payload.notes or existing.notes
    else:
        db.add(JobApplication(
            user_id=current_user.id, job_id=job_id,
            status=ApplicationStatus.APPLIED,
            applied_at=datetime.utcnow(),
            notes=payload.notes,
        ))
    job.apply_count += 1
    db.commit()
    return {"action": "applied"}


# ─── Saved Jobs ───────────────────────────────────────────────────────────────

@router.get("/saved")
def get_saved_jobs(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    rows = db.query(JobApplication).filter(
        JobApplication.user_id == current_user.id,
        JobApplication.status  == ApplicationStatus.SAVED,
    ).all()
    jobs = []
    for row in rows:
        if row.job:
            d = _job_to_dict(row.job)
            d["saved_at"] = row.created_at.isoformat()
            jobs.append(d)
    return {"jobs": jobs, "total": len(jobs)}


# ─── Applications ─────────────────────────────────────────────────────────────

@router.get("/applications")
def get_applications(
    status_filter: Optional[str] = Query(None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    q = db.query(JobApplication).filter(JobApplication.user_id == current_user.id)
    if status_filter:
        try:
            q = q.filter(JobApplication.status == ApplicationStatus(status_filter))
        except ValueError:
            pass
    rows = q.order_by(JobApplication.created_at.desc()).all()
    result = []
    for row in rows:
        app = {
            "id": str(row.id),
            "status": row.status.value,
            "applied_at": row.applied_at.isoformat() if row.applied_at else None,
            "interview_date": row.interview_date.isoformat() if row.interview_date else None,
            "offer_date": row.offer_date.isoformat() if row.offer_date else None,
            "notes": row.notes,
            "created_at": row.created_at.isoformat(),
            "job": _job_to_dict(row.job) if row.job else None,
        }
        result.append(app)
    return {"applications": result, "total": len(result)}


@router.put("/applications/{app_id}")
def update_application(
    app_id: str,
    payload: ApplicationUpdateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    app = db.query(JobApplication).filter(
        JobApplication.id == app_id,
        JobApplication.user_id == current_user.id,
    ).first()
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")
    if payload.status:
        app.status = ApplicationStatus(payload.status)
    if payload.notes is not None:
        app.notes = payload.notes
    if payload.interview_date:
        app.interview_date = payload.interview_date
    if payload.offer_date:
        app.offer_date = payload.offer_date
    db.commit()
    return {"action": "updated", "status": app.status.value}


# ─── Dashboard Stats ──────────────────────────────────────────────────────────

@router.get("/dashboard/stats")
def get_dashboard_stats(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    uid = current_user.id
    apps = db.query(JobApplication).filter(JobApplication.user_id == uid).all()

    stats = {
        "saved":       sum(1 for a in apps if a.status == ApplicationStatus.SAVED),
        "applied":     sum(1 for a in apps if a.status == ApplicationStatus.APPLIED),
        "interviewing":sum(1 for a in apps if a.status == ApplicationStatus.INTERVIEWING),
        "offered":     sum(1 for a in apps if a.status == ApplicationStatus.OFFERED),
        "rejected":    sum(1 for a in apps if a.status == ApplicationStatus.REJECTED),
        "total_jobs_available": db.query(func.count(Job.id)).scalar() or 0,
    }

    # Recent activity (last 10 status changes)
    recent = sorted(apps, key=lambda x: x.updated_at or x.created_at, reverse=True)[:10]
    activity = []
    for r in recent:
        j = r.job
        if j:
            activity.append({
                "job_title":    j.title,
                "company_name": j.company_name,
                "status":       r.status.value,
                "date":         (r.updated_at or r.created_at).isoformat(),
            })

    # Trending companies
    trending = db.query(
        Job.company_name, func.count(JobApplication.id).label("app_count")
    ).join(JobApplication, JobApplication.job_id == Job.id
    ).group_by(Job.company_name
    ).order_by(func.count(JobApplication.id).desc()
    ).limit(8).all()

    return {
        "stats":    stats,
        "activity": activity,
        "trending_companies": [{"name": t[0], "applications": t[1]} for t in trending],
    }


# ─── Company Details ──────────────────────────────────────────────────────────

@router.get("/company/{company_name}")
async def get_company(
    company_name: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    from ..services.gemini import get_company_insights
    insights = await get_company_insights(company_name)

    # Latest jobs from DB for this company
    latest_jobs = db.query(Job).filter(
        Job.company_name.ilike(f"%{company_name}%")
    ).order_by(Job.fetched_at.desc()).limit(10).all()

    return {
        "company_name": company_name,
        "insights": insights,
        "latest_jobs": [_job_to_dict(j) for j in latest_jobs],
    }
