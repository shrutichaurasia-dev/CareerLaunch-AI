from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks
from sqlalchemy.orm import Session

from ..database import get_db
from ..models.user import User, UserProfile, AuthProvider
from ..schemas.user import (
    SignupRequest, LoginRequest, FirebaseAuthRequest,
    ForgotPasswordRequest, TokenResponse, RefreshTokenRequest, UserResponse,
)
from ..core.security import (
    hash_password, verify_password,
    create_access_token, create_refresh_token, decode_token,
    get_current_user, verify_firebase_token,
)

router = APIRouter(prefix="/auth", tags=["Authentication"])


# ─── Email Signup ─────────────────────────────────────────────────────────────

@router.post("/signup", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
def signup(payload: SignupRequest, db: Session = Depends(get_db)):
    if db.query(User).filter(User.email == payload.email).first():
        raise HTTPException(status_code=400, detail="Email already registered")

    user = User(
        email=payload.email,
        hashed_password=hash_password(payload.password),
        auth_provider=AuthProvider.EMAIL,
        is_verified=False,
    )
    db.add(user)
    db.flush()

    profile = UserProfile(user_id=user.id, full_name=payload.full_name)
    db.add(profile)
    db.commit()
    db.refresh(user)

    access_token = create_access_token({"sub": str(user.id)})
    refresh_token = create_refresh_token({"sub": str(user.id)})

    return TokenResponse(
        access_token=access_token,
        refresh_token=refresh_token,
        user_id=str(user.id),
        is_profile_complete=user.is_profile_complete,
    )


# ─── Email Login ──────────────────────────────────────────────────────────────

@router.post("/login", response_model=TokenResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == payload.email).first()
    if not user or not user.hashed_password:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    if not verify_password(payload.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    if not user.is_active:
        raise HTTPException(status_code=403, detail="Account is disabled")

    user.last_login = datetime.utcnow()
    db.commit()

    access_token = create_access_token({"sub": str(user.id)})
    refresh_token = create_refresh_token({"sub": str(user.id)})

    return TokenResponse(
        access_token=access_token,
        refresh_token=refresh_token,
        user_id=str(user.id),
        is_profile_complete=user.is_profile_complete,
    )


# ─── Firebase / Google Auth ───────────────────────────────────────────────────

@router.post("/firebase", response_model=TokenResponse)
def firebase_auth_login(payload: FirebaseAuthRequest, db: Session = Depends(get_db)):
    decoded = verify_firebase_token(payload.id_token)
    email = decoded.get("email")
    firebase_uid = decoded.get("uid")
    name = decoded.get("name", "")
    provider = AuthProvider.GOOGLE if "google" in decoded.get("firebase", {}).get("sign_in_provider", "") else AuthProvider.EMAIL

    user = db.query(User).filter(User.email == email).first()
    if not user:
        user = User(
            email=email,
            firebase_uid=firebase_uid,
            auth_provider=provider,
            is_verified=True,
        )
        db.add(user)
        db.flush()
        profile = UserProfile(user_id=user.id, full_name=name)
        db.add(profile)
    else:
        if not user.firebase_uid:
            user.firebase_uid = firebase_uid
        if not user.is_verified:
            user.is_verified = True

    user.last_login = datetime.utcnow()
    db.commit()
    db.refresh(user)

    access_token = create_access_token({"sub": str(user.id)})
    refresh_token = create_refresh_token({"sub": str(user.id)})

    return TokenResponse(
        access_token=access_token,
        refresh_token=refresh_token,
        user_id=str(user.id),
        is_profile_complete=user.is_profile_complete,
    )


# ─── Refresh Token ────────────────────────────────────────────────────────────

@router.post("/refresh", response_model=TokenResponse)
def refresh_token(payload: RefreshTokenRequest, db: Session = Depends(get_db)):
    decoded = decode_token(payload.refresh_token)
    if decoded.get("type") != "refresh":
        raise HTTPException(status_code=401, detail="Invalid token type")
    user_id = decoded.get("sub")
    user = db.query(User).filter(User.id == user_id).first()
    if not user or not user.is_active:
        raise HTTPException(status_code=401, detail="User not found")

    access_token = create_access_token({"sub": str(user.id)})
    new_refresh = create_refresh_token({"sub": str(user.id)})

    return TokenResponse(
        access_token=access_token,
        refresh_token=new_refresh,
        user_id=str(user.id),
        is_profile_complete=user.is_profile_complete,
    )


# ─── Current User ─────────────────────────────────────────────────────────────

@router.get("/me", response_model=UserResponse)
def get_me(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    db.refresh(current_user)
    return current_user
