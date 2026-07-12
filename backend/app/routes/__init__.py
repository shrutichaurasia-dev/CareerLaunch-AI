from .auth import router as auth_router
from .users import router as users_router
from .jobs import router as jobs_router
from .ai import router as ai_router
from .admin import router as admin_router
from .notifications import router as notifications_router

__all__ = ["auth_router", "users_router", "jobs_router", "ai_router", "admin_router", "notifications_router"]
