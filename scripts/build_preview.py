#!/usr/bin/env python3
"""Build the live consolidated dashboard: Morning Briefing + Market Terminal.

Reads the briefing markup from scripts/briefing_source.html so later rebuilds
do not depend on the already-consolidated index.html. preview.html redirects
to index.html and keeps the query string and hash.
"""
from __future__ import annotations

import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
INDEX = ROOT / "scripts" / "briefing_source.html"
TERMINAL = ROOT / "docs" / "index.html"
OUT = ROOT / "index.html"
PREVIEW = ROOT / "preview.html"
SCOPE = "#view-briefing"


def split_rules(css: str) -> list[str]:
    parts, buf, depth = [], [], 0
    for ch in css:
        buf.append(ch)
        if ch == "{":
            depth += 1
        elif ch == "}":
            depth -= 1
            if depth == 0:
                parts.append("".join(buf).strip())
                buf = []
    tail = "".join(buf).strip()
    if tail:
        parts.append(tail)
    return [p for p in parts if p]


def prefix_selector(sel: str) -> str:
    sel = sel.strip()
    if not sel or sel.startswith("@") or sel.startswith(SCOPE):
        return sel
    if sel in (":root", "*", "body", "#tt"):
        return sel
    if sel.startswith("body "):
        return SCOPE + sel[4:]
    return SCOPE + " " + sel


def scope_rule(rule: str) -> str:
    rule = rule.strip()
    if rule.startswith("@media") or rule.startswith("@supports"):
        head, _, rest = rule.partition("{")
        inner = rest.rsplit("}", 1)[0]
        return f"{head.strip()}{{{''.join(scope_rule(r) for r in split_rules(inner))}}}"
    if rule.startswith("@keyframes") or rule.startswith("@-"):
        return rule
    if "{" not in rule:
        return rule
    selectors, _, body = rule.partition("{")
    body = body.rsplit("}", 1)[0]
    scoped = ",".join(prefix_selector(s) for s in selectors.split(","))
    return scoped + "{" + body + "}"


def extract(html: str, start: str, end: str) -> str:
    i = html.find(start)
    j = html.find(end, i)
    if i < 0 or j < 0:
        raise SystemExit(f"missing {start!r} .. {end!r}")
    return html[i + len(start) : j]


def main() -> None:
    index = INDEX.read_text(encoding="utf-8")
    terminal = TERMINAL.read_text(encoding="utf-8")
    style = extract(index, "<style>", "</style>")
    scoped = "".join(scope_rule(r) for r in split_rules(style))
    body = extract(index, "<body>", "</body>")
    body = body.replace('id=chart>', 'id=brief-chart>')
    body = body.replace("$('chart')", "$('brief-chart')")
    body = body.replace('id=news>', 'id=brief-news>')
    body = body.replace('id=nmore', 'id=brief-nmore')
    body = body.replace('id=nbtn', 'id=brief-nbtn')
    body = body.replace("$('nbtn')", "$('brief-nbtn')")
    body = body.replace("$('nmore')", "$('brief-nmore')")
    body = body.replace('aria-controls=nmore', 'aria-controls=brief-nmore')
    body = body.replace("document.querySelectorAll('main section')", "document.querySelectorAll('#view-briefing main section')")
    body = body.replace("document.querySelectorAll('main li, main td:first-child, main h2')", "document.querySelectorAll('#view-briefing main li, #view-briefing main td:first-child, #view-briefing main h2')")
    body = body.replace("document.querySelectorAll('.badge')", "document.querySelectorAll('#view-briefing .badge')")
    body = body.replace("document.querySelectorAll('.bands')", "document.querySelectorAll('#view-briefing .bands')")
    body = body.replace("document.querySelectorAll('.needle')", "document.querySelectorAll('#view-briefing .needle')")
    body = body.replace("document.querySelectorAll('.score')", "document.querySelectorAll('#view-briefing .score')")
    body = body.replace("document.querySelectorAll('.num')", "document.querySelectorAll('#view-briefing .num')")
    # Keep briefing header/tape/main/footer inside the briefing view.
    body = (
        '<div id="view-briefing">'
        + body
        + "</div>"
    )
    app = extract(terminal, '<div id="app">', "</div>\n  <script")
    # extract() drops the opening tag; restore it. The last closing </div> of #app
    # is included only if we search carefully. Use a regex instead.
    m = re.search(r'<div id="app">.*?</footer>\s*</div>', terminal, re.S)
    if not m:
        raise SystemExit("could not extract terminal #app")
    app_html = m.group(0)
    app_html = app_html.replace(
        "in <code>data/</code> by a GitHub Actions job",
        "in <code>docs/data/</code> by a GitHub Actions job",
    )
    app_html = app_html.replace(
        'href="https://github.com/piyaster11/market-terminal"',
        'href="https://github.com/piyaster11/piyaster-market-dashboard"',
    )

    switcher = """
<nav class="view-switch" role="tablist" aria-label="Dashboard view">
  <div class="view-switch-inner">
    <button type="button" role="tab" data-view="briefing" class="is-on" aria-selected="true">Morning Briefing</button>
    <button type="button" role="tab" data-view="terminal" aria-selected="false">Market Terminal</button>
  </div>
  <div class="view-note">Type NVDA GP, AAPL HDS, or BTC BTST in the terminal.</div>
</nav>
"""
    terminal_wrap = f'<div id="view-terminal" hidden>{app_html}</div>'
    extra_css = """
.view-switch{position:sticky;top:0;z-index:80;background:#000;border-bottom:2px solid #ff9f1c;padding:8px 12px calc(8px + env(safe-area-inset-top))}
.view-switch-inner{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.view-switch button{flex:1 1 140px;min-height:44px;border:1px solid #262626;background:#151515;color:#e8e8e8;border-radius:6px;font:700 14px ui-monospace,Menlo,monospace;cursor:pointer}
.view-switch button.is-on{background:#ff9f1c;color:#000;border-color:#ff9f1c}
.view-note{color:#8a8a8a;font:12px/1.4 ui-monospace,Menlo,monospace;margin-top:6px}
#view-terminal[hidden],#view-briefing[hidden]{display:none!important}
#view-terminal{min-height:calc(100vh - 92px)}
#view-terminal #app{min-height:calc(100vh - 92px)}
@media(max-width:760px){.view-note{font-size:11px}}
"""
    extra_js = """
<script>
(function(){
  const buttons=[...document.querySelectorAll('.view-switch [data-view]')];
  const briefing=document.getElementById('view-briefing');
  const terminal=document.getElementById('view-terminal');
  function show(name){
    const term=name==='terminal';
    briefing.hidden=term; terminal.hidden=!term;
    buttons.forEach(b=>{const on=b.dataset.view===name;b.classList.toggle('is-on',on);b.setAttribute('aria-selected',on?'true':'false')});
    const hash=term?'#terminal':'#briefing';
    if(location.hash!==hash) history.replaceState(null,'',hash);
    if(term) requestAnimationFrame(()=>{window.dispatchEvent(new Event('resize')); if(window.TERMINAL_REDRAW) window.TERMINAL_REDRAW();});
  }
  buttons.forEach(b=>b.addEventListener('click',()=>show(b.dataset.view)));
  const start=(location.hash||'').replace('#','').toLowerCase();
  show(start==='terminal'||start==='gp'||start==='hds'||start==='btst'?'terminal':'briefing');
  window.addEventListener('hashchange',()=>{
    const h=(location.hash||'').replace('#','').toLowerCase();
    show(h==='terminal'||h==='gp'||h==='hds'||h==='btst'?'terminal':'briefing');
  });
})();
</script>
"""
    html = f"""<!doctype html><html lang=en><head><meta charset=utf-8>
<meta http-equiv="Cache-Control" content="no-cache, no-store, must-revalidate"><meta http-equiv="Pragma" content="no-cache"><meta http-equiv="Expires" content="0">
<meta name=viewport content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name=theme-color content="#000000"><meta name=apple-mobile-web-app-capable content=yes>
<meta name=apple-mobile-web-app-status-bar-style content=black-translucent>
<link rel=apple-touch-icon href="icon.svg"><link rel=icon href="icon.svg">
<title>Piyaster 99/99 Market Update</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="docs/css/terminal-embed.css">
<style>
{scoped}
{extra_css}
</style></head><body>
{switcher}
{body}
{terminal_wrap}
<script>window.TERMINAL_DATA_BASE = "docs/";</script>
<script src="https://cdn.jsdelivr.net/npm/d3@7/dist/d3.min.js"></script>
<script src="docs/js/terminal.js"></script>
{extra_js}
</body></html>
"""
    # The briefing scripts lived inside the original body; they are already in `body`.
    OUT.write_text(html, encoding="utf-8")
    PREVIEW.write_text(
        """<!doctype html><html lang=en><head><meta charset=utf-8>
<meta http-equiv="Cache-Control" content="no-cache, no-store, must-revalidate">
<meta name=viewport content="width=device-width,initial-scale=1">
<title>Piyaster 99/99 Market Update</title>
<link rel=canonical href="./">
<script>location.replace("./"+location.search+location.hash);</script>
</head><body>
<p><a href="./">Open the live dashboard</a></p>
</body></html>
""",
        encoding="utf-8",
    )
    print(f"wrote {OUT} ({OUT.stat().st_size} bytes) and redirect {PREVIEW}")


if __name__ == "__main__":
    main()
