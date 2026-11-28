"""Build compatibility routes from the preserved handbook, then install the short home."""
import hashlib
import json
from pathlib import Path
from urllib.parse import quote

from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parents[1]
LIBRARY = ROOT.parent / "MESSI-10-Trading-Library"
BASE = "https://travelstocks.github.io/MESSI-10-Trading-Library/handbook/"


def main():
    archive = LIBRARY / "handbook"
    old = BeautifulSoup((archive / "index.html").read_text(encoding="utf-8"), "html.parser")
    candidate = ROOT / "dashboard.html"
    new_text = candidate.read_text(encoding="utf-8")
    new = BeautifulSoup(new_text, "html.parser")
    new_ids = {node["id"] for node in new.select("[id]")}
    if len(new.select('#leader-study input[type="checkbox"]')) != 15:
        raise ValueError("The learning checklist must retain all 15 items")
    if len(new.select('[data-preorder-check] input[type="checkbox"]')) != 4:
        raise ValueError("The four pre-order checks must remain present")

    routes = {node["id"]: BASE + "index.html#" + quote(node["id"])
              for node in old.select("[id]") if node["id"] not in new_ids}
    for chapter in ("overview", "roadmap", "admission"):
        routes["life-strategy-" + chapter] = BASE + "life-strategy/index.html#" + chapter
    routes["risk"] = BASE + "life-strategy/index.html#risk"
    (ROOT / "assets/data/legacy-routes.json").write_text(
        json.dumps(routes, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    script = "(() => {\n  const routes = " + json.dumps(routes, ensure_ascii=False) + ";\n"
    script += "  function route() {\n    let id;\n    try { id = decodeURIComponent(location.hash.slice(1)); } catch { return; }\n"
    script += "    if (Object.hasOwn(routes, id)) location.replace(routes[id]);\n  }\n"
    script += "  route();\n  window.addEventListener('hashchange', route);\n})();\n"
    (ROOT / "assets/js/legacy-routes.js").write_text(script, encoding="utf-8")

    migrated = []
    for source in sorted(archive.rglob("*.html")):
        relative = source.relative_to(archive)
        if relative.as_posix() == "index.html":
            continue
        target = ROOT / relative
        if not target.is_file():
            raise ValueError(f"Unexpected non-existing source path: {relative}")
        url = BASE + quote(relative.as_posix(), safe="/")
        html = ('<!doctype html>\n<html lang="zh-CN"><head><meta charset="utf-8">'
                '<meta name="viewport" content="width=device-width, initial-scale=1">'
                '<title>资料已迁移 | MESSI-10</title>'
                f'<link rel="canonical" href="{url}">'
                '<script>location.replace(' + json.dumps(url)
                + '+location.search+location.hash);</script></head>'
                '<body><main><h1>完整资料已迁至独立资料库</h1>'
                f'<p><a href="{url}">继续阅读原资料</a></p>'
                '<p><a href="https://travelstocks.github.io/MESSI-10-Trading-System/">返回交易手册</a></p>'
                '</main></body></html>\n')
        target.write_bytes(html.replace("\n", "\r\n").encode("utf-8"))
        migrated.append({"path": relative.as_posix(), "url": url,
                         "source_sha256": hashlib.sha256(source.read_bytes()).hexdigest()})

    if 'src="./assets/js/legacy-routes.js"' not in new_text:
        new_text = new_text.replace("</head>", '<script src="./assets/js/legacy-routes.js"></script>\n</head>')
    (ROOT / "index.html").write_bytes(new_text.replace("\r\n", "\n").replace("\n", "\r\n").encode("utf-8"))
    manifest = {"source_commit": "57a1b4160add9f776dd790328ca000ef61e7fac7",
                "library": BASE, "pages": migrated, "legacy_anchor_count": len(routes)}
    (ROOT / "docs/library-migration.json").write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Installed concise home; preserved {len(routes)} anchors and {len(migrated)} page routes.")


if __name__ == "__main__":
    main()
