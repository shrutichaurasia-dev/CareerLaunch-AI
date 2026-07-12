"""
AI Career Mentor + Resume Analyzer routes.
"""
import io
import os
import uuid
import shutil
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional, List

from ..database import get_db
from ..models.user import User, UserProfile
from ..models.ai import ChatSession, ChatMessage, ResumeAnalysis
from ..core.security import get_current_user
from ..services.gemini import chat_with_mentor, analyse_resume
from ..config import get_settings

settings = get_settings()
router = APIRouter(prefix="/ai", tags=["AI"])


# ─── Schemas ──────────────────────────────────────────────────────────────────

class ChatMessageIn(BaseModel):
    content: str
    session_id: Optional[str] = None


class ChatHistoryMsg(BaseModel):
    role: str
    content: str


# ─── Career Mentor ────────────────────────────────────────────────────────────

@router.get("/chat/sessions")
def list_sessions(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    sessions = db.query(ChatSession).filter(
        ChatSession.user_id == current_user.id
    ).order_by(ChatSession.updated_at.desc()).limit(20).all()
    return [{"id": str(s.id), "title": s.title, "updated_at": s.updated_at.isoformat()} for s in sessions]


@router.get("/chat/sessions/{session_id}")
def get_session(
    session_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    session = db.query(ChatSession).filter(
        ChatSession.id == session_id,
        ChatSession.user_id == current_user.id,
    ).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    return {
        "id": str(session.id),
        "title": session.title,
        "messages": [{"role": m.role, "content": m.content, "created_at": m.created_at.isoformat()} for m in session.messages],
    }


@router.post("/chat")
async def send_message(
    payload: ChatMessageIn,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    # Get or create session
    session = None
    if payload.session_id:
        session = db.query(ChatSession).filter(
            ChatSession.id == payload.session_id,
            ChatSession.user_id == current_user.id,
        ).first()
    if not session:
        session = ChatSession(user_id=current_user.id, title=payload.content[:50])
        db.add(session)
        db.flush()

    # Persist user message
    db.add(ChatMessage(session_id=session.id, role="user", content=payload.content))

    # Build history for Gemini
    history = [
        {"role": m.role, "content": m.content}
        for m in session.messages
    ]
    history.append({"role": "user", "content": payload.content})

    # User context from profile
    profile = db.query(UserProfile).filter(UserProfile.user_id == current_user.id).first()
    user_context = None
    if profile:
        user_context = {
            "full_name": profile.full_name,
            "experience_level": profile.experience_level.value if profile.experience_level else None,
            "skills": profile.skills or [],
            "preferred_roles": profile.preferred_roles or [],
        }

    # Call Gemini
    reply = await chat_with_mentor(history, user_context)

    # Persist assistant reply
    db.add(ChatMessage(session_id=session.id, role="assistant", content=reply))

    # Update session title from first message
    if session.title == "New Conversation" or not session.title:
        session.title = payload.content[:60]

    db.commit()

    return {
        "session_id": str(session.id),
        "reply": reply,
    }


@router.delete("/chat/sessions/{session_id}", status_code=204)
def delete_session(
    session_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    session = db.query(ChatSession).filter(
        ChatSession.id == session_id,
        ChatSession.user_id == current_user.id,
    ).first()
    if session:
        db.delete(session)
        db.commit()


# ─── Resume Analyzer ──────────────────────────────────────────────────────────

@router.post("/resume/analyse")
async def analyse_resume_endpoint(
    file: UploadFile = File(...),
    target_role: str = Form(""),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if file.content_type not in {"application/pdf", "application/msword",
                                  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                                  "text/plain"}:
        raise HTTPException(status_code=400, detail="Only PDF, DOCX, or TXT files allowed")

    content = await file.read()

    # Extract text
    text = _extract_text(content, file.filename, file.content_type)
    if not text or len(text) < 50:
        raise HTTPException(status_code=422, detail="Could not extract text from file")

    result = await analyse_resume(text, target_role)

    # Persist analysis
    analysis = ResumeAnalysis(
        user_id=current_user.id,
        filename=file.filename,
        ats_score=result.get("ats_score"),
        extracted_skills=result.get("extracted_skills", []),
        missing_skills=result.get("missing_skills", []),
        suggestions=result.get("suggestions", []),
        raw_text_preview=text[:500],
        full_analysis=result,
    )
    db.add(analysis)
    db.commit()
    db.refresh(analysis)

    return {
        "analysis_id": str(analysis.id),
        "ats_score": analysis.ats_score,
        "extracted_skills": analysis.extracted_skills,
        "missing_skills": analysis.missing_skills,
        "suggestions": analysis.suggestions,
        "full": result,
    }


@router.get("/resume/history")
def get_resume_history(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    analyses = db.query(ResumeAnalysis).filter(
        ResumeAnalysis.user_id == current_user.id
    ).order_by(ResumeAnalysis.created_at.desc()).limit(10).all()
    return [
        {
            "id": str(a.id),
            "filename": a.filename,
            "ats_score": a.ats_score,
            "created_at": a.created_at.isoformat(),
        }
        for a in analyses
    ]


@router.get("/resume/analysis/{analysis_id}")
def get_analysis(
    analysis_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    a = db.query(ResumeAnalysis).filter(
        ResumeAnalysis.id == analysis_id,
        ResumeAnalysis.user_id == current_user.id,
    ).first()
    if not a:
        raise HTTPException(status_code=404, detail="Analysis not found")
    return {"full": a.full_analysis, "ats_score": a.ats_score, "created_at": a.created_at.isoformat()}


# ─── Text Extraction ──────────────────────────────────────────────────────────

def _extract_text(content: bytes, filename: str, content_type: str) -> str:
    """Basic text extraction — PDF via pdfplumber, DOCX via python-docx, TXT direct."""
    try:
        if content_type == "text/plain" or (filename or "").endswith(".txt"):
            return content.decode("utf-8", errors="ignore")

        if content_type == "application/pdf" or (filename or "").endswith(".pdf"):
            import pdfplumber, io as _io
            with pdfplumber.open(_io.BytesIO(content)) as pdf:
                return "\n".join(p.extract_text() or "" for p in pdf.pages)

        if "word" in content_type or (filename or "").endswith(".docx"):
            import docx, io as _io
            doc = docx.Document(_io.BytesIO(content))
            return "\n".join(p.text for p in doc.paragraphs)
    except Exception:
        pass
    # Fallback: raw decode
    return content.decode("utf-8", errors="ignore")
