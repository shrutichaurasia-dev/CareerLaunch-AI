"""
Admin panel routes — protected by is_superuser flag on User.
"""
from datetime import datetime, timedelta
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import func, desc

from ..database import get_db
from ..models.user import User, UserProfile
from ..models.job import Job, JobApplication, ApplicationStatus
from ..models.admin import AdminLog, Notification
from ..core.security import get_current_user
from ..schemas.admin import (
    AdminJobCreate, AdminJobUpdate,
    NotificationCreate, BulkNotifyRequest,
)
from ..services.job_search import deduplicate

router = APIRouter(prefix="/admin", tags=["Admin"])


# ─── Guard ────────────────────────────────────────────────────────────────────

def require_admin(current_user: User = Depends(get_current_user)) -> User:
    if not getattr(current_user, "is_superuser", False):
        raise HTTPException(status_code=403, detail="Admin access required")
    return current_user


def log_action(db: Session, admin_id, action: str, resource: str = None, resource_id: str = None, detail: str = None):
    db.add(AdminLog(admin_id=admin_id, action=action, resource=resource, resource_id=str(resource_id) if resource_id else None, detail=detail))


# ─── Dashboard Analytics ──────────────────────────────────────────────────────

@router.get("/analytics")
def get_analytics(
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    total_users = db.query(func.count(User.id)).scalar()
    verified    = db.query(func.count(User.id)).filter(User.is_verified == True).scalar()
    total_jobs  = db.query(func.count(Job.id)).scalar()
    total_apps  = db.query(func.count(JobApplication.id)).scalar()
    active_users= db.query(func.count(User.id)).filter(User.is_active == True).scalar()

    # Applications by status
    status_counts = db.query(
        JobApplication.status, func.count(JobApplication.id)
    ).group_by(JobApplication.status).all()

    # Top hiring companies
    top_companies = db.query(
        Job.company_name, func.count(Job.id).label("job_count")
    ).group_by(Job.company_name).order_by(func.count(Job.id).desc()).limit(10).all()

    # Most popular roles
    popular_roles = db.query(
        Job.title, func.count(JobApplication.id).label("app_count")
    ).join(JobApplication, JobApplication.job_id == Job.id
    ).group_by(Job.title).order_by(func.count(JobApplication.id).desc()).limit(10).all()

    # Users joined per day (last 30 days)
    since = datetime.utcnow() - timedelta(days=30)
    daily_users = db.query(
        func.date_trunc("day", User.created_at).label("day"),
        func.count(User.id).label("count"),
    ).filter(User.created_at >= since).group_by("day").order_by("day").all()

    # Apps per day last 30 days
    daily_apps = db.query(
        func.date_trunc("day", JobApplication.created_at).label("day"),
        func.count(JobApplication.id).label("count"),
    ).filter(JobApplication.created_at >= since).group_by("day").order_by("day").all()

    # Role distribution from user profiles
    from sqlalchemy import cast, String
    from sqlalchemy.dialects.postgresql import ARRAY as PG_ARRAY

    return {
        "overview": {
            "total_users":  total_users,
            "verified_users": verified,
            "active_users": active_users,
            "total_jobs":   total_jobs,
            "total_applications": total_apps,
        },
        "applications_by_status": [{"status": s.value, "count": c} for s, c in status_counts],
        "top_companies": [{"name": c, "jobs": j} for c, j in top_companies],
        "popular_roles":  [{"title": t, "applications": a} for t, a in popular_roles],
        "daily_users":    [{"date": d.strftime("%Y-%m-%d"), "count": c} for d, c in daily_users],
        "daily_apps":     [{"date": d.strftime("%Y-%m-%d"), "count": c} for d, c in daily_apps],
    }


# ─── User Management ──────────────────────────────────────────────────────────

@router.get("/users")
def list_users(
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
    search: str = Query(""),
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    q = db.query(User)
    if search:
        q = q.filter(User.email.ilike(f"%{search}%"))
    total = q.count()
    users = q.order_by(User.created_at.desc()).offset((page - 1) * per_page).limit(per_page).all()
    return {
        "users": [
            {
                "id": str(u.id),
                "email": u.email,
                "is_active": u.is_active,
                "is_verified": u.is_verified,
                "is_superuser": getattr(u, "is_superuser", False),
                "is_profile_complete": u.is_profile_complete,
                "auth_provider": u.auth_provider.value,
                "created_at": u.created_at.isoformat(),
                "last_login": u.last_login.isoformat() if u.last_login else None,
            }
            for u in users
        ],
        "total": total,
        "page": page,
        "pages": (total + per_page - 1) // per_page,
    }


@router.patch("/users/{user_id}")
def update_user(
    user_id: str,
    payload: dict,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    allowed = {"is_active", "is_verified", "is_superuser"}
    for k, v in payload.items():
        if k in allowed:
            setattr(user, k, v)
    db.commit()
    log_action(db, admin.id, "UPDATE_USER", "user", user_id, str(payload))
    db.commit()
    return {"action": "updated"}


@router.delete("/users/{user_id}", status_code=204)
def delete_user(
    user_id: str,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    log_action(db, admin.id, "DELETE_USER", "user", user_id)
    db.delete(user)
    db.commit()


# ─── Job Management ───────────────────────────────────────────────────────────

@router.get("/jobs")
def list_jobs(
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
    search: str = Query(""),
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    q = db.query(Job)
    if search:
        q = q.filter(
            Job.title.ilike(f"%{search}%") |
            Job.company_name.ilike(f"%{search}%")
        )
    total = q.count()
    jobs = q.order_by(Job.fetched_at.desc()).offset((page - 1) * per_page).limit(per_page).all()
    return {
        "jobs": [_job_row(j) for j in jobs],
        "total": total,
        "page": page,
        "pages": (total + per_page - 1) // per_page,
    }


@router.post("/jobs", status_code=201)
def create_job(
    payload: AdminJobCreate,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    job = Job(**payload.dict())
    job.source = "manual"
    db.add(job)
    db.commit()
    db.refresh(job)
    log_action(db, admin.id, "CREATE_JOB", "job", str(job.id))
    db.commit()
    return _job_row(job)


@router.put("/jobs/{job_id}")
def update_job(
    job_id: str,
    payload: AdminJobUpdate,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    for k, v in payload.dict(exclude_unset=True).items():
        setattr(job, k, v)
    db.commit()
    log_action(db, admin.id, "UPDATE_JOB", "job", job_id)
    db.commit()
    return _job_row(job)


@router.delete("/jobs/{job_id}", status_code=204)
def delete_job(
    job_id: str,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    log_action(db, admin.id, "DELETE_JOB", "job", job_id)
    db.delete(job)
    db.commit()


# ─── Notifications ────────────────────────────────────────────────────────────

@router.post("/notify")
def send_notification(
    payload: BulkNotifyRequest,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    if payload.user_ids:
        users = db.query(User).filter(User.id.in_(payload.user_ids)).all()
    else:
        users = db.query(User).filter(User.is_active == True).all()

    count = 0
    for u in users:
        db.add(Notification(
            user_id=u.id,
            type=payload.type,
            title=payload.title,
            body=payload.body,
            link=payload.link,
        ))
        count += 1
    db.commit()
    log_action(db, admin.id, "BULK_NOTIFY", detail=f"Sent to {count} users")
    db.commit()
    return {"sent": count}


@router.get("/logs")
def get_logs(
    page: int = Query(1, ge=1),
    per_page: int = Query(50),
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    total = db.query(func.count(AdminLog.id)).scalar()
    logs  = db.query(AdminLog).order_by(AdminLog.created_at.desc()) \
              .offset((page - 1) * per_page).limit(per_page).all()
    return {
        "logs": [
            {"id": str(l.id), "action": l.action, "resource": l.resource,
             "resource_id": l.resource_id, "detail": l.detail,
             "created_at": l.created_at.isoformat()}
            for l in logs
        ],
        "total": total,
    }


def _job_row(j: Job) -> dict:
    return {
        "id": str(j.id), "title": j.title, "company_name": j.company_name,
        "location": j.location, "is_remote": j.is_remote, "source": j.source,
        "salary_min": j.salary_min, "salary_max": j.salary_max,
        "apply_url": j.apply_url, "job_type": j.job_type,
        "skills_required": j.skills_required or [],
        "posted_at": j.posted_at.isoformat() if j.posted_at else None,
        "fetched_at": j.fetched_at.isoformat() if j.fetched_at else None,
        "like_count": j.like_count, "apply_count": j.apply_count,
    }
