import os
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File
from sqlalchemy.orm import Session

from ..database import get_db
from ..models.user import User, UserProfile
from ..schemas.user import ProfileUpdateRequest, ProfileResponse, UserResponse
from ..core.security import get_current_user, get_verified_user, save_resume

router = APIRouter(prefix="/users", tags=["Users & Profile"])


# ─── Get Profile ──────────────────────────────────────────────────────────────

@router.get("/me/profile", response_model=ProfileResponse)
def get_profile(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    profile = db.query(UserProfile).filter(UserProfile.user_id == current_user.id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    return profile


# ─── Update Profile ───────────────────────────────────────────────────────────

@router.put("/me/profile", response_model=ProfileResponse)
def update_profile(
    payload: ProfileUpdateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    profile = db.query(UserProfile).filter(UserProfile.user_id == current_user.id).first()
    if not profile:
        profile = UserProfile(user_id=current_user.id)
        db.add(profile)

    for field, value in payload.dict(exclude_unset=True).items():
        setattr(profile, field, value)

    # Check profile completeness
    required = ["full_name", "degree", "college", "graduation_year", "skills", "preferred_roles"]
    is_complete = all(getattr(profile, f) for f in required)
    current_user.is_profile_complete = is_complete

    db.commit()
    db.refresh(profile)
    return profile


# ─── Upload Resume ────────────────────────────────────────────────────────────

@router.post("/me/resume", response_model=ProfileResponse)
def upload_resume(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    profile = db.query(UserProfile).filter(UserProfile.user_id == current_user.id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")

    resume_url, original_name = save_resume(file, str(current_user.id))
    profile.resume_url = resume_url
    profile.resume_filename = original_name
    db.commit()
    db.refresh(profile)
    return profile


# ─── Delete Resume ────────────────────────────────────────────────────────────

@router.delete("/me/resume", status_code=204)
def delete_resume(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    profile = db.query(UserProfile).filter(UserProfile.user_id == current_user.id).first()
    if profile and profile.resume_url:
        local_path = profile.resume_url.lstrip("/")
        if os.path.exists(local_path):
            os.remove(local_path)
        profile.resume_url = None
        profile.resume_filename = None
        db.commit()
