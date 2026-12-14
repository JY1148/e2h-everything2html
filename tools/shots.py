#!/usr/bin/env python3
"""Screenshot every section of one article for the visual check. Run from the repo root:

    python3 tools/shots.py <article-id>              # en, bi, zh at 390 and 1100 px
    python3 tools/shots.py <article-id> --out DIR    # default: /tmp/e2h-shots/<article-id>
    python3 tools/shots.py <article-id> --charts     # also one PNG per .chart / #map
    python3 tools/shots.py <article-id> --card KEY   # open term card data-k="KEY" instead of the first one

Writes <lang>-<width>-<section-id>.png for each <section id="…">, plus card.png
(the first term card opened at 1100 px, English). Needs playwright.
The checks catch errors and language leaks; these images are for catching ugliness:
overlapping labels, labels missing from bars, clipped text, arrows crossing boxes.
Google Fonts are blocked so a sandbox without internet renders the fallback fonts quickly.
Prints any JS errors and exits 1 if there were some.
"""
import functools, http.server, os, sys, threading
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
flagv = {sys.argv[i + 1] for i, a in enumerate(sys.argv[:-1]) if a in ('--out', '--card')}
args = [a for a in sys.argv[1:] if not a.startswith('--') and a not in flagv]
if not args:
    sys.exit(__doc__)
aid = args[0]
out = sys.argv[sys.argv.index('--out') + 1] if '--out' in sys.argv else f'/tmp/e2h-shots/{aid}'
card = sys.argv[sys.argv.index('--card') + 1] if '--card' in sys.argv else None
charts = '--charts' in sys.argv
path = f'articles/{aid}/index.html'
if not os.path.exists(os.path.join(ROOT, path)):
    sys.exit(f'no such article: {path}')
os.makedirs(out, exist_ok=True)

class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=ROOT))
port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()

n = 0; errors = 0
with sync_playwright() as p:
    b = p.chromium.launch()
    for lang in ('en', 'bi', 'zh'):
        for w in (390, 1100):
            pg = b.new_page(viewport={'width': w, 'height': 900}, has_touch=w < 500, is_mobile=w < 500)
            errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
            pg.route('**/fonts.googleapis.com/**', lambda r: r.abort())
            pg.goto(f'http://127.0.0.1:{port}/{path}?lang={lang}'); pg.wait_for_timeout(1500)
            for sid in pg.eval_on_selector_all('section[id]', 'els => els.map(e => e.id)'):
                pg.locator(f'section#{sid}').screenshot(path=f'{out}/{lang}-{w}-{sid}.png'); n += 1
            if charts:
                for i, el in enumerate(pg.locator('.chart, #map').all()):
                    if el.is_visible() and el.bounding_box()['height'] > 0:
                        el.screenshot(path=f'{out}/chart-{lang}-{w}-{i}.png'); n += 1
            if errs: errors += 1; print(f'{lang} {w}: JS errors {errs[:2]}')
            pg.close()
    pg = b.new_page(viewport={'width': 1100, 'height': 900})
    pg.route('**/fonts.googleapis.com/**', lambda r: r.abort())
    pg.goto(f'http://127.0.0.1:{port}/{path}?lang=en'); pg.wait_for_timeout(1500)
    t = pg.locator(f'.t[data-k="{card}"]' if card else '.t[data-k]').first
    if t.count():
        t.scroll_into_view_if_needed(); t.click(); pg.wait_for_timeout(500)
        pg.screenshot(path=f'{out}/card.png'); n += 1
    b.close()
srv.shutdown()
print(f'{n} screenshots in {out}')
sys.exit(1 if errors else 0)
