"""Privacy-preserving daily aggregate analytics for the portfolio."""

from __future__ import annotations

import os
import sqlite3
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from typing import Any

BASE_DIR = Path(__file__).resolve().parent
DEFAULT_DB_PATH = BASE_DIR / "portfolio_analytics.sqlite3"
SECTION_TARGETS = frozenset({
    "home",
    "about",
    "expertise",
    "experience",
    "projects",
    "certificates",
    "toolkit",
    "contact",
})
RETENTION_DAYS = 90
REPORT_DAYS = 30


def _database_path(database_path: str | Path | None) -> Path:
    configured_path = database_path or os.getenv("ANALYTICS_DB_PATH")
    path = Path(configured_path) if configured_path else DEFAULT_DB_PATH
    path.parent.mkdir(parents=True, exist_ok=True)
    return path


def _open_database(database_path: str | Path | None) -> sqlite3.Connection:
    connection = sqlite3.connect(_database_path(database_path), timeout=5)
    connection.execute(
        """
        CREATE TABLE IF NOT EXISTS daily_analytics (
            day TEXT NOT NULL,
            event_type TEXT NOT NULL CHECK (event_type IN ('page_view', 'section_click')),
            target TEXT NOT NULL,
            event_count INTEGER NOT NULL DEFAULT 0 CHECK (event_count >= 0),
            PRIMARY KEY (day, event_type, target)
        )
        """
    )
    connection.commit()
    return connection


def record_aggregate_event(
    event_type: str,
    target: str,
    database_path: str | Path | None = None,
    event_day: date | None = None,
) -> None:
    """Increment a daily counter; never persist request, visitor, or chat data."""
    valid_target = (
        event_type == "page_view" and target == "portfolio"
    ) or (
        event_type == "section_click" and target in SECTION_TARGETS
    )
    if not valid_target:
        raise ValueError("Unsupported analytics event.")

    today = event_day or datetime.now(timezone.utc).date()
    cutoff = today - timedelta(days=RETENTION_DAYS - 1)
    connection = _open_database(database_path)
    try:
        with connection:
            connection.execute(
                """
                INSERT INTO daily_analytics (day, event_type, target, event_count)
                VALUES (?, ?, ?, 1)
                ON CONFLICT(day, event_type, target)
                DO UPDATE SET event_count = event_count + 1
                """,
                (today.isoformat(), event_type, target),
            )
            connection.execute(
                "DELETE FROM daily_analytics WHERE day < ?",
                (cutoff.isoformat(),),
            )
    finally:
        connection.close()


def get_aggregate_summary(
    database_path: str | Path | None = None,
    as_of: date | None = None,
) -> dict[str, Any]:
    """Return daily page-view and section-click totals for the last 30 days."""
    today = as_of or datetime.now(timezone.utc).date()
    start_day = today - timedelta(days=REPORT_DAYS - 1)
    connection = _open_database(database_path)
    try:
        retention_cutoff = today - timedelta(days=RETENTION_DAYS - 1)
        with connection:
            connection.execute(
                "DELETE FROM daily_analytics WHERE day < ?",
                (retention_cutoff.isoformat(),),
            )
            rows = connection.execute(
                """
                SELECT day, event_type, target, event_count
                FROM daily_analytics
                WHERE day >= ? AND day <= ?
                ORDER BY day, event_type, target
                """,
                (start_day.isoformat(), today.isoformat()),
            ).fetchall()
    finally:
        connection.close()

    daily = {
        (start_day + timedelta(days=offset)).isoformat(): {
            "day": (start_day + timedelta(days=offset)).isoformat(),
            "page_views": 0,
            "section_clicks": 0,
        }
        for offset in range(REPORT_DAYS)
    }
    section_counts: dict[str, int] = {}
    for day, event_type, target, event_count in rows:
        if event_type == "page_view":
            daily[day]["page_views"] += event_count
        else:
            daily[day]["section_clicks"] += event_count
            section_counts[target] = section_counts.get(target, 0) + event_count

    daily_rows = list(daily.values())
    return {
        "start_date": start_day.isoformat(),
        "end_date": today.isoformat(),
        "total_page_views": sum(row["page_views"] for row in daily_rows),
        "total_section_clicks": sum(row["section_clicks"] for row in daily_rows),
        "daily": daily_rows,
        "sections": [
            {"target": target, "clicks": clicks}
            for target, clicks in sorted(
                section_counts.items(),
                key=lambda entry: (-entry[1], entry[0]),
            )
        ],
    }
