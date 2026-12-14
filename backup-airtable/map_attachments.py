"""Map each Airtable URL to all identical files in data/."""

import csv
import re
from collections import defaultdict
from hashlib import sha256
from pathlib import Path

ROOT = Path(__file__).resolve().parent
LINK = re.compile(r'https?://[^\s)"]+')


def attachments(folder):
    files = set()
    for source in folder.glob("*.csv"):
        with source.open(encoding="utf-8-sig", newline="") as stream:
            for row in csv.reader(stream):
                for cell in row:
                    files.update(LINK.findall(cell))
    return sorted(files)


REPO = ROOT.parent
MANIFEST = ROOT / "mapping" / "attachments.csv"


def attachment_hashes():
    hashes = {}
    with MANIFEST.open(encoding="utf-8", newline="") as stream:
        for row in csv.DictReader(stream):
            url, digest = row["airtable_url"], row["sha256"]
            if hashes.setdefault(url, digest) != digest:
                raise ValueError(f"Conflicting checksums for {url}")
    if not hashes or set(hashes) != set(attachments(ROOT)):
        raise ValueError("The manifest URLs do not match the CSV exports.")
    return hashes


def build_mapping():
    by_hash = defaultdict(list)
    for url, digest in attachment_hashes().items():
        by_hash[digest].append(url)

    rows = []
    matched = set()
    for path in (REPO / "data").rglob("*"):
        if not path.is_file():
            continue
        digest = sha256(path.read_bytes()).hexdigest()
        if digest in by_hash:
            matched.add(digest)
            for url in by_hash[digest]:
                rows.append((url, path.relative_to(REPO).as_posix(), digest))

    missing = by_hash.keys() - matched
    if missing:
        urls = [url for digest in missing for url in by_hash[digest]]
        raise ValueError("No match in data/ for " + ", ".join(urls))
    return sorted(rows)


if __name__ == "__main__":
    rows = build_mapping()
    with MANIFEST.open("w", encoding="utf-8", newline="") as stream:
        writer = csv.writer(stream, lineterminator="\n")
        writer.writerow(["airtable_url", "repository_path", "sha256"])
        writer.writerows(rows)
    print(f"Wrote {len(rows)} matches to {MANIFEST}")
