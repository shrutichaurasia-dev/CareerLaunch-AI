"""
Gemini AI service — career mentor chat + resume analysis.

When GEMINI_API_KEY is not configured (dev/mock mode) all functions
return clearly-labelled mock responses so the rest of the app keeps
working without any real API calls.
"""
import json
import logging
import re
from typing import Optional

from ..config import get_settings

log      = logging.getLogger(__name__)
settings = get_settings()

# Initialise the SDK lazily and only when a real key is present
_genai   = None


def _get_genai():
    global _genai
    if _genai is not None:
        return _genai
    if not settings.gemini_ready:
        return None
    try:
        import google.generativeai as genai
        genai.configure(api_key=settings.GEMINI_API_KEY)
        _genai = genai
        log.info("Gemini AI SDK initialised.")
        return _genai
    except Exception as exc:
        log.warning("Gemini init failed: %s", exc)
        return None


# ─── Mock responses ───────────────────────────────────────────────────────────

_MOCK_CHAT = (
    "👋 **CareerLaunch AI Mentor** is running in **demo mode** "
    "(Gemini API key not configured).\n\n"
    "Once you add a real `GEMINI_API_KEY` to `backend/.env`, I'll give you "
    "personalised career advice, resume tips, and interview coaching.\n\n"
    "For now, here are some quick tips:\n"
    "- **Tailor your resume** to each job description.\n"
    "- **Quantify achievements** wherever possible.\n"
    "- **Practice STAR-format answers** for behavioural interviews.\n"
    "- **Update your LinkedIn** to match your resume.\n"
)

_MOCK_ANALYSIS = {
    "ats_score": 72,
    "extracted_skills": ["Python", "JavaScript", "React", "SQL", "Git"],
    "missing_skills": ["Docker", "Kubernetes", "AWS"],
    "contact_info": {"name": "", "email": "", "phone": "", "linkedin": "", "github": ""},
    "education": [],
    "experience_years": None,
    "strengths": [
        "Clear section headings",
        "Relevant technical skills listed",
        "Concise bullet points",
    ],
    "weaknesses": [
        "Missing quantified achievements",
        "No GitHub / portfolio link",
        "Summary section absent",
    ],
    "suggestions": [
        {
            "category": "Impact",
            "issue": "Bullet points describe duties, not results",
            "fix": "Add numbers — e.g. 'Reduced load time by 40%'",
        },
        {
            "category": "Keywords",
            "issue": "Missing cloud/DevOps keywords",
            "fix": "Add Docker, CI/CD, or AWS if you have any experience",
        },
        {
            "category": "Format",
            "issue": "File is not ATS-parseable PDF",
            "fix": "Export as a single-column, text-based PDF",
        },
    ],
    "keyword_density": 0.42,
    "sections_found": ["Experience", "Education", "Skills"],
    "sections_missing": ["Summary", "Projects", "Certifications"],
    "_mock": True,
}

_MOCK_COMPANY = {
    "overview": (
        "This is a mock company overview — add a real Gemini API key to get "
        "AI-generated insights about any company."
    ),
    "industry": "Technology",
    "founded": None,
    "headquarters": "Unknown",
    "size": "Unknown",
    "culture_highlights": [
        "Mock culture highlight 1",
        "Mock culture highlight 2",
    ],
    "tech_stack": ["Python", "React", "PostgreSQL"],
    "hiring_process": [
        "Step 1: Online application",
        "Step 2: Technical screen",
        "Step 3: Onsite / virtual interviews",
        "Step 4: Offer",
    ],
    "interview_tips": [
        "Research the company's products before the interview.",
        "Prepare 2–3 examples using the STAR method.",
    ],
    "pros": ["Good learning opportunities"],
    "cons": ["Limited information available in mock mode"],
    "_mock": True,
}


# ─── Mentor system prompt ─────────────────────────────────────────────────────

MENTOR_SYSTEM = """You are CareerLaunch AI Mentor — an expert career advisor specialising in:
- Resume writing and ATS optimisation
- Job interview preparation (technical + behavioural)
- Career planning and transitions
- Skill gap analysis and learning paths
- LinkedIn and personal branding
- Salary negotiation
- Platform usage help (CareerLaunch AI features)

Tone: Professional yet friendly. Concise but thorough. Use bullet points for lists.
Always tailor advice to the user's context when provided.
If asked something outside career topics, politely redirect.
"""


# ─── Resume Analyzer prompt ───────────────────────────────────────────────────

RESUME_SYSTEM = """You are an expert ATS (Applicant Tracking System) resume analyser.
Analyse the provided resume text and return a JSON object with exactly this structure:
{
  "ats_score": <integer 0-100>,
  "extracted_skills": ["skill1", "skill2", ...],
  "missing_skills": ["skill1", ...],
  "contact_info": {"name": "", "email": "", "phone": "", "linkedin": "", "github": ""},
  "education": [{"degree": "", "institution": "", "year": ""}],
  "experience_years": <integer or null>,
  "strengths": ["point1", "point2", ...],
  "weaknesses": ["point1", ...],
  "suggestions": [
    {"category": "Format", "issue": "...", "fix": "..."},
    ...
  ],
  "keyword_density": <float 0-1>,
  "sections_found": ["Summary", "Experience", ...],
  "sections_missing": ["Objective", ...]
}
Return ONLY valid JSON, no markdown fences.
"""

COMPANY_SYSTEM = """You are a company research assistant. When given a company name, return a JSON object:
{
  "overview": "<2-3 sentences>",
  "industry": "<string>",
  "founded": "<year or null>",
  "headquarters": "<city, country>",
  "size": "<e.g. 1000-5000 employees>",
  "culture_highlights": ["point1", "point2", "point3"],
  "tech_stack": ["tech1", "tech2", ...],
  "hiring_process": ["Step 1: ...", "Step 2: ...", ...],
  "interview_tips": ["tip1", "tip2", ...],
  "pros": ["pro1", ...],
  "cons": ["con1", ...]
}
Return ONLY valid JSON, no markdown.
"""


def _clean_json(raw: str) -> dict:
    raw = re.sub(r"^```json\s*", "", raw.strip())
    raw = re.sub(r"\s*```$", "", raw)
    return json.loads(raw)


# ─── Public API ───────────────────────────────────────────────────────────────

async def chat_with_mentor(
    messages: list[dict],
    user_context: Optional[dict] = None,
) -> str:
    genai = _get_genai()
    if genai is None:
        return _MOCK_CHAT

    model = genai.GenerativeModel(
        "gemini-1.5-flash",
        system_instruction=MENTOR_SYSTEM,
    )

    context_block = ""
    if user_context:
        parts = []
        if user_context.get("full_name"):
            parts.append(f"User's name: {user_context['full_name']}")
        if user_context.get("experience_level"):
            parts.append(f"Experience level: {user_context['experience_level']}")
        if user_context.get("skills"):
            parts.append(f"Skills: {', '.join(user_context['skills'][:15])}")
        if user_context.get("preferred_roles"):
            parts.append(f"Target roles: {', '.join(user_context['preferred_roles'][:5])}")
        if parts:
            context_block = "[User context]\n" + "\n".join(parts) + "\n\n"

    history = [
        {"role": "user" if m["role"] == "user" else "model", "parts": [m["content"]]}
        for m in messages[:-1]
    ]
    chat = model.start_chat(history=history)
    last_msg = messages[-1]["content"] if messages else ""
    full_msg  = context_block + last_msg if (context_block and not history) else last_msg

    response = await chat.send_message_async(full_msg)
    return response.text


async def analyse_resume(text: str, target_role: str = "") -> dict:
    genai = _get_genai()
    if genai is None:
        return dict(_MOCK_ANALYSIS)

    model = genai.GenerativeModel("gemini-1.5-flash", system_instruction=RESUME_SYSTEM)
    prompt = f"Target role (optional): {target_role}\n\nResume text:\n{text[:6000]}"
    try:
        response = await model.generate_content_async(prompt)
        return _clean_json(response.text)
    except json.JSONDecodeError:
        return {"error": "Failed to parse analysis", "raw": response.text[:500]}


async def get_company_insights(company_name: str) -> dict:
    genai = _get_genai()
    if genai is None:
        result = dict(_MOCK_COMPANY)
        result["overview"] = (
            f"Mock overview for **{company_name}**. "
            "Add a real Gemini API key to get AI-generated insights."
        )
        return result

    model = genai.GenerativeModel("gemini-1.5-flash", system_instruction=COMPANY_SYSTEM)
    try:
        response = await model.generate_content_async(f"Company: {company_name}")
        return _clean_json(response.text)
    except json.JSONDecodeError:
        result = dict(_MOCK_COMPANY)
        result["overview"] = response.text[:300]
        result["_parse_error"] = True
        return result
