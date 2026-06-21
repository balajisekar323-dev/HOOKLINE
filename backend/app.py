"""
AI Caption & Hook Generator — Flask API.

Endpoints:
    GET    /api/health
    POST   /api/analyze                  multipart/form-data { video }
    POST   /api/regenerate/hooks         json { id }
    POST   /api/regenerate/captions      json { id }
    GET    /api/history
    GET    /api/history/<id>
    DELETE /api/history/<id>
    GET    /api/video/<id>               streams the stored video back (for history preview)
"""

import mimetypes
import os
import traceback
import uuid
from pathlib import Path

from dotenv import load_dotenv

# Load backend/.env (if present) before any module reads os.environ.
load_dotenv()

from flask import Flask, jsonify, request, send_from_directory
from flask_cors import CORS
from werkzeug.utils import secure_filename

import storage
from config import Config
from gemini_service import GeminiError, analyze_video, regenerate_captions, regenerate_hooks


def create_app() -> Flask:
    app = Flask(__name__)
    app.config["MAX_CONTENT_LENGTH"] = Config.MAX_CONTENT_LENGTH

    origins = "*" if Config.CORS_ORIGINS.strip() == "*" else [
        o.strip() for o in Config.CORS_ORIGINS.split(",") if o.strip()
    ]
    CORS(app, resources={r"/api/*": {"origins": origins}})

    Config.ensure_dirs()
    storage.init_db()

    config_problems = Config.validate()

    # ---------------------------------------------------------------- utils

    def is_allowed_video(filename: str, mime_type: str | None) -> bool:
        ext = Path(filename).suffix.lower()
        if ext in Config.ALLOWED_EXTENSIONS:
            return True
        if mime_type and mime_type.startswith(Config.ALLOWED_MIME_PREFIXES):
            return True
        return False

    def error_response(message: str, status: int = 400, **extra):
        payload = {"error": message}
        payload.update(extra)
        return jsonify(payload), status

    def prune_old_videos() -> None:
        """Keep disk usage bounded by deleting video files for the oldest
        history entries beyond MAX_HISTORY_VIDEOS (the DB rows are kept)."""
        try:
            overflow = storage.oldest_entries_beyond_limit(Config.MAX_HISTORY_VIDEOS)
            for entry in overflow:
                video_path = Config.UPLOAD_DIR / entry["stored_filename"]
                if video_path.exists():
                    video_path.unlink(missing_ok=True)
        except Exception:
            pass

    # --------------------------------------------------------------- routes

    @app.get("/api/health")
    def health():
        return jsonify(
            {
                "status": "ok" if not config_problems else "misconfigured",
                "problems": config_problems,
                "model": Config.GEMINI_MODEL,
            }
        )

    @app.post("/api/analyze")
    def analyze():
        if config_problems:
            return error_response("; ".join(config_problems), status=500)

        if "video" not in request.files:
            return error_response("No video file provided. Attach it under the 'video' field.")

        file = request.files["video"]
        if file.filename == "":
            return error_response("No video file selected.")

        mime_type = file.mimetype or mimetypes.guess_type(file.filename)[0] or "video/mp4"
        if not is_allowed_video(file.filename, mime_type):
            return error_response(
                "Unsupported file type. Please upload a video file "
                f"({', '.join(sorted(Config.ALLOWED_EXTENSIONS))})."
            )

        original_filename = secure_filename(file.filename) or "upload.mp4"
        stored_filename = f"{uuid.uuid4().hex}_{original_filename}"
        stored_path = Config.UPLOAD_DIR / stored_filename

        try:
            file.save(stored_path)
        except Exception as exc:
            return error_response(f"Failed to save uploaded file: {exc}", status=500)

        try:
            result = analyze_video(str(stored_path), mime_type)
        except GeminiError as exc:
            stored_path.unlink(missing_ok=True)
            return error_response(str(exc), status=502)
        except Exception as exc:
            traceback.print_exc()
            stored_path.unlink(missing_ok=True)
            return error_response(f"Unexpected server error: {exc}", status=500)

        entry = storage.create_entry(
            original_filename=original_filename,
            stored_filename=stored_filename,
            mime_type=mime_type,
            result=result,
        )
        prune_old_videos()

        return jsonify({"id": entry["id"], "result": _entry_to_result(entry)})

    @app.post("/api/regenerate/hooks")
    def regenerate_hooks_route():
        if config_problems:
            return error_response("; ".join(config_problems), status=500)

        body = request.get_json(silent=True) or {}
        entry_id = body.get("id")
        if not entry_id:
            return error_response("Missing 'id' in request body.")

        entry = storage.get_entry(entry_id)
        if not entry:
            return error_response("History entry not found.", status=404)

        video_path = Config.UPLOAD_DIR / entry["stored_filename"]
        if not video_path.exists():
            return error_response(
                "The original video for this entry is no longer available on the "
                "server, so it can't be re-analyzed. Please upload it again.",
                status=410,
            )

        try:
            new_hooks = regenerate_hooks(str(video_path), entry["mime_type"], entry["hooks"])
        except GeminiError as exc:
            return error_response(str(exc), status=502)
        except Exception as exc:
            traceback.print_exc()
            return error_response(f"Unexpected server error: {exc}", status=500)

        updated = storage.update_entry_fields(entry_id, {"hooks": new_hooks})
        return jsonify({"id": entry_id, "hooks": updated["hooks"]})

    @app.post("/api/regenerate/captions")
    def regenerate_captions_route():
        if config_problems:
            return error_response("; ".join(config_problems), status=500)

        body = request.get_json(silent=True) or {}
        entry_id = body.get("id")
        if not entry_id:
            return error_response("Missing 'id' in request body.")

        entry = storage.get_entry(entry_id)
        if not entry:
            return error_response("History entry not found.", status=404)

        video_path = Config.UPLOAD_DIR / entry["stored_filename"]
        if not video_path.exists():
            return error_response(
                "The original video for this entry is no longer available on the "
                "server, so it can't be re-analyzed. Please upload it again.",
                status=410,
            )

        try:
            new_captions = regenerate_captions(str(video_path), entry["mime_type"], entry["captions"])
        except GeminiError as exc:
            return error_response(str(exc), status=502)
        except Exception as exc:
            traceback.print_exc()
            return error_response(f"Unexpected server error: {exc}", status=500)

        updated = storage.update_entry_fields(entry_id, {"captions": new_captions})
        return jsonify({"id": entry_id, "captions": updated["captions"]})

    @app.get("/api/history")
    def history_list():
        entries = storage.list_entries()
        return jsonify({"history": [_entry_to_summary(e) for e in entries]})

    @app.get("/api/history/<entry_id>")
    def history_detail(entry_id):
        entry = storage.get_entry(entry_id)
        if not entry:
            return error_response("History entry not found.", status=404)
        return jsonify(_entry_to_summary(entry, full=True))

    @app.delete("/api/history/<entry_id>")
    def history_delete(entry_id):
        entry = storage.get_entry(entry_id)
        if not entry:
            return error_response("History entry not found.", status=404)

        video_path = Config.UPLOAD_DIR / entry["stored_filename"]
        video_path.unlink(missing_ok=True)
        storage.delete_entry(entry_id)
        return jsonify({"deleted": True, "id": entry_id})

    @app.get("/api/video/<entry_id>")
    def serve_video(entry_id):
        entry = storage.get_entry(entry_id)
        if not entry:
            return error_response("History entry not found.", status=404)
        video_path = Config.UPLOAD_DIR / entry["stored_filename"]
        if not video_path.exists():
            return error_response("Video file is no longer available on the server.", status=404)
        return send_from_directory(Config.UPLOAD_DIR, entry["stored_filename"], conditional=True)

    # ------------------------------------------------------------- errors

    @app.errorhandler(413)
    def too_large(_e):
        return error_response(
            f"File too large. Maximum upload size is {Config.MAX_CONTENT_LENGTH_MB} MB.",
            status=413,
        )

    @app.errorhandler(404)
    def not_found(_e):
        return error_response("Not found.", status=404)

    @app.errorhandler(500)
    def server_error(_e):
        return error_response("Internal server error.", status=500)

    return app


def _entry_to_result(entry: dict) -> dict:
    return {
        "language": entry["language"],
        "category": entry["category"],
        "summary": entry["summary"],
        "target_audience": entry["target_audience"],
        "hooks": entry["hooks"],
        "captions": entry["captions"],
        "hashtags": entry["hashtags"],
    }


def _entry_to_summary(entry: dict, full: bool = False) -> dict:
    base = {
        "id": entry["id"],
        "original_filename": entry["original_filename"],
        "created_at": entry["created_at"],
        "updated_at": entry["updated_at"],
        "language": entry["language"],
        "category": entry["category"],
        "summary": entry["summary"],
    }
    if full:
        base.update(
            {
                "target_audience": entry["target_audience"],
                "hooks": entry["hooks"],
                "captions": entry["captions"],
                "hashtags": entry["hashtags"],
            }
        )
    return base


app = create_app()

if __name__ == "__main__":
    app.run(host=Config.HOST, port=Config.PORT, debug=Config.DEBUG)
