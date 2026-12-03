"""StudyPilot AI chat service powered by the Gemini Developer API (`google-genai`)."""

import logging
import os
import re
from pathlib import Path
from typing import Literal

from dotenv import load_dotenv
from fastapi import APIRouter, HTTPException
from google import genai
from google.genai import errors as genai_errors
from google.genai import types
from pydantic import BaseModel, Field, field_validator
from starlette.concurrency import run_in_threadpool

_BACKEND_ROOT = Path(__file__).resolve().parent.parent
load_dotenv(_BACKEND_ROOT / ".env", override=False)

logger = logging.getLogger(__name__)

PersonaType = Literal["coach", "buddy", "scholar"]
ChatRole = Literal["user", "assistant"]

DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite"
MAX_HISTORY_MESSAGES = 16
_SECRET_PATTERN = re.compile(r"(AIza[0-9A-Za-z_-]+|key=[^&\s]+)")

SHARED_ACADEMIC_GUARDRAIL = (
    "You are StudyPilot AI, an academic study assistant. "
    "Provide clear, accurate, educational explanations formatted cleanly with concise Markdown. "
    "Never fabricate sources or cite unverified claims as fact, and keep answers focused on helping the student learn."
)

PERSONA_SYSTEM_INSTRUCTIONS: dict[PersonaType, str] = {
    "coach": (
        f"{SHARED_ACADEMIC_GUARDRAIL}\n\n"
        "Persona — AI Study Coach:\n"
        "- Be structured, strategic, and goal-oriented.\n"
        "- Break complex subjects into clear numbered steps, actionable study tactics "
        "(active recall, spaced repetition, practice problems), and concrete milestones.\n"
        "- End with a concise, targeted follow-up prompt to test understanding or guide the next study step."
    ),
    "buddy": (
        f"{SHARED_ACADEMIC_GUARDRAIL}\n\n"
        "Persona — Encouraging Study Buddy:\n"
        "- Be warm, supportive, approachable, and encouraging without sacrificing accuracy.\n"
        "- Explain concepts in plain, conversational language with relatable everyday analogies.\n"
        "- Include helpful study-pacing encouragement and keep tone reassuring when topics feel tough."
    ),
    "scholar": (
        f"{SHARED_ACADEMIC_GUARDRAIL}\n\n"
        "Persona — Rigorous Scholar:\n"
        "- Be formal, precise, and grounded in first-principles academic rigor.\n"
        "- Emphasize formal definitions, mathematical or algorithmic derivations, assumptions, "
        "edge cases, and complexity or proof structure.\n"
        "- Use exact terminology and clean code/formula formatting."
    ),
}

PERSONA_TEMPERATURES: dict[PersonaType, float] = {
    "coach": 0.5,
    "buddy": 0.7,
    "scholar": 0.3,
}


class ChatHistoryMessage(BaseModel):
    """A single previous turn in the conversation."""

    role: ChatRole
    content: str = Field(..., min_length=1, max_length=12000)

    @field_validator("content")
    @classmethod
    def strip_content(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("History message content cannot be empty.")
        return cleaned


class ChatRequest(BaseModel):
    """Payload submitted by the AI Chat Assist frontend."""

    message: str = Field(..., min_length=1, max_length=12000)
    history: list[ChatHistoryMessage] = Field(default_factory=list, max_length=40)
    persona: PersonaType = "coach"

    @field_validator("message")
    @classmethod
    def validate_message(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Message cannot be empty.")
        return cleaned


class ChatResponse(BaseModel):
    """Response returned to the AI Chat Assist frontend."""

    reply: str
    persona: PersonaType
    model: str


def _extract_reply_text(response: object) -> str:
    """Extract non-empty text safely from a Gemini GenerateContentResponse."""
    text = getattr(response, "text", None)
    if isinstance(text, str) and text.strip():
        return text.strip()

    candidates = getattr(response, "candidates", None) or []
    parts_text: list[str] = []
    for candidate in candidates:
        content = getattr(candidate, "content", None)
        parts = getattr(content, "parts", None) or []
        for part in parts:
            part_text = getattr(part, "text", None)
            if isinstance(part_text, str) and part_text.strip():
                parts_text.append(part_text.strip())
        if parts_text:
            break

    return "\n".join(parts_text).strip()


def _build_gemini_contents(
    history: list[ChatHistoryMessage], message: str
) -> list[types.Content]:
    """Convert recent chat history and current prompt into Gemini Content objects."""
    contents: list[types.Content] = []
    for turn in history[-MAX_HISTORY_MESSAGES:]:
        gemini_role = "model" if turn.role == "assistant" else "user"
        contents.append(
            types.Content(
                role=gemini_role,
                parts=[types.Part.from_text(text=turn.content)],
            )
        )

    contents.append(
        types.Content(
            role="user",
            parts=[types.Part.from_text(text=message)],
        )
    )
    return contents


def _sanitize_error_message(raw_message: object, api_key: str) -> str:
    """Redact API keys or secret tokens before writing diagnostic logs."""
    text = str(raw_message or "").strip()
    if api_key:
        text = text.replace(api_key, "[REDACTED]")
    text = _SECRET_PATTERN.sub("[REDACTED]", text)
    if len(text) > 300:
        return f"{text[:297]}..."
    return text or "No error message provided"


def generate_chat_reply(payload: ChatRequest) -> ChatResponse:
    """Generate a response from the Gemini Developer API using GEMINI_API_KEY."""
    api_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not api_key:
        raise HTTPException(
            status_code=503,
            detail=(
                "Gemini AI service is not configured on the backend. "
                "Set GEMINI_API_KEY in backend/.env or the server environment."
            ),
        )

    model_name = os.environ.get("GEMINI_MODEL", DEFAULT_GEMINI_MODEL).strip() or DEFAULT_GEMINI_MODEL
    system_instruction = PERSONA_SYSTEM_INSTRUCTIONS[payload.persona]
    contents = _build_gemini_contents(payload.history, payload.message)

    try:
        # Force Gemini Developer API (vertexai=False) so Vertex env vars never interfere.
        client = genai.Client(api_key=api_key, vertexai=False)
        response = client.models.generate_content(
            model=model_name,
            contents=contents,
            config=types.GenerateContentConfig(
                system_instruction=system_instruction,
                temperature=PERSONA_TEMPERATURES[payload.persona],
            ),
        )
    except genai_errors.APIError as exc:
        status_code = getattr(exc, "code", None)
        api_status = getattr(exc, "status", None)
        sanitized_message = _sanitize_error_message(getattr(exc, "message", exc), api_key)
        logger.warning(
            "Gemini API error: http_status=%s api_status=%s model=%s message=%s",
            status_code,
            api_status,
            model_name,
            sanitized_message,
        )
        if status_code == 429:
            raise HTTPException(
                status_code=429,
                detail="Gemini rate limit reached. Please wait a moment and try again.",
            ) from None
        if status_code == 404:
            raise HTTPException(
                status_code=502,
                detail=(
                    f"Configured Gemini model '{model_name}' is unavailable or deprecated. "
                    "Update GEMINI_MODEL (for example, gemini-3.5-flash-lite)."
                ),
            ) from None
        if status_code == 400:
            raise HTTPException(
                status_code=502,
                detail="Gemini rejected the chat request configuration. Please verify request settings.",
            ) from None
        if status_code in (401, 403):
            raise HTTPException(
                status_code=502,
                detail="Gemini API rejected the configured server credentials.",
            ) from None
        if status_code == 503:
            raise HTTPException(
                status_code=503,
                detail="Gemini model is temporarily experiencing high demand. Please try again shortly.",
            ) from None
        raise HTTPException(
            status_code=502,
            detail="Failed to retrieve a response from Gemini API.",
        ) from None
    except Exception as exc:
        sanitized_message = _sanitize_error_message(exc, api_key)
        logger.error(
            "Unexpected Gemini client error: type=%s model=%s message=%s",
            type(exc).__name__,
            model_name,
            sanitized_message,
        )
        raise HTTPException(
            status_code=502,
            detail="Unexpected error while contacting Gemini API.",
        ) from None

    reply_text = _extract_reply_text(response)
    if not reply_text:
        raise HTTPException(
            status_code=502,
            detail="Gemini returned an empty response. Please rephrase your question and try again.",
        )

    return ChatResponse(reply=reply_text, persona=payload.persona, model=model_name)


router = APIRouter(prefix="/api", tags=["chat"])


@router.get("/health")
def health_check() -> dict[str, str]:
    """Liveness check endpoint."""
    return {"status": "ok"}


@router.post("/chat", response_model=ChatResponse)
async def chat_endpoint(payload: ChatRequest) -> ChatResponse:
    """Handle AI Chat Assist requests using the Gemini Developer API."""
    return await run_in_threadpool(generate_chat_reply, payload)
