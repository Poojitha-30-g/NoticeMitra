import unittest
from unittest.mock import patch

from notice_mitra.search import search_notices


class SearchTests(unittest.TestCase):
    def test_internship_query_ranks_internship_notice_first(self):
        saved_notices = [
            {
                "id": 1,
                "title": "Semester Fee Payment Reminder",
                "category": "Fee",
                "department": "Accounts Office",
                "summary": "Pay the semester fee before the deadline.",
                "source_text": "All students are requested to pay the semester fee online.",
                "deadline": "2026-12-30",
                "urgency": "Medium",
            },
            {
                "id": 2,
                "title": "Summer Internship Applications",
                "category": "Internship",
                "department": "Training and Placement Cell",
                "summary": "Eligible students can apply for the summer internship programme.",
                "source_text": "Submit your resume and latest transcript through the placement portal.",
                "deadline": "2027-01-18",
                "urgency": "Medium",
            },
        ]
        with patch("notice_mitra.search.list_notices", return_value=saved_notices):
            results, engine = search_notices("internship applications")

        self.assertEqual(engine, "TF-IDF")
        self.assertTrue(results)
        self.assertEqual(results[0]["title"], "Summer Internship Applications")
        self.assertNotIn("score", results[0])

    def test_unrelated_query_does_not_return_zero_score_matches(self):
        saved_notices = [{
            "id": 1,
            "title": "Semester Fee Payment Reminder",
            "category": "Fee",
            "department": "Accounts Office",
            "summary": "Pay the semester fee.",
            "source_text": "Pay the semester fee online.",
            "deadline": "2026-12-30",
            "urgency": "Medium",
        }]
        with patch("notice_mitra.search.list_notices", return_value=saved_notices):
            results, _engine = search_notices("astronomy telescope")
        self.assertEqual(results, [])


if __name__ == "__main__":
    unittest.main()
