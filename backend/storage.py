"""
Lightweight SQLite storage for analysis history.

SQLite is part of the Python standard library, so this keeps the project
dependency-free while still being a real database (not a flat JSON file)
that's safe for a single-process Flask app. Swap this module out for
Postgres/Mongo if you need multi-instance scaling.
"""

import json
import sqlite3
import threading
import uuid
from contextlib import contextmanager
from datetime import datetime, timezone

from config import Config

_lock = threading.Lock()


def _now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def init_db() -> None:
    Config.ensure_dirs()
    with _connect() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS history (
                id TEXT PRIMARY KEY,
                original_filename TEXT NOT NULL,
                stored_filename TEXT NOT NULL,
                mime_type TEXT,
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL,
                language TEXT,
                category TEXT,
                summary TEXT,
                target_audience TEXT,
                hooks TEXT,
                captions TEXT,
                hashtags TEXT
            )
            """
        )
        conn.commit()


@contextmanager
def _connect():
    conn = sqlite3.connect(Config.DATABASE_PATH)
    conn.row_factory = sqlite3.Row
    try:
        yield conn
    finally:
        conn.close()


def create_entry(original_filename: str, stored_filename: str, mime_type: str, result: dict) -> dict:
    entry_id = str(uuid.uuid4())
    now = _now_iso()
    with _lock, _connect() as conn:
        conn.execute(
            """
            INSERT INTO history (
                id, original_filename, stored_filename, mime_type,
                created_at, updated_at, language, category, summary,
                target_audience, hooks, captions, hashtags
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                entry_id,
                original_filename,
                stored_filename,
                mime_type,
                now,
                now,
                result.get("language", ""),
                result.get("category", ""),
                result.get("summary", ""),
                result.get("target_audience", ""),
                json.dumps(result.get("hooks", [])),
                json.dumps(result.get("captions", {})),
                json.dumps(result.get("hashtags", [])),
            ),
        )
        conn.commit()
    return get_entry(entry_id)


def update_entry_fields(entry_id: str, fields: dict) -> dict | None:
    """Partially update an entry, e.g. after regenerating hooks or captions."""
    if not fields:
        return get_entry(entry_id)

    columns = []
    values = []
    for key, value in fields.items():
        columns.append(f"{key} = ?")
        if key in ("hooks", "captions", "hashtags"):
            values.append(json.dumps(value))
        else:
            values.append(value)
    columns.append("updated_at = ?")
    values.append(_now_iso())
    values.append(entry_id)

    with _lock, _connect() as conn:
        conn.execute(f"UPDATE history SET {', '.join(columns)} WHERE id = ?", values)
        conn.commit()
    return get_entry(entry_id)


def get_entry(entry_id: str) -> dict | None:
    with _connect() as conn:
        row = conn.execute("SELECT * FROM history WHERE id = ?", (entry_id,)).fetchone()
    return _row_to_dict(row) if row else None


def list_entries(limit: int = 100) -> list[dict]:
    with _connect() as conn:
        rows = conn.execute(
            "SELECT * FROM history ORDER BY created_at DESC LIMIT ?", (limit,)
        ).fetchall()
    return [_row_to_dict(r) for r in rows]


def delete_entry(entry_id: str) -> bool:
    with _lock, _connect() as conn:
        cur = conn.execute("DELETE FROM history WHERE id = ?", (entry_id,))
        conn.commit()
        return cur.rowcount > 0


def oldest_entries_beyond_limit(limit: int) -> list[dict]:
    with _connect() as conn:
        rows = conn.execute(
            "SELECT * FROM history ORDER BY created_at DESC"
        ).fetchall()
    entries = [_row_to_dict(r) for r in rows]
    return entries[limit:]


def _row_to_dict(row: sqlite3.Row) -> dict:
    d = dict(row)
    d["hooks"] = json.loads(d.get("hooks") or "[]")
    d["captions"] = json.loads(d.get("captions") or "{}")
    d["hashtags"] = json.loads(d.get("hashtags") or "[]")
    return d
