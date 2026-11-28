"""Publish selected canonical chapters into the homepage (requires beautifulsoup4)."""
import argparse
from pathlib import Path
from urllib.parse import urlsplit
import posixpath

from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parents[1]
CHAPTERS = ("overview", "roadmap", "admission")
START = "<!-- life-strategy-inline:start -->"
END = "<!-- life-strategy-inline:end -->"


def render_chapters():
    source = BeautifulSoup((ROOT / "life-strategy/index.html").read_text(encoding="utf-8"), "html.parser")
    fragments = []
    for chapter_id in CHAPTERS:
        chapter = source.find("section", id=chapter_id)
        if chapter is None:
            raise ValueError(f"Missing source chapter: {chapter_id}")
        chapter["id"] = f"life-strategy-{chapter_id}"
        chapter["class"] = ["chapter", "life-inline-chapter"]
        heading = chapter.find("h2")
        heading["id"] = f"life-strategy-{chapter_id}-title"
        chapter["aria-labelledby"] = heading["id"]
        for detail in chapter.find_all("details"):
            detail.name = "div"
            detail.attrs.pop("open", None)
            summary = detail.find("summary", recursive=False)
            if summary:
                summary.name = "h4"
                summary.string = "12周收益核对"
        for link in chapter.find_all("a", href=True):
            href = link["href"]
            if href.startswith("#"):
                link["href"] = (f"#life-strategy-{href[1:]}" if href[1:] in CHAPTERS
                                else f"./life-strategy/index.html{href}")
            elif not urlsplit(href).scheme and not href.startswith("/"):
                link["href"] = "./" + posixpath.normpath("life-strategy/" + href)
        for table in chapter.find_all("table"):
            headers = table.select("thead th")
            for header in headers:
                header["scope"] = "col"
            for row in table.select("tbody tr"):
                for index, cell in enumerate(row.find_all(["th", "td"], recursive=False)):
                    if cell.name == "th":
                        cell["scope"] = "row"
                    elif index < len(headers):
                        cell["data-label"] = headers[index].get_text(" ", strip=True)
        fragments.append(str(chapter))
    return START + "\n" + "\n\n".join(fragments) + "\n" + END


def sync(check=False):
    target = ROOT / "index.html"
    data = target.read_bytes()
    newline = "\r\n" if b"\r\n" in data else "\n"
    home = data.decode("utf-8").replace("\r\n", "\n")
    if home.count(START) != 1 or home.count(END) != 1:
        raise ValueError("Homepage needs exactly one pair of inline chapter markers")
    start, end = home.index(START), home.index(END) + len(END)
    updated = home[:start] + render_chapters() + home[end:]
    if check:
        if updated != home:
            raise SystemExit("Inline chapters are stale; run python scripts/sync-life-strategy.py")
        print("Inline chapters match the canonical strategy page.")
    else:
        target.write_bytes(updated.replace("\n", newline).encode("utf-8"))
        print("Updated homepage chapters: overview, roadmap, admission.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    sync(parser.parse_args().check)
