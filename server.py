#!/usr/bin/env python3
"""Serve the Snakespeare static game and a same-origin daily leaderboard API."""

from __future__ import annotations

import argparse
import json
import re
import sqlite3
import sys
import threading
import time
from datetime import date
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse, parse_qs

ROOT = Path(__file__).resolve().parent
WEB = ROOT / "web"
DATA_DIR = ROOT / "data"
DB_PATH = DATA_DIR / "leaderboard.sqlite"
PUZZLES_PATH = WEB / "data.js"
ORIGIN = date(2024, 1, 1)
DATE_KEY_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$")
PLAYER_ID_RE = re.compile(r"^[A-Za-z0-9._:-]{8,80}$")
NAME_MAX = 24
TOP_N = 20
MAX_BODY = 8192

_db_lock = threading.Lock()
_puzzles = None


def load_puzzles():
    global _puzzles
    if _puzzles is not None:
        return _puzzles
    text = PUZZLES_PATH.read_text(encoding="utf-8")
    start = text.find("window.SNAKESPEARE_PUZZLES")
    if start < 0:
        raise RuntimeError("SNAKESPEARE_PUZZLES not found in data.js")
    bracket = text.find("[", start)
    puzzles, _ = json.JSONDecoder().raw_decode(text[bracket:])
    _puzzles = [p for p in puzzles if isinstance(p, dict) and p.get("word")]
    if not _puzzles:
        raise RuntimeError("no puzzles loaded")
    return _puzzles


def day_index_for(date_key: str) -> int:
    year, month, day = (int(part) for part in date_key.split("-"))
    return (date(year, month, day) - ORIGIN).days


def puzzle_for(date_key: str):
    puzzles = load_puzzles()
    index = day_index_for(date_key) % len(puzzles)
    return puzzles[index]


def max_daily_score(word: str) -> int:
    length = len(word)
    return int(length * 10 + (length // 3) * 3 + (length * 10) / 2 + 20)


def sanitize_name(raw) -> str:
    text = re.sub(r"[\x00-\x1F\x7F]", "", str(raw or "")).strip()
    text = re.sub(r"\s+", " ", text)
    if len(text) > NAME_MAX:
        text = text[:NAME_MAX].strip()
    return text


def connect():
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(DB_PATH, check_same_thread=False)
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS daily_scores (
          date_key TEXT NOT NULL,
          player_id TEXT NOT NULL,
          name TEXT NOT NULL,
          word TEXT NOT NULL,
          score INTEGER NOT NULL,
          won INTEGER NOT NULL,
          updated_at INTEGER NOT NULL,
          PRIMARY KEY (date_key, player_id)
        )
        """
    )
    conn.execute(
        "CREATE INDEX IF NOT EXISTS idx_daily_rank ON daily_scores (date_key, score DESC, updated_at ASC)"
    )
    conn.commit()
    return conn


DB = connect()


def json_response(handler, status, payload):
    body = json.dumps(payload).encode("utf-8")
    handler.send_response(status)
    handler.send_header("Content-Type", "application/json; charset=utf-8")
    handler.send_header("Content-Length", str(len(body)))
    handler.send_header("Cache-Control", "no-store")
    handler.end_headers()
    handler.wfile.write(body)


def read_json(handler):
    length = int(handler.headers.get("Content-Length") or 0)
    if length <= 0 or length > MAX_BODY:
        return None
    raw = handler.rfile.read(length)
    try:
        data = json.loads(raw.decode("utf-8"))
    except (UnicodeDecodeError, json.JSONDecodeError):
        return None
    return data if isinstance(data, dict) else None


def handle_get(date_key, player_id):
    if not DATE_KEY_RE.match(date_key or ""):
        return 400, {"error": "bad date"}
    try:
        puzzle_for(date_key)
    except ValueError:
        return 400, {"error": "bad date"}
    with _db_lock:
        rows = DB.execute(
            """
            SELECT player_id, name, score
            FROM daily_scores
            WHERE date_key = ?
            ORDER BY score DESC, updated_at ASC
            LIMIT ?
            """,
            (date_key, TOP_N),
        ).fetchall()
        you = None
        if player_id:
            you_row = DB.execute(
                """
                SELECT name, score, updated_at
                FROM daily_scores
                WHERE date_key = ? AND player_id = ?
                """,
                (date_key, player_id),
            ).fetchone()
            if you_row:
                name, score, updated_at = you_row
                rank = DB.execute(
                    """
                    SELECT COUNT(*) + 1
                    FROM daily_scores
                    WHERE date_key = ?
                      AND (score > ? OR (score = ? AND updated_at < ?))
                    """,
                    (date_key, score, score, updated_at),
                ).fetchone()[0]
                you = {"name": name, "score": score, "rank": rank}
    top = [
        {"rank": i + 1, "name": name, "score": score, "mine": pid == player_id}
        for i, (pid, name, score) in enumerate(rows)
    ]
    return 200, {"dateKey": date_key, "top": top, "you": you}


def handle_post(payload):
    date_key = str(payload.get("dateKey") or "")
    player_id = str(payload.get("playerId") or "")
    word = str(payload.get("word") or "").strip().lower()
    name = sanitize_name(payload.get("name"))
    try:
        score = int(payload.get("score"))
    except (TypeError, ValueError):
        return 400, {"error": "bad score"}
    won = 1 if payload.get("won") else 0
    if not DATE_KEY_RE.match(date_key) or not PLAYER_ID_RE.match(player_id) or not name:
        return 400, {"error": "bad fields"}
    if score < 0:
        return 400, {"error": "bad score"}
    try:
        puzzle = puzzle_for(date_key)
    except ValueError:
        return 400, {"error": "bad date"}
    expected = str(puzzle.get("word") or "").strip().lower()
    if word != expected:
        return 400, {"error": "bad word"}
    if score > max_daily_score(expected):
        return 400, {"error": "bad score"}
    now = int(time.time() * 1000)
    with _db_lock:
        existing = DB.execute(
            "SELECT score FROM daily_scores WHERE date_key = ? AND player_id = ?",
            (date_key, player_id),
        ).fetchone()
        if existing is None:
            DB.execute(
                """
                INSERT INTO daily_scores (date_key, player_id, name, word, score, won, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?)
                """,
                (date_key, player_id, name, expected, score, won, now),
            )
        elif score > existing[0] or (score == existing[0] and won):
            DB.execute(
                """
                UPDATE daily_scores
                SET name = ?, word = ?, score = ?, won = ?, updated_at = ?
                WHERE date_key = ? AND player_id = ?
                """,
                (name, expected, score, won, now, date_key, player_id),
            )
        else:
            DB.execute(
                "UPDATE daily_scores SET name = ? WHERE date_key = ? AND player_id = ?",
                (name, date_key, player_id),
            )
        DB.commit()
    return 200, {"ok": True}


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(WEB), **kwargs)

    def log_message(self, fmt, *args):
        sys.stderr.write("%s - %s\n" % (self.address_string(), fmt % args))

    def do_GET(self):
        parsed = urlparse(self.path)
        if parsed.path.rstrip("/") == "/api/daily":
            query = parse_qs(parsed.query)
            date_key = (query.get("date") or [""])[0]
            player_id = (query.get("playerId") or [""])[0]
            status, payload = handle_get(date_key, player_id)
            json_response(self, status, payload)
            return
        super().do_GET()

    def do_POST(self):
        parsed = urlparse(self.path)
        if parsed.path.rstrip("/") != "/api/daily":
            self.send_error(404)
            return
        payload = read_json(self)
        if payload is None:
            json_response(self, 400, {"error": "bad json"})
            return
        status, body = handle_post(payload)
        json_response(self, status, body)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--port", type=int, default=8765)
    args = parser.parse_args()
    load_puzzles()
    server = ThreadingHTTPServer(("127.0.0.1", args.port), Handler)
    print("Serving %s on http://127.0.0.1:%s" % (WEB, args.port))
    server.serve_forever()


if __name__ == "__main__":
    main()
