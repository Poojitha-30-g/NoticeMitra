import unittest

from notice_mitra.analyzer import analyze_notice
from notice_mitra.samples import SAMPLE_NOTICES


class AnalyzerTests(unittest.TestCase):
    def test_all_six_sample_categories_are_classified_correctly(self):
        expected_categories = {"Project", "Examination", "Internship", "Placement", "Fee", "Workshop"}
        actual_categories = set()
        for sample in SAMPLE_NOTICES:
            with self.subTest(sample=sample["name"]):
                actual = analyze_notice(sample["text"])["category"]
                self.assertEqual(actual, sample["category"])
                actual_categories.add(actual)
        self.assertEqual(actual_categories, expected_categories)

    def test_fee_has_priority_over_semester_and_examination_words(self):
        result = analyze_notice(
            "Semester Fee Payment Reminder\nDepartment: Accounts Office\n"
            "All students must pay the semester fee before 30 December 2026."
        )
        self.assertEqual(result["category"], "Fee")

    def test_exam_notice_is_not_classified_as_fee(self):
        result = analyze_notice(
            "End Semester Examination Registration\n"
            "Students must complete examination registration before 12 January 2027."
        )
        self.assertEqual(result["category"], "Examination")

    def test_deadline_is_extracted_as_iso_date(self):
        result = analyze_notice(
            "Summer Internship Applications\n"
            "Apply before 18 January 2027."
        )
        self.assertEqual(result["deadline"], "2027-01-18")

    def test_required_action_is_extracted_without_using_title(self):
        result = analyze_notice(
            "Semester Fee Payment Reminder\n"
            "All students should complete payment by 30 December 2026.\n"
            "Required action: Pay the semester fee online."
        )
        self.assertIn("Pay the semester fee online", result["required_action"])
        self.assertNotEqual(result["required_action"], "Semester Fee Payment Reminder")

    def test_missing_deadline_has_warning(self):
        result = analyze_notice("Workshop registration is open for all students.")
        self.assertIsNone(result["deadline"])
        self.assertTrue(result["warnings"])

    def test_empty_notice_is_rejected(self):
        with self.assertRaises(ValueError):
            analyze_notice("   ")


if __name__ == "__main__":
    unittest.main()
