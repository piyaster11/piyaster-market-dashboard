#!/usr/bin/env python3
"""Copy overlapping terminal quotes into data/prices.json.

The Market Terminal refresh already pulls SPX, Dow, Nasdaq, 10Y, WTI and gold.
Writing those into the briefing cache lets the hourly dashboard job skip a
second Yahoo fetch for the same symbols. Brent, SET and THB stay on the
hourly job because the terminal snapshot does not carry those last prices.
Never invents values: a missing or unavailable terminal row is left unchanged.
"""
from __future__ import annotations

import json
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
QUOTES = ROOT / "docs" / "data" / "quotes.json"
MACRO = ROOT / "docs" / "data" / "macro.json"
OUT = ROOT / "data" / "prices.json"

# briefing key -> (source file, terminal id)
MAP = {
    "spx": ("quotes", "SPX"),
    "dow": ("quotes", "INDU"),
    "ndq": ("quotes", "CCMP"),
    "y10": ("macro", "USGG10YR"),
    "wti": ("macro", "CL1"),
    "gold": ("macro", "GC1"),
}


def load(path: Path) -> dict:
    if not path.exists():
        return {}
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except Exception:
        return {}


def rows_by_id(quotes: dict, macro: dict) -> dict:
    out = {}
    for row in (quotes.get("indices") or []) + (quotes.get("stocks") or []):
        if row.get("id"):
            out[row["id"]] = row
    for row in macro.get("rows") or []:
        if row.get("id"):
            out[row["id"]] = row
    return out


def to_briefing(row: dict) -> dict | None:
    if not row or row.get("status") != "ok":
        return None
    last = row.get("last")
    if not isinstance(last, (int, float)):
        return None
    chg_pct = row.get("chg_pct")
    prev = None
    if isinstance(chg_pct, (int, float)) and chg_pct != -100:
        prev = last / (1 + chg_pct / 100.0)
    src = row.get("source") or "Market Terminal cache"
    t = row.get("time") or datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    return {
        "v": round(float(last), 4),
        "chg": round(float(chg_pct), 2) if isinstance(chg_pct, (int, float)) else None,
        "t": t,
        "prev": round(prev, 4) if isinstance(prev, float) else None,
        "src": src,
        "stale": False,
    }


def main() -> int:
    quotes, macro = load(QUOTES), load(MACRO)
    lookup = rows_by_id(quotes, macro)
    old = load(OUT)
    q = dict(old.get("q") or {})
    updated = 0
    for key, (_src, tid) in MAP.items():
        mapped = to_briefing(lookup.get(tid) or {})
        if not mapped:
            print(f"{key}: terminal {tid} unavailable — keeping last briefing value")
            continue
        q[key] = mapped
        updated += 1
        print(f"{key}: {mapped['v']} {mapped['chg']}% from {mapped['src']}")
    data = {
        "updated": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "ok": sum(1 for v in q.values() if isinstance(v, dict) and not v.get("stale")),
        "q": q,
        "synced_from_terminal": updated,
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(data, indent=1), encoding="utf-8")
    print(f"wrote {OUT} ({updated} symbols from terminal cache)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
