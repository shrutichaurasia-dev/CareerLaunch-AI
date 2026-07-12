"""
Security utilities: password hashing, JWT, Firebase token verification,
and file upload.

Firebase is OPTIONAL — when credentials are not configured (dev/mock mode),
`verify_firebase_token` returns a mock decoded payload so the frontend's
mock-auth flow still gets a valid JWT back.
"""
import logging
import os
import shutil
import uuid
import warnings
from datetime import datetime, timedelta
from typing import Optional

from passlib.context import CryptContext
from jose import JWTError, jwt
from fastapi import Depends, HTTPException, status, UploadFile
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session

from ..config import get_settings
from ..database import get_db
from ..models.user import User, UserProfile, AuthProvider

log = logging.getLogger(__name__)
settings = get_settings()
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
bearer_scheme = HTTPBearer(auto_error=False)

# ─── Firebase Init (lazy, guarded) ───────────────────────────────────────────

_firebase_app = None
_firebase_warned = False


def get_firebase_app():
    global _firebase_app, _firebase_warned
    if _firebase_app is not None:
        return _firebase_app
    if not settings.firebase_ready:
        return None  # Caller must handle None

    try:
        import firebase_admin
        from firebase_admin import credentials as fb_credentials

        cred = fb_credentials.Certificate({
            "type": "service_account",
            "project_id": settings.FIREBASE_PROJECT_ID,
            "private_key_id": settings.FIREBASE_PRIVATE_KEY_ID,
            "private_key": settings.FIREBASE_PRIVATE_KEY.replace("\\n", "\n"),
            "client_email": settings.FIREBASE_CLIENT_EMAIL,
            "client_id": settings.FIREBASE_CLIENT_ID,
            "auth_uri": "https://accounts.google.com/o/oauth2/auth",
            "token_uri": "https://oauth2.googleapis.com/token",
            "client_x509_cert_url": settings.FIREBASE_CLIENT_CERT_URL,
        })
        if firebase_admin._DEFAULT_APP_NAME in firebase_admin._apps:
            _firebase_app = firebase_admin.get_app()
        else:
            _firebase_app = firebase_admin.initialize_app(cred)
        log.info("Firebase Admin SDK initialised.")
        return _firebase_app
    except Exception as exc:
        if not _firebase_warned:
            log.warning("Firebase init failed — running without Firebase: %s", exc)
            _firebase_warned = True
        return None


# ─── Password ─────────────────────────────────────────────────────────────────

def hash_password(password: str) -> str:
    return pwd_context.hash(password)


def verify_password(plain: str, hashed: str) -> bool:
    return pwd_context.verify(plain, hashed)


# ─── JWT ──────────────────────────────────────────────────────────────────────

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    to_encode = data.copy()
    expire = datetime.utcnow() + (
        expires_delta or timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    )
    to_encode.update({"exp": expire, "type": "access"})
    return jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)


def create_refresh_token(data: dict) -> str:
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)
    to_encode.update({"exp": expire, "type": "refresh"})
    return jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)


def decode_token(token: str) -> dict:
    try:
        payload = jwt.decode(
            token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM]
        )
        return payload
    except JWTError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"},
        )


# ─── Current User ─────────────────────────────────────────────────────────────

def get_current_user(
    creds: Optional[HTTPAuthorizationCredentials] = Depends(bearer_scheme),
    db: Session = Depends(get_db),
) -> User:
    if creds is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated",
            headers={"WWW-Authenticate": "Bearer"},
        )
    payload = decode_token(creds.credentials)
    if payload.get("type") != "access":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token type",
        )
    user_id = payload.get("sub")
    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token missing subject",
        )
    user = db.query(User).filter(User.id == user_id).first()
    if not user or not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found or inactive",
        )
    return user


def get_verified_user(current_user: User = Depends(get_current_user)) -> User:
    if not current_user.is_verified:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Email not verified",
        )
    return current_user


# ─── Firebase Token Verify ────────────────────────────────────────────────────

def verify_firebase_token(id_token: str) -> dict:
    """
    Verifies a Firebase ID token.

    In mock/dev mode (Firebase not configured) we accept any token that
    starts with 'mock_' and decode it as a fake Google payload so the
    frontend's mock auth flow still receives a valid JWT.
    """
    # Mock mode — accept fake tokens
    if not settings.firebase_ready:
        log.debug("Firebase not configured — returning mock decoded token")
        # Extract email hint from token if the frontend embedded one,
        # otherwise use a generic demo email.
        email = "demo@careerlaunch.ai"
        if id_token.startswith("mock_") and "|" in id_token:
            try:
                email = id_token.split("|")[1]
            except Exception:
                pass
        return {
            "uid":   "mock-uid-000",
            "email": email,
            "name":  "Demo User",
            "firebase": {"sign_in_provider": "google.com"},
        }

    fb_app = get_firebase_app()
    if fb_app is None:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Firebase authentication is not configured on this server.",
        )
    try:
        from firebase_admin import auth as firebase_auth
        decoded = firebase_auth.verify_id_token(id_token)
        return decoded
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=f"Firebase token invalid: {exc}",
        )


# ─── File Upload ──────────────────────────────────────────────────────────────

ALLOWED_RESUME_TYPES = {
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
}


def save_resume(file: UploadFile, user_id: str) -> tuple[str, str]:
    if file.content_type not in ALLOWED_RESUME_TYPES:
        raise HTTPException(
            status_code=400,
            detail="Only PDF and DOCX files are allowed",
        )
    ext = os.path.splitext(file.filename or "resume")[1] or ".pdf"
    filename = f"{user_id}_{uuid.uuid4().hex}{ext}"
    upload_dir = os.path.join(settings.UPLOAD_DIR, "resumes")
    os.makedirs(upload_dir, exist_ok=True)
    file_path = os.path.join(upload_dir, filename)
    with open(file_path, "wb") as buf:
        shutil.copyfileobj(file.file, buf)
    return f"/uploads/resumes/{filename}", file.filename or filename
