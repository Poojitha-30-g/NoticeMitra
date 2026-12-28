
"""SQLite storage for saved notices."""
import json
import os
import sqlite3
from datetime import datetime, timezone

DEFAULT_DB = os.path.join(os.path.dirname(os.path.dirname(__file__)), "data", "notices.db")


def _db_path():
    return os.environ.get("NOTICE_MITRA_DB_PATH", DEFAULT_DB)


def _connect():
    os.makedirs(os.path.dirname(_db_path()), exist_ok=True)
    connection = sqlite3.connect(_db_path())
    connection.row_factory = sqlite3.Row
    return connection


def init_db():
    with _connect() as connection:
        connection.execute("""
            CREATE TABLE IF NOT EXISTS notices (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                category TEXT,
                deadline TEXT,
                urgency TEXT,
                department TEXT,
                venue TEXT,
                eligibility TEXT,
                required_action TEXT,
                summary TEXT,
                actions_json TEXT,
                source_text TEXT NOT NULL,
                created_at TEXT NOT NULL,
                content_hash TEXT UNIQUE NOT NULL
            )
        """)


def _as_dict(row):
    item = dict(row)
    item["actions"] = json.loads(item.pop("actions_json") or "[]")
    return item


def list_notices():
    with _connect() as connection:
        rows = connection.execute("""
            SELECT * FROM notices
            ORDER BY CASE WHEN deadline IS NULL OR deadline = '' THEN 1 ELSE 0 END,
                     deadline ASC, created_at DESC
        """).fetchall()
    return [_as_dict(row) for row in rows]


def get_notice(notice_id):
    with _connect() as connection:
        row = connection.execute("SELECT * FROM notices WHERE id = ?", (notice_id,)).fetchone()
    return _as_dict(row) if row else None


def save_notice(analysis, source_text):
    import hashlib
    content_hash = hashlib.sha256(source_text.strip().encode("utf-8")).hexdigest()
    with _connect() as connection:
        existing = connection.execute("SELECT * FROM notices WHERE content_hash = ?", (content_hash,)).fetchone()
        if existing:
            return _as_dict(existing), False
        cursor = connection.execute("""
            INSERT INTO notices (
                title, category, deadline, urgency, department, venue, eligibility,
                required_action, summary, actions_json, source_text, created_at, content_hash
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            analysis.get("title"), analysis.get("category"), analysis.get("deadline"),
            analysis.get("urgency"), analysis.get("department"), analysis.get("venue"),
            analysis.get("eligibility"), analysis.get("required_action"), analysis.get("summary"),
            json.dumps(analysis.get("actions", []), ensure_ascii=False), source_text,
            datetime.now(timezone.utc).isoformat(timespec="seconds"), content_hash
        ))
        notice_id = cursor.lastrowid
        row = connection.execute("SELECT * FROM notices WHERE id = ?", (notice_id,)).fetchone()
    return _as_dict(row), True


def delete_notice(notice_id):
    with _connect() as connection:
        cursor = connection.execute("DELETE FROM notices WHERE id = ?", (notice_id,))
        return cursor.rowcount > 0
