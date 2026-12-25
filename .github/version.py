"""Puts Voidrec's newest version and its date on the front page. Used by .github/workflows/version.yml.
usage: version.py <tag, such as v0.74> <when it was published, such as 2026-12-25T00:41:07Z>"""
import datetime, pathlib, re, sys

tag, day = sys.argv[1], datetime.date.fromisoformat(sys.argv[2][:10])
if not re.fullmatch(r"v\d+(\.\d+)+", tag):
    sys.exit(f"not a version: {tag!r}")
page = pathlib.Path(__file__).parent.parent / "index.html"
old = page.read_bytes().decode("utf-8")
new, a = re.subn(r'(<span id="version">)[^<]*', rf"\g<1>{tag}", old)
new, b = re.subn(r'(<time id="released" datetime=")[^"]*(">)[^<]*', rf"\g<1>{day}\g<2>{day.day} {day:%B %Y}", new)
if (a, b) != (1, 1):
    sys.exit("index.html has no place for the version any more")
if new != old:
    page.write_bytes(new.encode("utf-8"))
print(tag, day, "changed" if new != old else "already there")
