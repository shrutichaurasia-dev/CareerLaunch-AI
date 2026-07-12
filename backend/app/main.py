import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from .config import get_settings
from .database import create_tables
from .routes import auth_router, users_router, jobs_router, ai_router, admin_router, notifications_router

settings = get_settings()

app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="AI-powered job portal for freshers and professionals",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
    openapi_url="/api/openapi.json",
)

# ─── CORS ─────────────────────────────────────────────────────────────────────

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Static Files ─────────────────────────────────────────────────────────────

os.makedirs("uploads/resumes", exist_ok=True)
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

# ─── Routes ───────────────────────────────────────────────────────────────────

app.include_router(auth_router,          prefix="/api/v1")
app.include_router(users_router,         prefix="/api/v1")
app.include_router(jobs_router,          prefix="/api/v1")
app.include_router(ai_router,            prefix="/api/v1")
app.include_router(admin_router,         prefix="/api/v1")
app.include_router(notifications_router, prefix="/api/v1")


# ─── Startup ──────────────────────────────────────────────────────────────────

@app.on_event("startup")
async def on_startup():
    create_tables()


# ─── Health ───────────────────────────────────────────────────────────────────

@app.get("/api/health", tags=["Health"])
def health_check():
    return {"status": "ok", "version": settings.APP_VERSION}
