"""
Job search service — aggregates results from multiple APIs,
normalises them to a common schema, and deduplicates.

Sources implemented:
  - JSearch (RapidAPI)
  - Adzuna
  - Remotive (public, no auth)
  - Greenhouse (public feed)
  - Lever (public feed)
"""
import asyncio
import hashlib
import re
from datetime import datetime
from typing import Optional
import httpx
from ..config import get_settings

settings = get_settings()

# ─── Common Job Dict schema ───────────────────────────────────────────────────
# Every source normalises to this dict before dedup.
#
# {
#   external_id, source, title, company_name, company_logo, company_website,
#   location, country, is_remote, description, requirements,
#   salary_min, salary_max, salary_currency, salary_period,
#   experience_min, experience_max, job_type, apply_url, career_portal,
#   skills_required, categories, posted_at
# }


# ─── Dedup helper ─────────────────────────────────────────────────────────────

def _dedup_key(job: dict) -> str:
    key = f"{job.get('company_name','').lower().strip()}::{job.get('title','').lower().strip()}"
    return hashlib.md5(key.encode()).hexdigest()


def deduplicate(jobs: list[dict]) -> list[dict]:
    seen = {}
    for j in jobs:
        k = _dedup_key(j)
        if k not in seen:
            seen[k] = j
    return list(seen.values())


# ─── JSearch (RapidAPI) ───────────────────────────────────────────────────────

async def fetch_jsearch(query: str, location: str = "", page: int = 1) -> list[dict]:
    api_key = getattr(settings, "JSEARCH_API_KEY", None)
    if not api_key:
        return []
    try:
        async with httpx.AsyncClient(timeout=15) as client:
            resp = await client.get(
                "https://jsearch.p.rapidapi.com/search",
                headers={"X-RapidAPI-Key": api_key, "X-RapidAPI-Host": "jsearch.p.rapidapi.com"},
                params={"query": f"{query} {location}".strip(), "page": page, "num_pages": 1},
            )
            data = resp.json().get("data", [])
    except Exception:
        return []

    results = []
    for j in data:
        results.append({
            "external_id":     f"jsearch:{j.get('job_id','')}",
            "source":          "jsearch",
            "title":           j.get("job_title", ""),
            "company_name":    j.get("employer_name", ""),
            "company_logo":    j.get("employer_logo"),
            "company_website": j.get("employer_website"),
            "location":        j.get("job_city", "") + (f", {j.get('job_country','')}" if j.get("job_country") else ""),
            "country":         j.get("job_country"),
            "is_remote":       j.get("job_is_remote", False),
            "description":     j.get("job_description", ""),
            "requirements":    "",
            "salary_min":      j.get("job_min_salary"),
            "salary_max":      j.get("job_max_salary"),
            "salary_currency": j.get("job_salary_currency", "USD"),
            "salary_period":   j.get("job_salary_period"),
            "experience_min":  None,
            "experience_max":  None,
            "job_type":        j.get("job_employment_type", ""),
            "apply_url":       j.get("job_apply_link", ""),
            "career_portal":   j.get("employer_website"),
            "skills_required": j.get("job_required_skills") or [],
            "categories":      [j.get("job_category", "")] if j.get("job_category") else [],
            "posted_at":       _parse_iso(j.get("job_posted_at_datetime_utc")),
        })
    return results


# ─── Adzuna ───────────────────────────────────────────────────────────────────

async def fetch_adzuna(query: str, location: str = "", page: int = 1) -> list[dict]:
    app_id  = getattr(settings, "ADZUNA_APP_ID",  None)
    app_key = getattr(settings, "ADZUNA_APP_KEY", None)
    if not app_id or not app_key:
        return []
    country = "in"
    try:
        async with httpx.AsyncClient(timeout=15) as client:
            resp = await client.get(
                f"https://api.adzuna.com/v1/api/jobs/{country}/search/{page}",
                params={
                    "app_id": app_id, "app_key": app_key,
                    "what": query, "where": location,
                    "results_per_page": 20, "content-type": "application/json",
                },
            )
            data = resp.json().get("results", [])
    except Exception:
        return []

    results = []
    for j in data:
        sal = j.get("salary_min"), j.get("salary_max")
        results.append({
            "external_id":     f"adzuna:{j.get('id','')}",
            "source":          "adzuna",
            "title":           j.get("title", ""),
            "company_name":    j.get("company", {}).get("display_name", ""),
            "company_logo":    None,
            "company_website": None,
            "location":        j.get("location", {}).get("display_name", ""),
            "country":         "IN",
            "is_remote":       "remote" in j.get("title", "").lower() or "remote" in j.get("description", "").lower(),
            "description":     j.get("description", ""),
            "requirements":    "",
            "salary_min":      sal[0],
            "salary_max":      sal[1],
            "salary_currency": "INR",
            "salary_period":   "yearly",
            "experience_min":  None,
            "experience_max":  None,
            "job_type":        j.get("contract_time", ""),
            "apply_url":       j.get("redirect_url", ""),
            "career_portal":   j.get("redirect_url", ""),
            "skills_required": [],
            "categories":      [j.get("category", {}).get("label", "")],
            "posted_at":       _parse_iso(j.get("created")),
        })
    return results


# ─── Remotive ─────────────────────────────────────────────────────────────────

async def fetch_remotive(query: str, category: str = "") -> list[dict]:
    try:
        async with httpx.AsyncClient(timeout=15) as client:
            resp = await client.get(
                "https://remotive.com/api/remote-jobs",
                params={"search": query, "limit": 20},
            )
            data = resp.json().get("jobs", [])
    except Exception:
        return []

    results = []
    for j in data:
        results.append({
            "external_id":     f"remotive:{j.get('id','')}",
            "source":          "remotive",
            "title":           j.get("title", ""),
            "company_name":    j.get("company_name", ""),
            "company_logo":    j.get("company_logo"),
            "company_website": j.get("url"),
            "location":        j.get("candidate_required_location", "Worldwide"),
            "country":         None,
            "is_remote":       True,
            "description":     j.get("description", ""),
            "requirements":    "",
            "salary_min":      None,
            "salary_max":      None,
            "salary_currency": "USD",
            "salary_period":   None,
            "experience_min":  None,
            "experience_max":  None,
            "job_type":        j.get("job_type", "full_time"),
            "apply_url":       j.get("url", ""),
            "career_portal":   j.get("url"),
            "skills_required": j.get("tags", []),
            "categories":      [j.get("category", "")],
            "posted_at":       _parse_iso(j.get("publication_date")),
        })
    return results


# ─── Greenhouse ───────────────────────────────────────────────────────────────

GREENHOUSE_BOARDS = [
    "airbnb", "stripe", "notion", "figma", "linear",
    "atlassian", "twilio", "datadog", "hashicorp", "vercel",
]

async def fetch_greenhouse(query: str) -> list[dict]:
    results = []
    q_lower = query.lower()

    async def fetch_board(board: str):
        try:
            async with httpx.AsyncClient(timeout=10) as client:
                resp = await client.get(f"https://boards-api.greenhouse.io/v1/boards/{board}/jobs?content=true")
                jobs = resp.json().get("jobs", [])
                for j in jobs:
                    title = j.get("title", "").lower()
                    if not any(w in title for w in q_lower.split()):
                        continue
                    results.append({
                        "external_id":     f"greenhouse:{j.get('id','')}",
                        "source":          "greenhouse",
                        "title":           j.get("title", ""),
                        "company_name":    board.capitalize(),
                        "company_logo":    None,
                        "company_website": f"https://www.{board}.com",
                        "location":        j.get("location", {}).get("name", ""),
                        "country":         None,
                        "is_remote":       "remote" in j.get("location", {}).get("name", "").lower(),
                        "description":     j.get("content", ""),
                        "requirements":    "",
                        "salary_min":      None, "salary_max": None,
                        "salary_currency": "USD", "salary_period": None,
                        "experience_min":  None, "experience_max": None,
                        "job_type":        "full-time",
                        "apply_url":       j.get("absolute_url", ""),
                        "career_portal":   f"https://boards.greenhouse.io/{board}",
                        "skills_required": [],
                        "categories":      [j.get("departments", [{}])[0].get("name", "")] if j.get("departments") else [],
                        "posted_at":       _parse_iso(j.get("updated_at")),
                    })
        except Exception:
            pass

    await asyncio.gather(*[fetch_board(b) for b in GREENHOUSE_BOARDS])
    return results


# ─── Lever ────────────────────────────────────────────────────────────────────

LEVER_BOARDS = ["netflix", "reddit", "doordash", "coinbase", "robinhood"]

async def fetch_lever(query: str) -> list[dict]:
    results = []
    q_lower = query.lower()

    async def fetch_board(company: str):
        try:
            async with httpx.AsyncClient(timeout=10) as client:
                resp = await client.get(f"https://api.lever.co/v0/postings/{company}?mode=json")
                jobs = resp.json() if isinstance(resp.json(), list) else []
                for j in jobs:
                    title = j.get("text", "").lower()
                    if not any(w in title for w in q_lower.split()):
                        continue
                    cat = j.get("categories", {})
                    results.append({
                        "external_id":     f"lever:{j.get('id','')}",
                        "source":          "lever",
                        "title":           j.get("text", ""),
                        "company_name":    company.capitalize(),
                        "company_logo":    None,
                        "company_website": f"https://www.{company}.com",
                        "location":        cat.get("location", ""),
                        "country":         None,
                        "is_remote":       "remote" in cat.get("location", "").lower(),
                        "description":     j.get("descriptionPlain", ""),
                        "requirements":    j.get("additionalPlain", ""),
                        "salary_min":      None, "salary_max": None,
                        "salary_currency": "USD", "salary_period": None,
                        "experience_min":  None, "experience_max": None,
                        "job_type":        cat.get("commitment", "full-time"),
                        "apply_url":       j.get("hostedUrl", ""),
                        "career_portal":   f"https://jobs.lever.co/{company}",
                        "skills_required": j.get("tags", []),
                        "categories":      [cat.get("department", "")],
                        "posted_at":       _ts_to_dt(j.get("createdAt")),
                    })
        except Exception:
            pass

    await asyncio.gather(*[fetch_board(c) for c in LEVER_BOARDS])
    return results


# ─── Aggregator ───────────────────────────────────────────────────────────────

async def search_all_sources(
    query: str,
    location: str = "",
    page: int = 1,
    remote_only: bool = False,
) -> list[dict]:
    tasks = await asyncio.gather(
        fetch_jsearch(query, location, page),
        fetch_adzuna(query, location, page),
        fetch_remotive(query),
        fetch_greenhouse(query),
        fetch_lever(query),
        return_exceptions=True,
    )

    all_jobs: list[dict] = []
    for result in tasks:
        if isinstance(result, list):
            all_jobs.extend(result)

    if remote_only:
        all_jobs = [j for j in all_jobs if j.get("is_remote")]

    return deduplicate(all_jobs)


# ─── Helpers ──────────────────────────────────────────────────────────────────

def _parse_iso(val) -> Optional[datetime]:
    if not val:
        return None
    try:
        return datetime.fromisoformat(str(val).replace("Z", "+00:00"))
    except Exception:
        return None


def _ts_to_dt(ts) -> Optional[datetime]:
    if not ts:
        return None
    try:
        return datetime.utcfromtimestamp(int(ts) / 1000)
    except Exception:
        return None
