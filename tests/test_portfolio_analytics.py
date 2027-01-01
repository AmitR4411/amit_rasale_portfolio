import sqlite3
import tempfile
import unittest
from datetime import date, timedelta
from pathlib import Path

from portfolio_analytics import get_aggregate_summary, record_aggregate_event


class PortfolioAnalyticsTests(unittest.TestCase):
    def setUp(self) -> None:
        self.temp_dir = tempfile.TemporaryDirectory()
        self.database_path = Path(self.temp_dir.name) / "analytics.sqlite3"
        self.today = date(2027, 1, 2)

    def tearDown(self) -> None:
        self.temp_dir.cleanup()

    def test_records_only_daily_aggregate_counts(self) -> None:
        record_aggregate_event("page_view", "portfolio", self.database_path, self.today)
        record_aggregate_event("page_view", "portfolio", self.database_path, self.today)
        record_aggregate_event("section_click", "projects", self.database_path, self.today)

        summary = get_aggregate_summary(self.database_path, self.today)
        self.assertEqual(summary["total_page_views"], 2)
        self.assertEqual(summary["total_section_clicks"], 1)
        self.assertEqual(summary["sections"], [{"target": "projects", "clicks": 1}])
        self.assertEqual(len(summary["daily"]), 30)
        self.assertNotIn("ip", str(summary).lower())
        self.assertNotIn("visitor", str(summary).lower())
        self.assertNotIn("chat", str(summary).lower())
        connection = sqlite3.connect(self.database_path)
        try:
            columns = connection.execute(
                "PRAGMA table_info(daily_analytics)"
            ).fetchall()
        finally:
            connection.close()
        self.assertEqual(
            [column[1] for column in columns],
            ["day", "event_type", "target", "event_count"],
        )

    def test_rejects_non_allowlisted_events(self) -> None:
        for event_type, target in (
            ("page_view", "visitor-123"),
            ("section_click", "https://example.com/?email=person@example.com"),
            ("chat", "portfolio"),
        ):
            with self.subTest(event_type=event_type, target=target):
                with self.assertRaises(ValueError):
                    record_aggregate_event(event_type, target, self.database_path, self.today)

    def test_expires_daily_rows_older_than_ninety_days(self) -> None:
        old_day = self.today - timedelta(days=90)
        record_aggregate_event("page_view", "portfolio", self.database_path, old_day)
        record_aggregate_event("page_view", "portfolio", self.database_path, self.today)

        summary = get_aggregate_summary(self.database_path, self.today)
        self.assertEqual(summary["total_page_views"], 1)
        connection = sqlite3.connect(self.database_path)
        try:
            retained_days = connection.execute(
                "SELECT day FROM daily_analytics ORDER BY day"
            ).fetchall()
        finally:
            connection.close()
        self.assertEqual(retained_days, [(self.today.isoformat(),)])

    def test_summary_request_also_cleans_expired_rows(self) -> None:
        old_day = self.today - timedelta(days=90)
        record_aggregate_event("page_view", "portfolio", self.database_path, old_day)

        get_aggregate_summary(self.database_path, self.today)
        connection = sqlite3.connect(self.database_path)
        try:
            retained_days = connection.execute(
                "SELECT day FROM daily_analytics ORDER BY day"
            ).fetchall()
        finally:
            connection.close()
        self.assertEqual(retained_days, [])


if __name__ == "__main__":
    unittest.main()
