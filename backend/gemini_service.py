"""
Gemini AI integration.

Uses the unified `google-genai` SDK (the official replacement for the
deprecated `google-generativeai` package). A video is uploaded to the
Gemini Files API, the SDK polls until it finishes processing, and then
we ask the model to return strict JSON matching our schema.
"""

import json
import re
import time

from google import genai
from google.genai import types
from google.genai.errors import APIError, ClientError

from config import Config

_client: genai.Client | None = None


class GeminiError(Exception):
    """Raised for any Gemini-related failure that should surface as an API error."""


def get_client() -> genai.Client:
    global _client
    if _client is None:
        if not Config.GEMINI_API_KEY:
            raise GeminiError("GEMINI_API_KEY is not configured on the server.")
        _client = genai.Client(api_key=Config.GEMINI_API_KEY)
    return _client


SYSTEM_INSTRUCTION = (
    "You are an expert short-form video strategist and social media copywriter. "
    "You analyze raw video footage (visuals, on-screen text, and spoken audio) and "
    "produce scroll-stopping, platform-ready copy for TikTok, Instagram Reels, and "
    "YouTube Shorts. You always respond with a single valid JSON object and nothing "
    "else: no markdown code fences, no commentary, no trailing text."
)

JSON_SCHEMA_HINT = """
Respond with ONLY a single JSON object in exactly this shape (no markdown fences):

{
  "language": "Primary spoken/detected language as a plain English name (e.g. 'English'). If there is no speech, infer from on-screen text, or use 'No spoken audio'.",
  "category": "A concise content niche/category, e.g. 'Fitness & Wellness', 'Tech Review', 'Comedy Skit', 'Travel Vlog'.",
  "summary": "A clear 2-4 sentence summary of what actually happens in the video.",
  "target_audience": "1-2 sentences describing the ideal viewer/demographic for this content.",
  "hooks": ["Exactly 10 short, scroll-stopping opening lines (the first 1-3 seconds of a video/caption) that create curiosity or tension. Each under 110 characters."],
  "captions": {
    "engaging": ["Exactly 10 engaging social captions, 1-3 sentences each, conversational tone, light emoji use where natural."],
    "short": ["Exactly 3 punchy short captions, each under 60 characters."],
    "long": ["Exactly 3 longer storytelling captions, 3-5 sentences each, ending with a call to action."]
  },
  "hashtags": ["Exactly 10 relevant hashtags, each starting with #, mixing broad-reach and niche-specific tags, no spaces."]
}

Rules:
- Output strictly valid JSON. Do not wrap it in markdown or add any prose before/after it.
- All arrays must contain exactly the number of items requested.
- Tailor everything to the actual content of the video, not generic placeholders.
"""

HOOKS_ONLY_SCHEMA_HINT = """
Respond with ONLY a single JSON object in exactly this shape (no markdown fences):

{
  "hooks": ["Exactly 10 NEW scroll-stopping opening lines for this video, each under 110 characters."]
}

Make these meaningfully different in angle/wording from any hooks listed as "already used" below.
Output strictly valid JSON, nothing else.
"""

CAPTIONS_ONLY_SCHEMA_HINT = """
Respond with ONLY a single JSON object in exactly this shape (no markdown fences):

{
  "captions": {
    "engaging": ["Exactly 10 engaging social captions, 1-3 sentences each, light emoji use where natural."],
    "short": ["Exactly 3 punchy short captions, each under 60 characters."],
    "long": ["Exactly 3 longer storytelling captions, 3-5 sentences each, ending with a call to action."]
  }
}

Make these meaningfully different in angle/wording from any captions listed as "already used" below.
Output strictly valid JSON, nothing else.
"""


def _upload_and_wait(path: str, mime_type: str):
    client = get_client()
    try:
        video_file = client.files.upload(file=path, config={"mime_type": mime_type})
    except (ClientError, APIError) as exc:
        raise GeminiError(f"Failed to upload video to Gemini: {exc}") from exc

    # Video files are processed asynchronously by the Files API; poll until ready.
    elapsed = 0
    poll_interval = 2
    timeout_seconds = 300
    while video_file.state.name == "PROCESSING":
        if elapsed >= timeout_seconds:
            raise GeminiError("Timed out waiting for Gemini to finish processing the video.")
        time.sleep(poll_interval)
        elapsed += poll_interval
        video_file = client.files.get(name=video_file.name)

    if video_file.state.name == "FAILED":
        raise GeminiError("Gemini failed to process this video file.")

    return video_file


def _extract_json(text: str) -> dict:
    """Best-effort extraction of a JSON object from a model response."""
    text = text.strip()
    # Strip markdown fences if the model added them despite instructions.
    text = re.sub(r"^```(?:json)?\s*", "", text)
    text = re.sub(r"\s*```$", "", text)
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        pass

    # Fall back to grabbing the first {...} block.
    match = re.search(r"\{.*\}", text, re.DOTALL)
    if match:
        try:
            return json.loads(match.group(0))
        except json.JSONDecodeError as exc:
            raise GeminiError(f"Gemini returned malformed JSON: {exc}") from exc

    raise GeminiError("Gemini response did not contain valid JSON.")


def _generate(parts: list, response_hint: str) -> dict:
    client = get_client()
    try:
        response = client.models.generate_content(
            model=Config.GEMINI_MODEL,
            contents=parts,
            config=types.GenerateContentConfig(
                system_instruction=SYSTEM_INSTRUCTION,
                response_mime_type="application/json",
                temperature=0.9,
            ),
        )
    except (ClientError, APIError) as exc:
        raise GeminiError(f"Gemini request failed: {exc}") from exc

    if not response.text:
        raise GeminiError("Gemini returned an empty response.")

    return _extract_json(response.text)


def _normalize_full_result(data: dict) -> dict:
    captions = data.get("captions") or {}
    return {
        "language": str(data.get("language", "")).strip(),
        "category": str(data.get("category", "")).strip(),
        "summary": str(data.get("summary", "")).strip(),
        "target_audience": str(data.get("target_audience", "")).strip(),
        "hooks": list(data.get("hooks", []))[:10],
        "captions": {
            "engaging": list(captions.get("engaging", []))[:10],
            "short": list(captions.get("short", []))[:3],
            "long": list(captions.get("long", []))[:3],
        },
        "hashtags": list(data.get("hashtags", []))[:10],
    }


def analyze_video(path: str, mime_type: str) -> dict:
    """Full analysis: language, category, summary, audience, hooks, captions, hashtags."""
    video_file = _upload_and_wait(path, mime_type)
    try:
        data = _generate([video_file, JSON_SCHEMA_HINT], JSON_SCHEMA_HINT)
        return _normalize_full_result(data)
    finally:
        try:
            client = get_client()
            client.files.delete(name=video_file.name)
        except Exception:
            pass  # Best-effort cleanup; Gemini also auto-expires files after 48h.


def regenerate_hooks(path: str, mime_type: str, existing_hooks: list[str]) -> list[str]:
    video_file = _upload_and_wait(path, mime_type)
    try:
        existing_block = "\n".join(f"- {h}" for h in existing_hooks) or "(none yet)"
        prompt = f"{HOOKS_ONLY_SCHEMA_HINT}\n\nAlready used hooks (avoid repeating these):\n{existing_block}"
        data = _generate([video_file, prompt], HOOKS_ONLY_SCHEMA_HINT)
        return list(data.get("hooks", []))[:10]
    finally:
        try:
            client = get_client()
            client.files.delete(name=video_file.name)
        except Exception:
            pass


def regenerate_captions(path: str, mime_type: str, existing_captions: dict) -> dict:
    video_file = _upload_and_wait(path, mime_type)
    try:
        flat_existing = []
        for group in ("engaging", "short", "long"):
            flat_existing.extend(existing_captions.get(group, []))
        existing_block = "\n".join(f"- {c}" for c in flat_existing) or "(none yet)"
        prompt = f"{CAPTIONS_ONLY_SCHEMA_HINT}\n\nAlready used captions (avoid repeating these):\n{existing_block}"
        data = _generate([video_file, prompt], CAPTIONS_ONLY_SCHEMA_HINT)
        captions = data.get("captions", {})
        return {
            "engaging": list(captions.get("engaging", []))[:10],
            "short": list(captions.get("short", []))[:3],
            "long": list(captions.get("long", []))[:3],
        }
    finally:
        try:
            client = get_client()
            client.files.delete(name=video_file.name)
        except Exception:
            pass
