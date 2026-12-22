import importlib.util
import tempfile
import unittest
from pathlib import Path

script = (
    Path(__file__).resolve().parents[1] / "skills/dazzler-frontend/scripts/fonts.py"
)
spec = importlib.util.spec_from_file_location("font_range", script)
fonts = importlib.util.module_from_spec(spec)
spec.loader.exec_module(fonts)


class FontRange(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.catalog = fonts.load()["fonts"]
        cls.font = next(f for f in cls.catalog if f["id"] == "libre-baskerville")
        cls.face = cls.font["files"][0]

    def test_fit_survives_tie_breaking(self):
        opts = dict(
            role="heading",
            moods=["technical", "modern"],
            weight=700,
            text="Work",
            inline=True,
        )
        regular = fonts.shortlist(self.catalog, **opts)
        varied = fonts.shortlist(reversed(self.catalog), varied=True, **opts)
        self.assertEqual([x["score"] for x in regular], [x["score"] for x in varied])
        self.assertEqual(varied, fonts.shortlist(self.catalog, varied=True, **opts))
        self.assertTrue(varied[0]["matched_moods"])
        self.assertFalse(
            fonts.shortlist(self.catalog, "heading", text="\U0010ffff", inline=True)
        )

    def test_license_and_coverage(self):
        for font in [
            dict(self.font, status="project-local"),
            dict(self.font, license="unknown"),
            dict(self.font, files=[dict(self.face, embedding_bits=2)]),
            dict(self.font, support_files=[]),
        ]:
            with self.assertRaises(ValueError):
                fonts.verified_css(font, self.face["filename"])
        self.assertIsNone(
            fonts.trial(
                self.catalog,
                dict(
                    text="\U0010ffff", weight=400, tool=False, serif=True, compact=False
                ),
            )
        )

    def test_export_keeps_notice_and_never_overwrites(self):
        with tempfile.TemporaryDirectory() as d:
            src, dest = Path(d) / "a.html", Path(d) / "b.html"
            marker = "/*DAZZLER_FONT*/"

            def run():
                return fonts.embed(self.font, self.face["filename"], src, dest)

            for content in ["", marker, "<style>" + marker * 2 + "</style>"]:
                src.write_text(content)
                with self.assertRaises(ValueError):
                    run()
                self.assertFalse(dest.exists())
            src.write_text("<style>" + marker + "</style>")
            before = src.read_bytes()
            run()
            data = dest.read_text(encoding="utf8")
            self.assertIn("SIL OPEN FONT LICENSE", data.upper())
            self.assertIn("data:font/", data)
            self.assertEqual(src.read_bytes(), before)
            with self.assertRaises(FileExistsError):
                run()
