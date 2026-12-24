#!/usr/bin/env python3
"""Fetch Yahoo Finance OHLCV candles for Broke Terminal Thai / Asia / FX symbols.

Writes terminal/thai-candles.json. One failed ticker never aborts the file.
Tries stdlib urllib first; Yahoo often answers 429 to non-browser clients, so
this falls back to headless Chrome via Playwright when that package is present.
Never invents prices.
"""
from __future__ import annotations

import json
import os
import sys
import threading
import time
import urllib.error
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import datetime, timezone

UA = (
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/128.0 Safari/537.36"
)
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
OUT = os.path.join(ROOT, "terminal", "thai-candles.json")
TIMEOUT = 12
WORKERS = 5

# id -> Yahoo symbol. Ids match Broke Terminal command / monitor keys.
SYMBOLS = {
    "SET": "^SET.BK",
    "SET50": "^SET50.BK",
    "MALEE": "MALEE.BK",
    "OSP": "OSP.BK",
    "SAPPE": "SAPPE.BK",
    "ICHI": "ICHI.BK",
    "CBG": "CBG.BK",
    "HTC": "HTC.BK",
    "COCOCO": "COCOCO.BK",
    "PLUS": "PLUS.BK",
    "SNNP": "SNNP.BK",
    "KCG": "KCG.BK",
    "CPF": "CPF.BK",
    "TU": "TU.BK",
    "TFG": "TFG.BK",
    "GFPT": "GFPT.BK",
    "BTG": "BTG.BK",
    "MINT": "MINT.BK",
    "CENTEL": "CENTEL.BK",
    "M": "M.BK",
    "CPALL": "CPALL.BK",
    "CPAXT": "CPAXT.BK",
    "CRC": "CRC.BK",
    "BJC": "BJC.BK",
    "HMPRO": "HMPRO.BK",
    "GLOBAL": "GLOBAL.BK",
    "DOHOME": "DOHOME.BK",
    "KBANK": "KBANK.BK",
    "SCB": "SCB.BK",
    "BBL": "BBL.BK",
    "KTB": "KTB.BK",
    "TTB": "TTB.BK",
    "TISCO": "TISCO.BK",
    "KKP": "KKP.BK",
    "KTC": "KTC.BK",
    "MTC": "MTC.BK",
    "SAWAD": "SAWAD.BK",
    "TIDLOR": "TIDLOR.BK",
    "PTT": "PTT.BK",
    "PTTEP": "PTTEP.BK",
    "PTTGC": "PTTGC.BK",
    "TOP": "TOP.BK",
    "OR": "OR.BK",
    "GULF": "GULF.BK",
    "GPSC": "GPSC.BK",
    "BGRIM": "BGRIM.BK",
    "EGCO": "EGCO.BK",
    "RATCH": "RATCH.BK",
    "IVL": "IVL.BK",
    "SCC": "SCC.BK",
    "SCGP": "SCGP.BK",
    "BANPU": "BANPU.BK",
    "DELTA": "DELTA.BK",
    "HANA": "HANA.BK",
    "KCE": "KCE.BK",
    "ADVANC": "ADVANC.BK",
    "TRUE": "TRUE.BK",
    "AOT": "AOT.BK",
    "BEM": "BEM.BK",
    "BTS": "BTS.BK",
    "BDMS": "BDMS.BK",
    "BH": "BH.BK",
    "BCH": "BCH.BK",
    "CHG": "CHG.BK",
    "WHA": "WHA.BK",
    "CPN": "CPN.BK",
    "LH": "LH.BK",
    "SPALI": "SPALI.BK",
    "SIRI": "SIRI.BK",
    "N225": "^N225",
    "HSI": "^HSI",
    "KOSPI": "^KS11",
    "KS200": "^KS200",
    "TWII": "^TWII",
    "STI": "^STI",
    "SSEC": "000001.SS",
    "NSEI": "^NSEI",
    "KLSE": "^KLSE",
    "AXJO": "^AXJO",
    "SPX": "^GSPC",
    "IXIC": "^IXIC",
    "DJI": "^DJI",
    "VIX": "^VIX",
    "US10Y": "^TNX",
    "DXY": "DX-Y.NYB",
    "USDTHB": "THB=X",
    "SGDTHB": "SGDTHB=X",
    "CNYTHB": "CNYTHB=X",
    "EURTHB": "EURTHB=X",
    "AUDTHB": "AUDTHB=X",
    "HKDTHB": "HKDTHB=X",
    "JPYTHB": "JPYTHB=X",
}

# Chart buttons -> Yahoo interval/range. 1W/1M share the 1h pull and are sliced in JS.
FETCHES = (
    ("5m", "1d"),
    ("15m", "5d"),
    ("1h", "1mo"),
    ("1d", "2y"),
)

_BROWSER = None
_BROWSER_LOCK = threading.Lock()


def _round_px(n):
    if n is None:
        return None
    a = abs(n)
    if a >= 100:
        d = 2
    elif a >= 1:
        d = 4
    else:
        d = 6
    return round(float(n), d)


def _parse_chart(payload):
    chart = (payload or {}).get("chart") or {}
    err = chart.get("error")
    result = chart.get("result") or []
    if err or not result:
        raise ValueError(str(err or "empty chart result"))
    row = result[0]
    ts = row.get("timestamp") or []
    quote = ((row.get("indicators") or {}).get("quote") or [{}])[0]
    opens = quote.get("open") or []
    highs = quote.get("high") or []
    lows = quote.get("low") or []
    closes = quote.get("close") or []
    vols = quote.get("volume") or []
    candles = []
    for i, t in enumerate(ts):
        o = opens[i] if i < len(opens) else None
        h = highs[i] if i < len(highs) else None
        l = lows[i] if i < len(lows) else None
        c = closes[i] if i < len(closes) else None
        if None in (o, h, l, c):
            continue
        v = vols[i] if i < len(vols) and vols[i] is not None else 0
        candles.append([
            int(t) * 1000,
            _round_px(o),
            _round_px(h),
            _round_px(l),
            _round_px(c),
            int(v) if v else 0,
        ])
    if not candles:
        raise ValueError("no usable candles")
    meta = row.get("meta") or {}
    return {
        "currency": meta.get("currency"),
        "exchange": meta.get("exchangeName"),
        "candles": candles,
    }


def _urllib_json(url):
    req = urllib.request.Request(
        url,
        headers={"User-Agent": UA, "Accept": "application/json"},
    )
    with urllib.request.urlopen(req, timeout=TIMEOUT) as res:
        return json.load(res)


def _browser_json(url):
    global _BROWSER
    from playwright.sync_api import sync_playwright

    with _BROWSER_LOCK:
        if _BROWSER is None:
            pw = sync_playwright().start()
            chrome = os.environ.get("CHROME", "/usr/bin/google-chrome")
            browser = pw.chromium.launch(
                executable_path=chrome if os.path.exists(chrome) else None,
                args=["--no-sandbox"],
            )
            context = browser.new_context(user_agent=UA)
            _BROWSER = (pw, browser, context)
        page = _BROWSER[2].new_page()
        try:
            page.goto(url, timeout=TIMEOUT * 1000)
            text = page.inner_text("body")
            return json.loads(text)
        finally:
            page.close()


def fetch_chart(yahoo, interval, range_):
    q = urllib.parse.quote(yahoo, safe="")
    last = None
    for attempt in range(3):
        host = ("query1", "query2")[attempt % 2]
        url = (
            f"https://{host}.finance.yahoo.com/v8/finance/chart/{q}"
            f"?range={range_}&interval={interval}&includePrePost=false"
        )
        try:
            if attempt == 0:
                payload = _urllib_json(url)
            else:
                payload = _browser_json(url)
            return _parse_chart(payload)
        except Exception as exc:
            last = exc
            time.sleep(0.4 * (attempt + 1))
    raise last


def fetch_symbol(sid, yahoo):
    series = {}
    errors = []
    currency = None
    exchange = None
    for interval, range_ in FETCHES:
        try:
            got = fetch_chart(yahoo, interval, range_)
            series[interval] = {
                "interval": interval,
                "range": range_,
                "candles": got["candles"],
            }
            currency = currency or got.get("currency")
            exchange = exchange or got.get("exchange")
        except Exception as exc:
            errors.append(f"{interval}/{range_}: {exc}")
    if not series:
        return sid, {
            "yahoo": yahoo,
            "status": "error",
            "error": "; ".join(errors) or "unavailable",
        }
    status = "ok" if not errors else "partial"
    row = {
        "yahoo": yahoo,
        "status": status,
        "currency": currency,
        "exchange": exchange,
        "series": series,
    }
    if errors:
        row["error"] = "; ".join(errors)
    return sid, row


def close_browser():
    global _BROWSER
    if not _BROWSER:
        return
    pw, browser, _ctx = _BROWSER
    try:
        browser.close()
    except Exception:
        pass
    try:
        pw.stop()
    except Exception:
        pass
    _BROWSER = None


def main():
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    old = {}
    if os.path.exists(OUT):
        try:
            old = json.load(open(OUT))
        except Exception:
            old = {}
    old_syms = old.get("symbols") or {}

    symbols = {}
    ok = 0
    # Probe urllib once so workers do not stampede a 429 into Chrome races.
    urllib_ok = True
    try:
        q = urllib.parse.quote("MALEE.BK", safe="")
        _urllib_json(
            "https://query1.finance.yahoo.com/v8/finance/chart/"
            + q
            + "?range=5d&interval=1d&includePrePost=false"
        )
    except Exception:
        urllib_ok = False
        print("urllib Yahoo blocked; using Chrome fallback", file=sys.stderr)

    def job(item):
        sid, yahoo = item
        if urllib_ok:
            return fetch_symbol(sid, yahoo)
        # Force browser path by exhausting urllib quickly.
        series = {}
        errors = []
        currency = None
        exchange = None
        for interval, range_ in FETCHES:
            q = urllib.parse.quote(yahoo, safe="")
            url = (
                f"https://query1.finance.yahoo.com/v8/finance/chart/{q}"
                f"?range={range_}&interval={interval}&includePrePost=false"
            )
            try:
                got = _parse_chart(_browser_json(url))
                series[interval] = {
                    "interval": interval,
                    "range": range_,
                    "candles": got["candles"],
                }
                currency = currency or got.get("currency")
                exchange = exchange or got.get("exchange")
            except Exception as exc:
                errors.append(f"{interval}/{range_}: {exc}")
        if not series:
            prev = old_syms.get(sid)
            if prev and prev.get("series"):
                kept = dict(prev)
                kept["status"] = "stale"
                kept["error"] = "; ".join(errors) or "unavailable"
                return sid, kept
            return sid, {
                "yahoo": yahoo,
                "status": "error",
                "error": "; ".join(errors) or "unavailable",
            }
        row = {
            "yahoo": yahoo,
            "status": "ok" if not errors else "partial",
            "currency": currency,
            "exchange": exchange,
            "series": series,
        }
        if errors:
            row["error"] = "; ".join(errors)
        return sid, row

    workers = 1 if not urllib_ok else WORKERS
    with ThreadPoolExecutor(max_workers=workers) as pool:
        futs = [pool.submit(job, item) for item in SYMBOLS.items()]
        for fut in as_completed(futs):
            sid, row = fut.result()
            symbols[sid] = row
            mark = row.get("status")
            n = 0
            for block in (row.get("series") or {}).values():
                n += len(block.get("candles") or [])
            extra = (" " + row["error"]) if row.get("error") and mark == "error" else ""
            print(f"{sid:8} {mark:7} bars={n} {row.get('yahoo')}{extra}", file=sys.stderr)
            if mark in ("ok", "partial", "stale"):
                ok += 1

    close_browser()
    out = {
        "updated_at": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "source": "Yahoo Finance v8 chart",
        "ok": ok,
        "total": len(SYMBOLS),
        "symbols": {k: symbols[k] for k in SYMBOLS if k in symbols},
    }
    tmp = OUT + ".tmp"
    with open(tmp, "w") as fh:
        json.dump(out, fh, separators=(",", ":"))
        fh.write("\n")
    os.replace(tmp, OUT)
    print(f"wrote {OUT} ({ok}/{len(SYMBOLS)} symbols)", file=sys.stderr)
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
