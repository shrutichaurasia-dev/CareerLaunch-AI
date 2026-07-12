"""
Recommendation engine:
  - Score jobs based on user profile (skills, preferred roles/locations) +
    interaction history (likes boost, dislikes reduce).
"""
from typing import Optional
import re


def _normalise(text: str) -> str:
    return re.sub(r"\s+", " ", text.lower().strip())


def _overlap_score(user_list: list[str], job_list: list[str]) -> float:
    if not user_list or not job_list:
        return 0.0
    u = {_normalise(x) for x in user_list}
    j = {_normalise(x) for x in job_list}
    return len(u & j) / max(len(u), 1)


def score_job(job: dict, profile: dict, preference: Optional[dict] = None) -> float:
    """
    Returns a float score 0-100.
    Higher → better match.
    """
    score = 0.0

    # Skills match
    user_skills = profile.get("skills") or []
    job_skills  = job.get("skills_required") or []
    score += _overlap_score(user_skills, job_skills) * 35

    # Role match
    preferred_roles = profile.get("preferred_roles") or []
    title = _normalise(job.get("title", ""))
    role_hit = any(_normalise(r) in title or title in _normalise(r) for r in preferred_roles)
    score += 25 if role_hit else 0

    # Location match
    preferred_locs = profile.get("preferred_locations") or []
    job_location   = _normalise(job.get("location", ""))
    loc_hit = any(_normalise(l) in job_location for l in preferred_locs)
    score += 15 if loc_hit else 0
    if job.get("is_remote") and "remote" in [_normalise(l) for l in preferred_locs]:
        score += 10

    # Salary match (rough)
    exp_min = profile.get("expected_salary_min") or 0
    sal_max = job.get("salary_max") or 0
    if sal_max and exp_min and sal_max >= exp_min:
        score += 10

    # Preference signals
    if preference:
        liked_roles    = preference.get("liked_roles")    or []
        disliked_roles = preference.get("disliked_roles") or []
        liked_co       = preference.get("liked_companies") or []
        disliked_co    = preference.get("disliked_companies") or []
        co             = _normalise(job.get("company_name", ""))

        if any(_normalise(r) in title for r in liked_roles):     score += 10
        if any(_normalise(r) in title for r in disliked_roles):  score -= 20
        if any(_normalise(c) in co    for c in liked_co):        score += 8
        if any(_normalise(c) in co    for c in disliked_co):     score -= 15

    return max(0.0, min(100.0, score))


def rank_jobs(jobs: list[dict], profile: dict, preference: Optional[dict] = None) -> list[dict]:
    scored = [(j, score_job(j, profile, preference)) for j in jobs]
    scored.sort(key=lambda x: x[1], reverse=True)
    for j, s in scored:
        j["_score"] = round(s, 1)
    return [j for j, _ in scored]
