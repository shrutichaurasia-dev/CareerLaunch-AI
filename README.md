# CareerLaunch AI

> **Production-ready, AI-powered job portal** for Freshers and Experienced Professionals.
> Live job aggregation from official company career portals, matched by Gemini AI.

---

## 🏗️ Architecture

```
CareerLaunch-AI/
├── backend/                   # FastAPI + SQLAlchemy
│   ├── app/
│   │   ├── core/              # JWT, bcrypt, Firebase auth, file upload
│   │   ├── models/            # ORM: User, Job, Application, AI, Admin
│   │   ├── routes/            # API endpoints (auth, users, jobs, ai, admin, notifications)
│   │   ├── schemas/           # Pydantic models
│   │   ├── services/          # Job aggregator, Gemini AI, recommendation engine
│   │   ├── config.py          # Pydantic settings
│   │   ├── database.py        # SQLAlchemy engine + session
│   │   └── main.py            # FastAPI app entry
│   ├── alembic/               # DB migrations
│   ├── Dockerfile
│   ├── render.yaml            # Render.com deployment
│   ├── requirements.txt
│   └── .env.example
│
└── frontend/                  # React 19 + Vite + Tailwind CSS
    ├── src/
    │   ├── components/
    │   │   ├── auth/          # AuthCard
    │   │   ├── guards/        # ProtectedRoute, GuestRoute, AdminRoute
    │   │   ├── jobs/          # JobCard
    │   │   ├── layout/        # Navbar, Sidebar, Footer, AppNavbar
    │   │   └── ui/            # Badge, Spinner, Skeleton, Modal, InfiniteScroll,
    │   │                        SearchSuggest, NotificationPanel
    │   ├── config/            # Axios instance (auto-refresh), Firebase
    │   ├── contexts/          # ThemeContext, AuthContext
    │   ├── layouts/           # PublicLayout, AppLayout, AdminLayout
    │   ├── pages/
    │   │   ├── auth/          # Login, Signup, ForgotPassword, EmailVerification
    │   │   ├── profile/       # ProfileSetupPage (6-step wizard)
    │   │   ├── admin/         # Analytics, Users, Jobs, Notifications, Logs
    │   │   ├── LandingPage.jsx
    │   │   ├── DashboardPage.jsx
    │   │   ├── JobSearchPage.jsx
    │   │   ├── SavedJobsPage.jsx
    │   │   ├── ApplicationsPage.jsx
    │   │   ├── ApplicationTrackerPage.jsx  (Kanban + 7-stage pipeline)
    │   │   ├── AISuggestionsPage.jsx
    │   │   ├── AIMentorPage.jsx
    │   │   ├── ResumeAnalyzerPage.jsx
    │   │   ├── CompanyPage.jsx
    │   │   └── NotFoundPage.jsx
    │   └── services/
    │       └── jobService.js  # All API calls
    ├── Dockerfile
    ├── nginx.conf
    ├── vercel.json
    └── .env.example
```

---

## 🚀 Quick Start

### Prerequisites

| Tool | Version |
|------|---------|
| Node.js | ≥ 18 |
| Python | ≥ 3.11 |
| PostgreSQL | ≥ 14 |
| Docker (optional) | ≥ 24 |

---

### Option A — Docker (Recommended)

```bash
# 1. Clone & configure
cp backend/.env.example backend/.env
# Fill in your keys in backend/.env

# 2. Start all services
docker-compose up --build

# Frontend:  http://localhost:80
# Backend:   http://localhost:8000
# API Docs:  http://localhost:8000/api/docs
```

---

### Option B — Manual Setup

**Backend**
```bash
cd backend

# Virtual environment
python -m venv venv
source venv/bin/activate       # Windows: venv\Scripts\activate

# Install
pip install -r requirements.txt

# Configure
cp .env.example .env
# Edit .env: DATABASE_URL, SECRET_KEY, Firebase credentials, API keys

# Migrate
alembic upgrade head

# Run
python run.py
# → http://localhost:8000
```

**Frontend**
```bash
cd frontend

npm install

cp .env.example .env
# Edit .env: VITE_API_BASE_URL, Firebase config

npm run dev
# → http://localhost:5173
```

---

### Creating the First Admin User

After signing up normally, open a PostgreSQL console:
```sql
UPDATE users SET is_superuser = true WHERE email = 'your@email.com';
```

Then access the Admin Panel at `/admin`.

---

## 📡 Complete API Reference

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/auth/signup` | Email registration |
| POST | `/api/v1/auth/login` | Email login |
| POST | `/api/v1/auth/firebase` | Google / Firebase login |
| POST | `/api/v1/auth/refresh` | Refresh JWT tokens |
| GET | `/api/v1/auth/me` | Current user |

### Users & Profile
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/users/me/profile` | Get profile |
| PUT | `/api/v1/users/me/profile` | Update profile |
| POST | `/api/v1/users/me/resume` | Upload resume |
| DELETE | `/api/v1/users/me/resume` | Delete resume |

### Jobs
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/jobs/search` | Live multi-source search |
| GET | `/api/v1/jobs/recommended` | AI-ranked recommendations |
| POST | `/api/v1/jobs/{id}/interact` | Like / Dislike / Share |
| POST | `/api/v1/jobs/{id}/save` | Save / unsave |
| POST | `/api/v1/jobs/{id}/apply` | Mark applied |
| GET | `/api/v1/jobs/saved` | Saved jobs |
| GET | `/api/v1/jobs/applications` | Applications list |
| PUT | `/api/v1/jobs/applications/{id}` | Update application status |
| GET | `/api/v1/jobs/dashboard/stats` | Dashboard statistics |
| GET | `/api/v1/jobs/company/{name}` | Company insights |

### AI
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/ai/chat` | Career mentor message |
| GET | `/api/v1/ai/chat/sessions` | Chat history list |
| GET | `/api/v1/ai/chat/sessions/{id}` | Session messages |
| DELETE | `/api/v1/ai/chat/sessions/{id}` | Delete session |
| POST | `/api/v1/ai/resume/analyse` | Analyse resume PDF/DOCX |
| GET | `/api/v1/ai/resume/history` | Analysis history |

### Notifications
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/notifications` | Get user notifications |
| POST | `/api/v1/notifications/mark-read` | Mark read |
| DELETE | `/api/v1/notifications/{id}` | Delete notification |

### Admin (superuser only)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/admin/analytics` | Full platform analytics |
| GET | `/api/v1/admin/users` | List users (paginated) |
| PATCH | `/api/v1/admin/users/{id}` | Update user flags |
| DELETE | `/api/v1/admin/users/{id}` | Delete user |
| GET | `/api/v1/admin/jobs` | List jobs (paginated) |
| POST | `/api/v1/admin/jobs` | Create job manually |
| PUT | `/api/v1/admin/jobs/{id}` | Edit job |
| DELETE | `/api/v1/admin/jobs/{id}` | Delete job |
| POST | `/api/v1/admin/notify` | Send bulk notifications |
| GET | `/api/v1/admin/logs` | Audit log |

---

## 🌐 Deployment

### Frontend → Vercel

```bash
cd frontend

# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod

# Set environment variables in Vercel dashboard:
# VITE_API_BASE_URL, VITE_FIREBASE_API_KEY, etc.
```

### Backend → Render.com

1. Create a new **Web Service** on Render
2. Connect your GitHub repo, set root directory to `backend/`
3. Or use the `render.yaml` file:
   ```bash
   render deploy --file backend/render.yaml
   ```
4. Add environment variables from `backend/.env.example`
5. Create a **PostgreSQL** database on Render and link it

### Full Stack → Docker (VPS / Railway / Fly.io)

```bash
docker-compose up --build -d
```

---

## 🔑 Environment Variables

### Backend (`backend/.env`)

| Variable | Description |
|----------|-------------|
| `SECRET_KEY` | JWT signing secret (min 32 chars) |
| `DATABASE_URL` | `postgresql://user:pass@host:5432/db` |
| `FIREBASE_PROJECT_ID` | Firebase project ID |
| `FIREBASE_PRIVATE_KEY` | Firebase service account private key |
| `FIREBASE_CLIENT_EMAIL` | Firebase service account email |
| `GEMINI_API_KEY` | Google Gemini API key |
| `JSEARCH_API_KEY` | RapidAPI JSearch key (optional) |
| `ADZUNA_APP_ID` | Adzuna app ID (optional) |
| `ADZUNA_APP_KEY` | Adzuna app key (optional) |
| `ALLOWED_ORIGINS` | Comma-separated frontend URLs |

### Frontend (`frontend/.env`)

| Variable | Description |
|----------|-------------|
| `VITE_API_BASE_URL` | Backend API URL |
| `VITE_FIREBASE_API_KEY` | Firebase web API key |
| `VITE_FIREBASE_AUTH_DOMAIN` | Firebase auth domain |
| `VITE_FIREBASE_PROJECT_ID` | Firebase project ID |
| `VITE_FIREBASE_STORAGE_BUCKET` | Firebase storage bucket |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Firebase messaging ID |
| `VITE_FIREBASE_APP_ID` | Firebase app ID |

---

## ✅ Feature Checklist

### Authentication
- [x] Email + Password signup/login
- [x] Google OAuth (Firebase)
- [x] JWT access + refresh tokens (auto-refresh)
- [x] Email verification flow
- [x] Forgot password (Firebase)
- [x] Protected routes + Guest routes + Admin routes

### User Profile
- [x] 6-step profile setup wizard
- [x] Education, experience, skills, preferences
- [x] LinkedIn, GitHub, portfolio links
- [x] Resume upload (PDF/DOCX)
- [x] Dark/Light mode

### Job Search
- [x] Multi-source aggregation (JSearch, Adzuna, Remotive, Greenhouse, Lever)
- [x] Server-side deduplication
- [x] Filters: location, experience, job type, remote, salary, company
- [x] Sorting: relevance, date, salary
- [x] Pagination
- [x] Search suggestions with recent history

### Job Interactions
- [x] Like / Dislike (updates preference model)
- [x] Save / Unsave
- [x] Share (copy link)
- [x] Mark Applied
- [x] Direct apply to official career portal

### Recommendation System
- [x] Skill overlap scoring (35 pts)
- [x] Role match scoring (25 pts)
- [x] Location match (15 pts)
- [x] Salary fit (10 pts)
- [x] Like/Dislike preference signals (±20 pts)
- [x] UserPreference table persists signals

### Application Tracker
- [x] 7-stage Kanban pipeline: Saved → Applied → OA → Interview → HR → Offer → Rejected
- [x] Kanban + List views
- [x] Inline stage updates
- [x] Recharts bar chart summary

### AI Features
- [x] AI Career Mentor (Gemini 1.5 Flash chatbot)
- [x] Session history + delete
- [x] Markdown rendering
- [x] Typing indicator
- [x] Suggested prompts
- [x] Resume Analyser (ATS score, skill gap, sections, suggestions)
- [x] Company Insights (AI overview, tech stack, hiring process, tips)

### Admin Panel
- [x] Analytics dashboard (Recharts: area, bar, pie)
- [x] Auto-refreshing charts (30s interval)
- [x] User management (activate, verify, ban, delete)
- [x] Job management (create, edit, delete)
- [x] Bulk notifications
- [x] Audit log

### UI / UX
- [x] Loading skeletons
- [x] Toast notifications (react-hot-toast)
- [x] 404 page
- [x] Search suggestions with history
- [x] Notification panel (real-time polling)
- [x] Modal component
- [x] Infinite scroll component
- [x] Framer Motion animations
- [x] Fully responsive design
- [x] Accessible (semantic HTML, focus management)

### Deployment
- [x] Frontend: Vercel (`vercel.json`)
- [x] Backend: Render (`render.yaml`)
- [x] Docker: Multi-stage `Dockerfile` for both services
- [x] `docker-compose.yml` for full stack

---

## 🛡️ Security

- JWT tokens with short expiry + refresh rotation
- bcrypt password hashing (rounds=12)
- Firebase ID token verification for OAuth
- CORS restricted to configured origins
- Admin routes protected by `is_superuser` flag
- Input validation via Pydantic
- File upload type validation (PDF/DOCX only, 5MB max)
- SQL injection prevention via SQLAlchemy ORM
- Security headers via Nginx (`X-Frame-Options`, `X-Content-Type-Options`, `X-XSS-Protection`)

---

## 📦 Module Roadmap

| Module | Status | Description |
|--------|--------|-------------|
| **1** | ✅ | Foundation, Auth, Profile Setup |
| **2** | ✅ | Job Search (5 sources), Filters, Pagination |
| **3** | ✅ | AI Recommendations + Preference Engine |
| **4** | ✅ | Application Tracker (7-stage Kanban) |
| **5** | ✅ | AI Career Mentor (Gemini chatbot) |
| **6** | ✅ | Resume Analyser (ATS scoring) |
| **7** | ✅ | Company Details Page |
| **8** | ✅ | Admin Panel + Recharts Analytics |
| **9** | ✅ | Notifications + UI Polish + Docker + Deployment |

---

## License

MIT — © 2025 CareerLaunch AI
