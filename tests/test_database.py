
import os
import tempfile
import unittest
from notice_mitra import database
from notice_mitra.analyzer import analyze_notice


class DatabaseTests(unittest.TestCase):
    def setUp(self):
        self.temp_dir = tempfile.TemporaryDirectory()
        self.old_path = os.environ.get("NOTICE_MITRA_DB_PATH")
        os.environ["NOTICE_MITRA_DB_PATH"] = os.path.join(self.temp_dir.name, "test.db")
        database.init_db()

    def tearDown(self):
        if self.old_path is None:
            os.environ.pop("NOTICE_MITRA_DB_PATH", None)
        else:
            os.environ["NOTICE_MITRA_DB_PATH"] = self.old_path
        self.temp_dir.cleanup()

    def test_saves_notice_and_prevents_duplicate(self):
        text = "Internship applications close on 18 January 2027."
        analysis = analyze_notice(text)
        first, created = database.save_notice(analysis, text)
        second, created_again = database.save_notice(analysis, text)
        self.assertTrue(created)
        self.assertFalse(created_again)
        self.assertEqual(first["id"], second["id"])
        self.assertEqual(len(database.list_notices()), 1)


if __name__ == "__main__":
    unittest.main()
