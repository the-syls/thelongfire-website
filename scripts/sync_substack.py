#!/usr/bin/env python3
"""Sync The Long Fire Substack feed into the permanent Tome archive.

The Substack RSS feed is treated as a source of NEW/UPDATED entries, not as the
archive itself. Existing entries in assets/data/tome.json are retained even if
they later fall out of Substack's RSS window.

Run from the project root:
    python scripts/sync_substack.py
"""
from __future__ import annotations

import html
import json
import re
import sys
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime
from pathlib import Path

FEED_URL = "https://thelongfire.substack.com/feed"
OUT_FILE = Path(__file__).resolve().parents[1] / "assets" / "data" / "tome.json"

TAG_RE = re.compile(r"<[^>]+>")
SPACE_RE = re.compile(r"\s+")


def clean_text(value: str | None, max_chars: int = 230) -> str:
    if not value:
        return ""
    text = html.unescape(TAG_RE.sub(" ", value))
    text = SPACE_RE.sub(" ", text).strip()
    if len(text) <= max_chars:
        return text
    return text[: max_chars - 1].rsplit(" ", 1)[0] + "…"


def parse_date(value: str | None) -> tuple[str, str]:
    """Return (display date, sortable ISO date)."""
    if not value:
        return "", ""
    try:
        dt = parsedate_to_datetime(value)
        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=timezone.utc)
    except (TypeError, ValueError, OverflowError):
        try:
            dt = datetime.fromisoformat(value.replace("Z", "+00:00"))
        except ValueError:
            return "", ""
    return dt.strftime("%B %-d, %Y"), dt.astimezone(timezone.utc).isoformat()


def child_text(item: ET.Element, name: str) -> str:
    node = item.find(name)
    return (node.text or "").strip() if node is not None and node.text else ""


def fetch_feed() -> bytes:
    req = urllib.request.Request(
        FEED_URL,
        headers={"User-Agent": "TheLongFireWebsite/1.0 (+https://thelongfire.ca)"},
    )
    with urllib.request.urlopen(req, timeout=20) as response:
        return response.read()


def load_existing() -> list[dict]:
    if not OUT_FILE.exists():
        return []
    try:
        data = json.loads(OUT_FILE.read_text(encoding="utf-8"))
        return [x for x in data if isinstance(x, dict)]
    except (json.JSONDecodeError, OSError):
        return []


def main() -> int:
    try:
        root = ET.fromstring(fetch_feed())
    except Exception as exc:
        print(f"Could not fetch or parse Substack feed: {exc}", file=sys.stderr)
        return 1

    existing = load_existing()
    by_url = {str(entry.get("url", "")): entry for entry in existing if entry.get("url")}

    feed_count = 0
    for item in root.findall("./channel/item"):
        title = clean_text(child_text(item, "title"), 500)
        link = child_text(item, "link")
        description = clean_text(child_text(item, "description"))
        display, iso = parse_date(child_text(item, "pubDate"))
        if not title or not link:
            continue
        feed_count += 1
        old = by_url.get(link, {})
        by_url[link] = {
            **old,
            "title": title,
            "category": "The Tome · Substack",
            "summary": description,
            "url": link,
            "date": display,
            "published_at": iso,
            "published": True,
        }

    if not feed_count:
        print("The Substack feed returned no usable posts.", file=sys.stderr)
        return 1

    entries = list(by_url.values())
    entries.sort(key=lambda x: str(x.get("published_at", "")), reverse=True)
    OUT_FILE.write_text(json.dumps(entries, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Synced {feed_count} feed posts; permanent Tome archive now contains {len(entries)} entries.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
