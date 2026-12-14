"""Check the attachment manifest and compare the export with Movapp data."""

import csv
import json
import re
import unittest
from collections import Counter
from hashlib import sha256
from pathlib import Path
from tempfile import TemporaryDirectory

from map_attachments import MANIFEST, REPO, ROOT, attachment_hashes, attachments, build_mapping


HASHES = attachment_hashes()


class BackupTest(unittest.TestCase):
    def test_multiple_attachments_and_duplicate_links(self):
        first = "https://v5.airtableusercontent.com/v3/a"
        second = "https://v5.airtableusercontent.com/v3/b"
        with TemporaryDirectory() as folder:
            source = Path(folder) / "export.csv"
            source.write_text(
                f'files\n"a.mp3 ({first}), b.svg ({second})"\na.mp3 ({first})\n',
                encoding="utf-8-sig",
            )
            self.assertEqual(attachments(Path(folder)), [first, second])

    def test_url_coverage(self):
        self.assertEqual(len(attachment_hashes()), 190)

    def test_repository_files(self):
        with MANIFEST.open(encoding="utf-8", newline="") as stream:
            for row in csv.DictReader(stream):
                path = (REPO / row["repository_path"]).resolve()
                self.assertTrue(path.is_relative_to(REPO / "data"))
                self.assertEqual(sha256(path.read_bytes()).hexdigest(), row["sha256"])

    def test_mapping(self):
        with MANIFEST.open(encoding="utf-8", newline="") as stream:
            rows = list(csv.reader(stream))
        self.assertEqual(rows[1:], [list(row) for row in build_mapping()])

    def test_dictionary(self):
        languages = ("cs", "pl", "sk")
        dictionaries = [load_json(f"uk-{lang}-dictionary") for lang in languages]
        phrases = [d["phrases"] for d in dictionaries]
        ids = set().union(*phrases)
        expected = Counter()
        for row in export("Phrases data"):
            translations = tuple(clean(row[l]) if row[l] != "#notranslate" else ""
                                 for l in languages)
            expected[clean(row["uk"]), translations, digest(row["image"])] += 1

        actual = Counter()
        for key in ids:
            records = [p[key] for p in phrases if key in p]
            sources = {clean(p["source"]["translation"]) for p in records}
            images = {digest(p["image_url"]) for p in records}
            self.assertEqual(len(sources), 1)
            self.assertEqual(len(images), 1)
            translations = tuple(clean(p[key]["main"]["translation"]) if key in p else ""
                                 for p in phrases)
            actual[sources.pop(), translations, images.pop()] += 1
        self.assertEqual(expected, actual)

        for lang, dictionary in zip(languages, dictionaries):
            self.assertCountEqual(
                [(r["uk"], r[lang]) for r in export("Categories data") if r[lang]],
                [(r["name"]["source"], r["name"]["main"]) for r in dictionary["categories"]],
            )

    def test_alphabets(self):
        for path in (REPO / "data").glob("*-alphabet.json"):
            data = load_json(path.stem)
            expected = [
                (tuple(s.strip() for s in r["letters"].split(",")),
                 r["transcription_" + data["main"]], clean(r["examples"]), digest(r["sound"]))
                for r in export("alphabet_" + data["source"])
            ]
            actual = [
                (tuple(r["letters"]), r["transcription"],
                 ", ".join(e["translation"] for e in r["examples"]), digest(r["sound_url"]))
                for r in data["data"]
            ]
            self.assertCountEqual(expected, actual)


def load_json(name):
    return json.loads((REPO / "data" / (name + ".json")).read_text(encoding="utf-8"))


def export(name):
    with (ROOT / (name + "-Export view.csv")).open(encoding="utf-8-sig", newline="") as stream:
        return list(csv.DictReader(stream))


def clean(value):
    return re.sub(r"<[^>]+>", "", value).strip()


def digest(value):
    if not value:
        return None
    if value.startswith("https://data.movapp.eu/"):
        path = REPO / "data" / value.removeprefix("https://data.movapp.eu/")
        return sha256(path.read_bytes()).hexdigest()
    return HASHES[value.split("(")[-1].rstrip(")")]


if __name__ == "__main__":
    unittest.main()
