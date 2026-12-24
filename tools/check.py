#!/usr/bin/env python3
"""Repo checks for e2h. Run from the repo root:

    python3 tools/check.py            # static checks (no dependencies)
    python3 tools/check.py --browser  # + render every article in en/zh/bi at 390 and 1100 px (needs playwright)

Exit code 0 = all good. Every failure prints one line starting with FAIL.
"""
import json, os, re, sys
from html.parser import HTMLParser

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CJK = re.compile(r'[\u3400-\u9fff\u3000-\u303f\uff00-\uffef]')
fails = []
def fail(msg): fails.append(msg); print('FAIL', msg)
def ok(msg): print('ok  ', msg)
def read(p): return open(os.path.join(ROOT, p), encoding='utf-8').read()

# ---------- articles.js ----------
arts_src = read('articles.js')
ids = re.findall(r'\bid:\s*"([^"]+)"', arts_src)
paths = re.findall(r'\bpath:\s*"([^"]+)"', arts_src)
if len(ids) != len(paths): fail('articles.js: every entry needs id and path')
for field in ('title', 'note'):
    for m in re.finditer(field + r':\s*\{([^}]*)\}', arts_src):
        if 'en:' not in m.group(1) or 'zh:' not in m.group(1):
            fail(f'articles.js: {field} must be {{en, zh}}: {m.group(0)[:60]}')
if len(set(ids)) != len(ids): fail('articles.js: duplicate id')
ART = dict(zip(ids, paths))
topic_keys = set(re.findall(r'\bkey:\s*"([^"]+)"', arts_src))
for aid, t in re.findall(r'\bid:\s*"([^"]+)"[^}]*?\btopic:\s*"([^"]+)"', arts_src, flags=re.S):
    if t not in topic_keys: fail(f'articles.js: {aid} has topic "{t}", which is not in TOPICS')
if len(re.findall(r'\btopic:\s*"', arts_src)) < len(ids): fail('articles.js: every article needs a topic (see TOPICS)')
for aid in ids:
    m = re.search(r'\bid:\s*"' + re.escape(aid) + r'"[^}]*?\bimage:\s*"([^"]+)"', arts_src, flags=re.S)
    if not m: fail(f'articles.js: {aid} has no image (the head image, also used as its card on the home page)')
    elif not os.path.exists(os.path.join(ROOT, m.group(1))): fail(f'articles.js: {aid} image {m.group(1)} does not exist')

# ---------- per-article static checks ----------
class Walk(HTMLParser):
    """Finds CJK text outside lang="zh" elements, and lang="zh" elements without a lang="en" sibling just before."""
    VOID = {'br','img','input','meta','link','hr','source','wbr','area','col','embed','track','param'}
    def __init__(self):
        super().__init__(); self.stack = []; self.leaks = []; self.unpaired = []
        self.prev = [None]   # last closed element's lang per depth
        self.dataa = set(); self.skip = 0
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if 'data-a' in a: self.dataa.add(a['data-a'])
        if tag in ('script', 'style'): self.skip += 1
        if a.get('lang') == 'zh' and self.prev[-1] != 'en':
            self.unpaired.append(self.getpos()[0])
        if tag in self.VOID: self.prev[-1] = a.get('lang'); return
        self.stack.append((tag, a.get('lang'))); self.prev.append(None)
    def handle_endtag(self, tag):
        if tag in ('script', 'style'): self.skip = max(0, self.skip - 1)
        if tag in self.VOID: return
        while self.stack:
            t, lang = self.stack.pop(); self.prev.pop()
            if t == tag: self.prev[-1] = lang; break
    def handle_data(self, d):
        if self.skip or not d.strip(): return
        if d.strip(): pass
        in_zh = any(l == 'zh' for _, l in self.stack)
        if not in_zh and CJK.search(d):
            self.leaks.append((self.getpos()[0], d.strip()[:40]))
        # text between paired spans resets pairing
        if d.strip() and self.prev: self.prev[-1] = None

gloss_keys = {}
dataa = {}
for aid, path in ART.items():
    if not os.path.exists(os.path.join(ROOT, path)):
        fail(f'{aid}: file missing: {path}'); continue
    src = read(path)
    head = src[:src.find('</head>')]
    if "setAttribute('data-lang'" not in head: fail(f'{aid}: inline language head script missing (copy from templates/article.html)')
    if 'html[data-lang=en] [lang=zh]' not in src: fail(f'{aid}: [lang] CSS rules missing')
    for lib in ('articles.js', 'concepts.js', 'lib/e2h-layers.js'):
        if lib not in src: fail(f'{aid}: does not load {lib}')
    if 'id="modebar"' not in src: fail(f'{aid}: no <div id="modebar">')
    if not re.search(r"E2H\.init\(\{\s*article:\s*'" + re.escape(aid) + "'", src):
        fail(f"{aid}: E2H.init must start with article:'{aid}'")
    # gloss keys: lines like " key:{t:" inside E2H.init
    gi = src.find('E2H.init(')
    gloss_keys[aid] = set(re.findall(r'^\s*([a-z0-9_]+):\{t:', src[gi:], re.M)) if gi > -1 else set()
    used = {k for k in re.findall(r'data-k="([^"]+)"', src) if '${' not in k}
    for k in sorted(used - gloss_keys[aid]): fail(f'{aid}: data-k="{k}" has no gloss card')
    w = Walk(); w.feed(src[src.find('<body'):])
    dataa[aid] = w.dataa
    for ln, t in w.leaks[:10]: fail(f'{aid}: Chinese text outside a lang="zh" element (line ~{ln}): {t}')
    for ln in w.unpaired[:10]: fail(f'{aid}: lang="zh" element without an English sibling right before it (line ~{ln})')
    if re.search(r'\bid="[ab]-', src): fail(f'{aid}: concept anchors must be data-a, not id (ids repeat across language pairs)')
    # JS: string literals with CJK must sit inside LK( / L( / LB( calls. Heuristic: flag lines with CJK and none of those.
    js = src[src.rfind('<script>'):]
    for i, line in enumerate(js.splitlines()):
        if CJK.search(line) and not re.search(r'\b(LK|L|LB)\(|zh:|lang="zh"', line):
            fail(f'{aid}: script line with Chinese but no LK/L/LB: {line.strip()[:70]}')
    ok(f'{aid}: static checks done')

# ---------- concepts.js ----------
csrc = read('concepts.js')
for m in re.finditer(r'\{\s*a:\s*"([^"]+)",\s*anchor:\s*"([^"]+)",\s*k:\s*"([^"]+)"', csrc):
    a, anchor, k = m.groups()
    if a not in ART: fail(f'concepts.js: unknown article {a}'); continue
    if anchor not in dataa.get(a, set()): fail(f'concepts.js: {a} has no element with data-a="{anchor}"')
    if k not in gloss_keys.get(a, set()): fail(f'concepts.js: {a} has no gloss card "{k}"')
for m in re.finditer(r'(name|rel|say|note):\s*\{([^}]*)\}', re.sub(r'^\s*//.*$', '', csrc, flags=re.M)):
    if 'en:' not in m.group(2) or 'zh:' not in m.group(2): fail(f'concepts.js: {m.group(1)} must be {{en, zh}}')
ok('concepts.js checked')

# ---------- design anti-patterns (distilled from impeccable's craft floor, anthropics/skills frontend-design,
# visual-explainer's style guide and guizang's checklist). Each one reads as "generated by default", not chosen.
EMOJI = re.compile('[\U0001F300-\U0001FAFF\u2600-\u26FF]')
def antipatterns(name, src):
    body = re.sub(r'<script.*?</script>', '', src, flags=re.S)
    css = ' '.join(re.findall(r'<style>(.*?)</style>', src, flags=re.S))
    if re.search(r'class="(kick|kicker|eyebrow)\b', body): fail(f'{name}: eyebrow/kicker label above a heading; delete it (the heading carries the claim)')
    if re.search(r'(-webkit-)?background-clip:\s*text', css): fail(f'{name}: gradient text; use weight or size instead')
    for rule in re.findall(r'\{([^{}]*)\}', css):
        if re.search(r'border-left:\s*[2-9]px', rule) and 'border-radius' in rule:
            fail(f'{name}: a coloured bar down one side of a rounded box ({rule[:60]}…); use a full border or a tint')
    if re.search(r'animation:[^;}]*infinite', css): fail(f'{name}: an infinite CSS animation (decorative loop); motion should show change, once')
    for h in re.findall(r'<h1[^>]*>(.*?)</h1>', body, flags=re.S):
        extra = [t for t in re.findall(r'<(\w+)([^>]*)>', h) if not (t[0] == 'span' and ('lang=' in t[1] or 'class="t"' in t[1]))]
        if extra: fail(f'{name}: the h1 styles one phrase differently ({extra[0][0]}{extra[0][1][:30]}); keep the headline one voice')
    txt = re.sub(r'<[^>]+>', ' ', body)
    if EMOJI.search(txt): fail(f'{name}: emoji or pictographs used as icons ({EMOJI.search(txt).group(0)}); draw an SVG icon')
for aid, path in ART.items(): antipatterns(aid, read(path))
antipatterns('index.html', read('index.html'))
ok('design anti-patterns checked')

for f in ('README.md', 'README.zh.md', 'README.zh-en.md'):
    if not os.path.exists(os.path.join(ROOT, f)): fail(f'{f} missing')

# ---------- browser render ----------
if '--browser' in sys.argv:
    import functools, http.server, threading
    from playwright.sync_api import sync_playwright
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=ROOT))
    port = srv.server_address[1]; threading.Thread(target=srv.serve_forever, daemon=True).start()
    LEAK = r"""(()=>{const bad=[];const tw=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
      while(n=tw.nextNode()){const t=n.textContent.trim();if(!t)continue;const el=n.parentElement;
      if(!el||el.closest('script,style,.e2h-lang,.e2h-fab'))continue;if(!el.getClientRects().length)continue;
      if(/[\u3400-\u9fff]/.test(t))bad.push(t.slice(0,40));}return bad.slice(0,8)})()"""
    with sync_playwright() as p:
        b = p.chromium.launch()
        for aid, path in ART.items():
            for lang in ('en', 'zh', 'bi'):
                for w in (390, 1100):
                    pg = b.new_page(viewport={'width': w, 'height': 850}, has_touch=w < 500, is_mobile=w < 500)
                    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
                    pg.goto(f'http://127.0.0.1:{port}/{path}?lang={lang}'); pg.wait_for_timeout(1200)
                    pg.evaluate("document.querySelectorAll('details').forEach(d=>d.open=true)"); pg.wait_for_timeout(600)
                    sw = pg.evaluate('document.documentElement.scrollWidth')
                    if errs: fail(f'{aid} {lang} {w}: JS errors {errs[:2]}')
                    if sw > w + 1: fail(f'{aid} {lang} {w}: page scrolls sideways ({sw}px)')
                    if lang == 'en':
                        leak = pg.evaluate(LEAK)
                        if leak: fail(f'{aid} en {w}: visible Chinese {leak}')
                    pg.close()
            ok(f'{aid}: rendered in en/zh/bi at 390/1100')
        # home page: renders in every language and width, no sideways scroll, no Chinese in English
        for lang in ('en', 'zh', 'bi'):
            for w in (390, 1100):
                pg = b.new_page(viewport={'width': w, 'height': 850}, has_touch=w < 500, is_mobile=w < 500)
                errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
                pg.goto(f'http://127.0.0.1:{port}/index.html?lang={lang}'); pg.wait_for_timeout(1200)
                if errs: fail(f'home {lang} {w}: JS errors {errs[:2]}')
                if pg.evaluate('document.documentElement.scrollWidth') > w + 1: fail(f'home {lang} {w}: page scrolls sideways')
                if pg.locator('a[data-article]').count() < len(ART): fail(f'home {lang} {w}: not every article is listed')
                # minimum requirement: every topic tile (with its count) is fully visible without scrolling
                below = pg.evaluate("[...document.querySelectorAll('.ov .tile')].filter(t=>t.getBoundingClientRect().bottom>innerHeight).map(t=>t.innerText.split('\\n').join(' '))")
                if not pg.locator('.ov .tile').count() or below: fail(f'home {lang} {w}: topic counts not all above the fold {below}')
                if lang == 'en':
                    leak = pg.evaluate(LEAK)
                    if leak: fail(f'home en {w}: visible Chinese {leak}')
                pg.close()
        ok('home page rendered in en/zh/bi at 390/1100')
        # links and buttons don't end in an arrow glyph ("Read →"): name the action instead
        for name, path in [('index.html', 'index.html')] + list(ART.items()):
            pg = b.new_page(viewport={'width': 1100, 'height': 850})
            pg.goto(f'http://127.0.0.1:{port}/{path}?lang=en'); pg.wait_for_timeout(900)
            arrows = pg.evaluate("[...document.querySelectorAll('a,button')].filter(e=>e.offsetParent).map(e=>e.innerText.trim()).filter(t=>/[→↗]$/.test(t))")
            if arrows: fail(f'{name}: link or button text ends in an arrow: {arrows[:4]}')
            pg.close()
        ok('no arrow-suffixed links')
        # every article has the floating Home + Language buttons
        for aid, path in ART.items():
            pg = b.new_page(viewport={'width': 390, 'height': 850})
            pg.goto(f'http://127.0.0.1:{port}/{path}?lang=zh'); pg.wait_for_timeout(800)
            if not (pg.locator('.e2h-fab .home').count() and pg.locator('.e2h-fab .lng').count()):
                fail(f'{aid}: missing floating Home / Language buttons')
            pg.close()
        ok('floating buttons present on every article')
        # animated diagrams: the engine's own geometry check (diagram-design connector and layout rules), at both widths
        for aid, path in ART.items():
            for w in (390, 1100):
                pg = b.new_page(viewport={'width': w, 'height': 850}, is_mobile=w < 500, has_touch=w < 500)
                pg.goto(f'http://127.0.0.1:{port}/{path}?lang=zh'); pg.wait_for_timeout(1500)
                res = pg.evaluate("[...document.querySelectorAll('.e2h-anim')].map(e=>[e.querySelector('.an-k')?.innerText||'', e.dataset.geom||'unchecked'])")
                for name, g in res:
                    if g == 'unchecked': fail(f'{aid} {w}px: diagram "{name}" never drew')
                    elif g != '[]': fail(f'{aid} {w}px: diagram "{name}": {g}')
                pg.close()
        ok('animated diagrams pass the geometry check at 390 and 1100 px')
        # old hub links (#id) redirect to the article
        for aid, path in ART.items():
            pg = b.new_page(viewport={'width': 1100, 'height': 850})
            pg.goto(f'http://127.0.0.1:{port}/index.html?lang=en#{aid}'); pg.wait_for_timeout(1200)
            if path not in pg.url: fail(f'#{aid} did not redirect to {path}')
            pg.close()
        ok('old #id links redirect')
        # deep links from concepts
        for m in re.finditer(r'a:\s*"([^"]+)",\s*anchor:\s*"([^"]+)"', csrc):
            a, anchor = m.groups()
            pg = b.new_page(viewport={'width': 1100, 'height': 850})
            pg.goto(f'http://127.0.0.1:{port}/index.html?lang=en#{a}/{anchor}'); pg.wait_for_timeout(2500)
            if not (pg.locator('.e2h-pop').count() and pg.locator('.e2h-pop').first.is_visible()):
                fail(f'deep link #{a}/{anchor} did not open a card')
            pg.close()
        ok('deep links checked')
        b.close()
    srv.shutdown()

print('\n' + ('ALL CHECKS PASSED' if not fails else f'{len(fails)} problem(s)'))
sys.exit(1 if fails else 0)
