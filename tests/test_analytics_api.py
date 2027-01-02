import os
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from fastapi.testclient import TestClient

from ai_assistant import app


class AnalyticsApiTests(unittest.TestCase):
    def setUp(self) -> None:
        self.temp_dir = tempfile.TemporaryDirectory()
        self.environment = patch.dict(
            os.environ,
            {"ANALYTICS_DB_PATH": str(Path(self.temp_dir.name) / "analytics.sqlite3")},
        )
        self.environment.start()
        self.client = TestClient(app)

    def tearDown(self) -> None:
        self.client.close()
        self.environment.stop()
        self.temp_dir.cleanup()

    def test_summary_is_public_and_contains_aggregate_counts_only(self) -> None:
        response = self.client.get("/api/analytics/summary")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.headers["cache-control"], "no-store")
        summary = response.json()
        self.assertEqual(summary["total_page_views"], 0)
        self.assertEqual(summary["total_section_clicks"], 0)
        self.assertEqual(len(summary["daily"]), 30)
        self.assertNotIn("ip", str(summary).lower())
        self.assertNotIn("visitor", str(summary).lower())

    def test_event_requires_allowed_origin_and_allowlisted_target(self) -> None:
        origin = {"Origin": "https://amitr4411.github.io"}
        response = self.client.post(
            "/api/analytics/event",
            json={"event_type": "page_view", "target": "portfolio"},
            headers=origin,
        )
        invalid_target = self.client.post(
            "/api/analytics/event",
            json={"event_type": "section_click", "target": "person@example.com"},
            headers=origin,
        )
        invalid_origin = self.client.post(
            "/api/analytics/event",
            json={"event_type": "page_view", "target": "portfolio"},
            headers={"Origin": "https://not-allowed.example"},
        )

        self.assertEqual(response.status_code, 204)
        self.assertEqual(invalid_target.status_code, 422)
        self.assertEqual(invalid_origin.status_code, 403)
        summary = self.client.get("/api/analytics/summary").json()
        self.assertEqual(summary["total_page_views"], 1)


if __name__ == "__main__":
    unittest.main()
