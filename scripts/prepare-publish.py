#!/usr/bin/env python3
"""Copy the public site into publish/ for Netlify (keeps functions out of the CDN root)."""

from pathlib import Path
import shutil

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "publish"

FILES = [
    "index.html",
    "styles.css",
    "app.js",
    "events.json",
    "site.json",
    "manifest.json",
    "sw.js",
    "og-image.png",
    ".nojekyll",
]
DIRS = ["icons", "fonts", "images", "admin"]


def main() -> None:
    if OUT.exists():
        shutil.rmtree(OUT)
    OUT.mkdir(parents=True)

    for name in FILES:
        src = ROOT / name
        if src.exists():
            shutil.copy2(src, OUT / name)

    for name in DIRS:
        src = ROOT / name
        if src.exists():
            shutil.copytree(src, OUT / name)

    print(f"Prepared {OUT}")


if __name__ == "__main__":
    main()
