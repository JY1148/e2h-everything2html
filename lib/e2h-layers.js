/* e2h-layers: three-level information layering for e2h articles.
   Level 1: always visible. Level 2: term cards, chart tooltips, folds (hover / click; bottom sheet on touch).
   Level 3: links inside level-2 cards (external sources, or in-page "#id" targets that open folds).

   Page usage:
     <span class="t" data-k="key">术语</span>          term with a card in E2H.gloss[key]
     <details class="fold" id="x"><summary>…</summary>…</details>   folded level-2 block
     <div id="modebar"></div>                          where the 速读 / 全部展开 switch goes
     E2H.init({gloss:{key:{t:'标题',b:'正文 HTML',l:[['链接文字','https://…或 #id','域名']]}}})
     E2H.bind(d3Selection, d => html)                  chart tooltip (hover) + pinned card (click / tap)

   Languages (en / zh / bi): the page head runs lib/e2h-lang-head.js inline (sets html[data-lang] and L/LB/T/TB).
     Static text:  <p><span lang="en">…</span><span lang="zh">…</span></p>   pair at block level, never mid-sentence
     JS strings:   L(en,zh)  short labels, SVG text (bi -> English)
                   LB(en,zh) HTML blocks (bi -> both, Chinese below)
                   T({en,zh}) / TB({en,zh}) the same for {en,zh} objects
     Gloss/concept/article fields may be plain strings or {en,zh} objects.
     Deep-link anchors on terms use data-a="…" (ids would repeat across the two languages).
*/
(function(){
const css=`
html[data-lang=en] [lang=zh],html[data-lang=zh] [lang=en]{display:none!important}
html[data-lang=bi] [lang=zh]{display:block;opacity:.8;font-size:.92em;margin-top:.2em}
html[data-lang=bi] svg [lang=zh]{display:none}
.e2h-fab{position:fixed;top:calc(12px + env(safe-area-inset-top,0px));right:12px;z-index:40;display:flex;gap:8px;font:600 14px/1 Inter,"Noto Sans SC",system-ui,sans-serif}
.e2h-fab .b{display:inline-flex;align-items:center;justify-content:center;gap:7px;height:44px;min-width:44px;padding:0 15px;border-radius:22px;border:1px solid rgba(255,255,255,.16);background:rgba(18,18,22,.74);color:#fff;font:inherit;text-decoration:none;cursor:pointer;-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 8px 28px rgba(0,0,0,.3);transition:transform .15s,background .15s}
.e2h-fab .b:hover{transform:translateY(-1px);background:rgba(34,34,40,.9)}
.e2h-fab .b:focus-visible{outline:2px solid var(--acc-l2,#fff);outline-offset:2px}
.e2h-fab svg{width:18px;height:18px;flex:none}
.e2h-fab .lw{position:relative}
.e2h-fab .menu{position:absolute;top:52px;right:0;min-width:176px;display:none;padding:6px;border-radius:14px;background:rgba(22,22,27,.96);border:1px solid rgba(255,255,255,.14);box-shadow:0 14px 40px rgba(0,0,0,.4);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px)}
.e2h-fab .menu.open{display:grid;gap:2px}
.e2h-fab .menu button{display:flex;justify-content:space-between;align-items:center;gap:12px;min-height:44px;padding:0 12px;border:0;border-radius:10px;background:none;color:#fff;font:500 14.5px/1 Inter,"Noto Sans SC",system-ui,sans-serif;text-align:left;cursor:pointer}
.e2h-fab .menu button:hover{background:rgba(255,255,255,.08)}
.e2h-fab .menu button.on{color:var(--acc-l2,#fff);font-weight:700}
.e2h-fab .menu button.on::after{content:"✓"}
@media(max-width:560px){.e2h-fab .home .lb{display:none}.e2h-fab .b{padding:0 12px}}
html.e2h-has-fab body{padding-top:44px}
@media print{.e2h-fab{display:none!important}}
.t[data-k]{border-bottom:1.5px dotted var(--acc-l2,currentColor);cursor:help;transition:background .15s}
.t[data-k]:hover,.t[data-k].on{background:var(--hl-l2,rgba(127,127,127,.18));border-radius:3px}
.t[data-k]:focus-visible{outline:2px solid var(--acc-l2,currentColor);outline-offset:2px;border-radius:3px}
.e2h-pop{position:absolute;z-index:50;width:min(340px,calc(100vw - 24px));background:var(--pop-bg,#fff);color:var(--pop-ink,#141018);border:1px solid var(--pop-line,rgba(0,0,0,.08));border-radius:14px;padding:14px 16px 12px;box-shadow:0 14px 44px rgba(0,0,0,.35);font:14px/1.62 Inter,"Noto Sans SC",system-ui,sans-serif}
.e2h-pop.tip{width:min(260px,calc(100vw - 24px));padding:9px 12px;font-size:13px;pointer-events:none}
.e2h-lv{font-size:11px;font-weight:700;color:var(--pop-acc,#a3324a);margin-bottom:3px}
.e2h-h{display:block;font-size:16px;font-weight:700;margin-bottom:4px;line-height:1.35}
.e2h-l3{border-top:1px solid var(--pop-line,#eadfee);margin-top:10px;padding-top:4px;display:grid}
.e2h-l3 a{display:flex;justify-content:space-between;gap:10px;align-items:baseline;color:var(--pop-link,#5b2a86);text-decoration:none;padding:7px 0;font-size:13.5px;min-height:34px}
.e2h-l3 a:hover{text-decoration:underline}
.e2h-l3 a>span:not(.lt){color:var(--pop-mute,#8a7a95);font-size:12px;white-space:nowrap}.e2h-l3 a .lt{color:inherit}
.e2h-x{position:absolute;right:8px;top:6px;background:none;border:0;color:var(--pop-mute,#8a7a95);font-size:13px;min-height:32px;padding:4px 8px;cursor:pointer}
.e2h-dim{position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:59}
.e2h-sheet{position:fixed;left:0;right:0;bottom:0;z-index:60;max-height:78vh;overflow:auto;background:var(--pop-bg,#fff);color:var(--pop-ink,#141018);border-radius:18px 18px 0 0;padding:10px 18px calc(18px + env(safe-area-inset-bottom));box-shadow:0 -10px 40px rgba(0,0,0,.4);font:15px/1.65 Inter,"Noto Sans SC",system-ui,sans-serif}
.e2h-sheet .grab{width:40px;height:5px;border-radius:3px;background:var(--pop-line,#d9cde0);margin:0 auto 10px}
.e2h-sheet .e2h-h{font-size:18px}
.e2h-sheet .e2h-l3 a{font-size:14.5px;min-height:44px;align-items:center;border-bottom:1px solid var(--pop-line,#f2ebf5)}
.e2h-mode{display:inline-flex;border:1px solid var(--line,rgba(127,127,127,.4));border-radius:22px;padding:3px;gap:2px;margin-top:14px}
.e2h-mode button{border:0;background:none;color:inherit;font:inherit;font-size:14px;padding:6px 14px;border-radius:18px;min-height:36px;cursor:pointer}
.e2h-mode button.on{background:var(--acc-l2,#888);color:var(--mode-on-ink,#fff);font-weight:600}
.e2h-legend{font-size:12.5px;opacity:.8;margin-top:8px}
.e2h-legend i{display:inline-block;width:20px;border-bottom:1.5px dotted currentColor;vertical-align:middle;margin:0 4px 0 10px}
details.fold{margin-top:16px;border-radius:12px;background:var(--fold-bg,rgba(127,127,127,.08))}
details.fold>summary{cursor:pointer;list-style:none;display:flex;align-items:center;gap:8px;padding:12px 16px;min-height:48px;font-weight:600;font-size:15px;color:var(--acc-l2,inherit)}
details.fold>summary::-webkit-details-marker{display:none}
details.fold>summary::before{content:"+";display:inline-grid;place-items:center;width:22px;height:22px;border-radius:50%;border:1.5px solid currentColor;font-size:15px;line-height:1;flex:none}
details.fold[open]>summary::before{content:"−"}
details.fold>.fb{padding:2px 16px 16px}
.e2h-gl{display:none;margin-top:18px;border-top:1px dashed var(--line,rgba(127,127,127,.4));padding-top:10px}
.e2h-gl>p{font-size:12px;opacity:.75;margin:0 0 6px}
.e2h-gl .card{background:var(--fold-bg,rgba(127,127,127,.08));border-radius:10px;padding:10px 14px;margin:8px 0;font-size:14.5px}
.e2h-gl .card b{display:block}
.e2h-gl .card .e2h-l3{border-color:var(--line,rgba(127,127,127,.3))}
.e2h-gl .card .e2h-l3 a{color:var(--acc-l2,inherit)}
.mode-full .e2h-gl{display:block}
.t[data-k].xl::after{content:"↔";font-size:.72em;margin-left:2px;color:var(--acc-l2,currentColor);vertical-align:super;line-height:0}
.e2h-xa{margin-top:12px;padding:10px 12px;border-radius:10px;background:var(--pop-x-bg,rgba(91,42,134,.07));border-left:3px solid var(--pop-link,#5b2a86)}
.e2h-xa .e2h-lv{margin-bottom:2px}.e2h-xa .rel{font-size:12.5px;color:var(--pop-mute,#8a7a95);margin-bottom:4px}
.e2h-xa p{margin:4px 0;font-size:13.5px}.e2h-xa .nt{font-size:12.5px;color:var(--pop-mute,#8a7a95)}
.e2h-xa a{display:block;color:var(--pop-link,#5b2a86);font-weight:600;text-decoration:none;font-size:13.5px;padding:6px 0 0;min-height:30px}
.e2h-flash{animation:e2hf 1.6s ease-out 2}@keyframes e2hf{0%{background:var(--hl-l2,rgba(127,127,127,.3))}100%{background:transparent}}
.e2h-argwrap{padding-top:26px;padding-bottom:4px}
.e2h-anim{margin-top:16px;border:1px solid var(--line,rgba(127,127,127,.3));border-radius:10px;padding:12px 14px;background:var(--fold-bg,rgba(127,127,127,.06))}
.e2h-anim:focus-visible{outline:2px solid var(--acc-l2,currentColor);outline-offset:3px}
.e2h-anim .an-top{display:flex;align-items:center;gap:10px;min-height:44px}
.e2h-anim .an-k{flex:1;font-size:13px;font-weight:700;letter-spacing:.02em;color:var(--acc-l2,inherit)}
.e2h-anim .an-ctl{display:flex;gap:6px}
@media(max-width:560px){.e2h-anim .an-top{flex-wrap:wrap}.e2h-anim .an-k{flex-basis:100%}}
.e2h-anim .an-ctl button{width:44px;height:44px;border-radius:22px;border:1px solid var(--line,rgba(127,127,127,.35));background:none;color:inherit;font:600 15px/1 system-ui,sans-serif;cursor:pointer}
.e2h-anim .an-ctl button:hover{border-color:var(--acc-l2,currentColor)}
.e2h-anim .an-ctl button:disabled{opacity:.35;cursor:default}
.e2h-anim .an-svg svg{display:block;width:100%;overflow:visible}
.e2h-anim .an-n rect.bx{fill:var(--bg,#fff);stroke:var(--line,rgba(127,127,127,.45));stroke-width:1;transition:stroke .3s,stroke-width .3s,fill .3s}
.e2h-anim .an-n rect.tint{fill:transparent;transition:fill .3s}
.e2h-anim .an-n text{fill:var(--ink,currentColor);font:600 13px/1.2 Inter,"Noto Sans SC",system-ui,sans-serif;pointer-events:none}
.e2h-anim .an-n text.stt{font-weight:500;font-size:11.5px;fill:var(--mute,currentColor)}
.e2h-anim .an-n{transition:opacity .3s}
.e2h-anim .an-n.dim{opacity:.45}
.e2h-anim .an-n.on rect.bx{stroke:var(--ink,currentColor);stroke-width:1.6}
.e2h-anim .an-n.on rect.tint{fill:color-mix(in srgb,var(--ink,#888) 5%,transparent)}
.e2h-anim .an-n.fx rect.bx{stroke:var(--nc,var(--acc-l2,#888));stroke-width:2.4}
.e2h-anim .an-n.fx rect.tint{fill:color-mix(in srgb,var(--nc,var(--acc-l2,#888)) 14%,transparent)}
.e2h-anim .an-n.fx text.stt{fill:var(--nc,var(--acc-l2,currentColor));font-weight:700}
.e2h-anim .an-n.bad rect.bx{stroke:#d93a2f;stroke-width:2.2;stroke-dasharray:5 3}
.e2h-anim .an-n.bad rect.tint{fill:rgba(217,58,47,.12)}
.e2h-anim .an-n.off{opacity:.38}.e2h-anim .an-n.off rect.bx{stroke-dasharray:2 3}
.e2h-anim .an-n .bdg{display:none}.e2h-anim .an-n.bad .bdg.b,.e2h-anim .an-n.off .bdg.o{display:inline}
.e2h-anim .an-n .bdg circle{stroke:var(--bg,#fff);stroke-width:2}.e2h-anim .an-n .bdg.b circle{fill:#d93a2f}.e2h-anim .an-n .bdg.o circle{fill:#6b7280}
.e2h-anim .an-n .bdg text{fill:#fff;font:700 11px/1 system-ui,sans-serif}
.e2h-anim .an-n.lk{cursor:pointer}
.e2h-anim .an-e{fill:none;stroke:var(--mute,rgba(127,127,127,.6));stroke-width:1.2;opacity:.55;transition:stroke .3s,opacity .3s}
.e2h-anim .an-e.on{stroke:var(--ink,currentColor);stroke-width:1.8;opacity:1}
.e2h-anim .an-e.bad{stroke:#d93a2f;stroke-width:1.8;opacity:1;stroke-dasharray:5 3}
.e2h-anim .an-t{fill:var(--ec,var(--acc-l2,#888))}.e2h-anim .an-t.bad{fill:#d93a2f}
.e2h-anim .an-cap{min-height:4.4em;margin-top:8px;font-size:15px;line-height:1.6}
.e2h-anim .an-cap b.st{border:0;background:none;padding:0;box-shadow:none;border-radius:0;display:inline-block;min-width:2.6em;color:var(--acc-l2,inherit);font-variant-numeric:tabular-nums}
.e2h-anim .an-cap a{color:var(--acc-l2,inherit);font-weight:600;white-space:nowrap;text-underline-offset:3px}
.e2h-anim .an-dots{display:flex;gap:4px;flex-wrap:wrap;margin-top:4px}
.e2h-anim .an-dots button{width:28px;height:28px;padding:0;border:0;background:none;cursor:pointer;display:grid;place-items:center}
.e2h-anim .an-dots button::after{content:"";width:8px;height:8px;border-radius:50%;background:var(--line,rgba(127,127,127,.5));transition:background .3s,transform .3s}
.e2h-anim .an-dots button.all::after{border-radius:2px;width:9px;height:9px}
.e2h-anim .an-dots button.on::after{background:var(--acc-l2,#888);transform:scale(1.35)}
.e2h-anim .an-help{font-size:12px;opacity:.65;margin-top:2px}
.e2h-anim .an-note{font-size:12px;opacity:.7;margin-top:4px}
.e2h-anim .an-list{display:none;margin:10px 0 0;padding-left:1.4em;font-size:14px;line-height:1.55}
.mode-full .e2h-anim .an-list{display:block}
@media (prefers-reduced-motion:reduce){.e2h-anim .an-list{display:block}.e2h-anim [data-a=play],.e2h-anim [data-a=replay]{display:none}}
@media print{.e2h-anim .an-ctl,.e2h-anim .an-dots,.e2h-anim .an-help,.e2h-anim .an-t{display:none}.e2h-anim .an-list{display:block}}
@media print{.e2h-mode,.e2h-pop,.e2h-sheet,.e2h-dim{display:none!important}.e2h-gl{display:block}details.fold>.fb{display:block}}
/* Chinese typography: room to breathe, proper punctuation, no blotchy 900 weights */
html[data-lang=zh],html[data-lang=bi] [lang=zh]{text-autospace:normal;text-spacing-trim:trim-start;line-break:strict;font-kerning:normal}
html[data-lang=zh] :is(p,li,dd,blockquote,figcaption,td){line-height:1.85;letter-spacing:.02em}
html[data-lang=bi] :is(p,li,dd,blockquote,figcaption,td)>[lang=zh]{line-height:1.8;letter-spacing:.02em}
html[data-lang=zh] :is(.note,.small,.status,.co,.e2h-legend,.an-help){line-height:1.65;letter-spacing:.01em}
html[data-lang=zh] :is(h1,h2,h3),html[data-lang=bi] :is(h1,h2,h3)>[lang=zh]{line-height:1.32;letter-spacing:.01em;font-weight:700}
html[data-lang=zh] h1{letter-spacing:.005em}
/* head image: the article's illustration at the top of its header (also the card image on the home page) */
.e2h-head{margin:0 0 22px;max-width:760px;border-radius:14px;overflow:hidden;aspect-ratio:2/1;border:1px solid var(--line,rgba(127,127,127,.25));background:var(--bg2,rgba(127,127,127,.1))}
.e2h-head img{display:block;width:100%;height:100%;object-fit:cover}
@media(max-width:600px){.e2h-head{aspect-ratio:16/9;border-radius:12px;margin-bottom:16px}}
@media print{.e2h-head{max-height:220px}}
/* ---------- Motion (rebuilt from scratch after micro-interaction patterns; every effect plays once per action, none loop) ---------- */
/* reading progress: a bar at the very top, filled with clip-path so it never squashes */
.e2h-prog{position:fixed;top:0;left:0;right:0;height:3px;z-index:45;pointer-events:none;background:transparent}
.e2h-prog>i{position:absolute;inset:0;background:var(--acc-l2,#888);clip-path:inset(0 calc(100% - var(--p,0%)) 0 0)}
@media print{.e2h-prog{display:none}}
/* segmented control: one pill that slides, leading edge first, trailing edge catching up */
.e2h-mode{position:relative;isolation:isolate}
.e2h-mode .e2h-pill{position:absolute;top:3px;bottom:3px;left:3px;width:0;border-radius:18px;background:var(--acc-l2,#888);z-index:-1;pointer-events:none}
.e2h-mode.has-pill button.on{background:none}
.e2h-mode button{position:relative;transition:color .25s}
/* press: squeeze to 96%, spring back past 100% on release */
.e2h-fab .b,.e2h-mode button,.e2h-anim .an-ctl button,.e2h-press{transition:transform .42s cubic-bezier(.34,1.56,.64,1),background .2s,color .25s}
.e2h-fab .b:active,.e2h-mode button:active,.e2h-anim .an-ctl button:active,.e2h-press:active{transform:scale(.96);transition-duration:.08s}
.e2h-fab .b:active{box-shadow:inset 0 2px 6px rgba(0,0,0,.35)}
/* term cards grow out of the term that opened them; the phone sheet slides up */
.e2h-pop:not(.tip){animation:e2h-pop-in .22s cubic-bezier(.2,.9,.3,1.12)}
@keyframes e2h-pop-in{from{opacity:0;transform:scale(.9)}to{opacity:1;transform:none}}
.e2h-sheet{animation:e2h-sheet-in .28s cubic-bezier(.2,.85,.25,1)}
@keyframes e2h-sheet-in{from{transform:translateY(100%)}to{transform:none}}
.e2h-dim{animation:e2h-fade .2s ease-out}@keyframes e2h-fade{from{opacity:0}to{opacity:1}}
.e2h-fab .menu.open{animation:e2h-pop-in .18s cubic-bezier(.2,.9,.3,1.12);transform-origin:calc(100% - 22px) 0}
/* folds: height eases open when the reader clicks; programmatic opens (Expand all, deep links) stay instant */
details.fold>summary::before{transition:transform .3s cubic-bezier(.34,1.56,.64,1)}
details.fold[open]>summary::before{content:"+";transform:rotate(45deg)}
@supports selector(::details-content){details.fold.anim{interpolate-size:allow-keywords}
 details.fold.anim::details-content{block-size:0;overflow:clip;transition:block-size .34s cubic-bezier(.2,.8,.2,1),content-visibility .34s allow-discrete}
 details.fold.anim[open]::details-content{block-size:auto}}
@media (prefers-reduced-motion:reduce){.e2h-pop,.e2h-sheet,.e2h-dim,.e2h-fab .menu.open{animation:none!important}
 .e2h-mode .e2h-pill,.e2h-fab .b,.e2h-mode button,.e2h-anim .an-ctl button,.e2h-press,details.fold>summary::before{transition:none!important}
 details.fold.anim::details-content{transition:none!important}}
`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);


/* Chinese font stacks: keep each page's serif/sans choice, but put Chinese fonts first in Chinese text so quotes,
   dashes and ellipses use Chinese forms. PingFang SC (macOS) before the Noto webfont for sans. */
(function zhFonts(){const SANS='"PingFang SC","Hiragino Sans GB","Noto Sans SC","Source Han Sans SC","Microsoft YaHei",sans-serif',
  SERIF='"Noto Serif SC","Source Han Serif SC","Songti SC","STSong",serif';
  const pick=el=>el&&/Serif SC|serif\s*$/i.test(getComputedStyle(el).fontFamily)&&!/Sans SC/i.test(getComputedStyle(el).fontFamily)?SERIF:SANS;
  const zhOf=el=>{const z=el&&el.querySelector('[lang=zh]');return z||el;};
  const body=pick(document.querySelector('section p, main p, p')||document.body),head=pick(zhOf(document.querySelector('h1'))||document.body);
  const st=document.createElement('style');st.textContent=`html[data-lang=zh] body,html[data-lang=bi] [lang=zh]{font-family:${body}}
html[data-lang=zh] :is(h1,h2,h3),html[data-lang=bi] :is(h1,h2,h3)>[lang=zh]{font-family:${head}}`;document.head.appendChild(st);})();
const E={gloss:{},mode:'quick'};
const LANG=window.LANG||document.documentElement.dataset.lang||'zh';
const L=window.L||((en,zh)=>LANG==='zh'?zh:en);
const LB=window.LB||((en,zh)=>LANG==='en'?en:LANG==='zh'?zh:`<span lang="en">${en}</span><span lang="zh">${zh}</span>`);
const T=o=>o==null?'':typeof o==='string'?o:L(o.en,o.zh);
const TB=o=>o==null?'':typeof o==='string'?o:LB(o.en,o.zh);
const TE=o=>o==null?'':typeof o==='string'?esc(o):LB(esc(o.en),esc(o.zh));
const touch=()=>matchMedia('(hover: none)').matches||innerWidth<700;
let pop=null,tip=null,sheet=null,dim=null,anchor=null;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

function linksHTML(l){return (l||[]).map(([txt,href,dom])=>{const ext=!href.startsWith('#');return `<a href="${esc(href)}"${ext?' target="_blank" rel="noopener"':' data-in="1"'}><span class="lt">→ ${TE(txt)}</span> <span>${esc(dom||(ext?new URL(href).hostname.replace(/^www\./,''):L('this page','本页')))}</span></a>`;}).join('');}
const LV2T=()=>L('Level 2 · Term','二级 · 术语'),LV2D=()=>L('Level 2 · Data','二级 · 数据');
function cardHTML(g,lv,k){
  const links=linksHTML(g.l);
  return `${lv===null?'':`<div class="e2h-lv">${lv||L('Level 2','二级')}</div>`}${g.t?`<b class="e2h-h">${TB(g.t)}</b>`:''}${g.b?`<div>${TB(g.b)}</div>`:''}${links?`<div class="e2h-l3">${links}</div>`:''}${xlinks(k)}`;
}
function xlinks(k){const C=window.CONCEPTS||[],A=window.ARTICLES||[],me=E.article;if(!me||!k)return '';
  return C.filter(c=>c.in.some(x=>x.a===me&&x.k===k)).map(c=>{const others=c.in.filter(x=>x.a!==me);return others.map(o=>{const art=A.find(a=>a.id===o.a);const here=c.in.find(x=>x.a===me&&x.k===k);
    const tt=art?T(art.title):o.a;
    return `<div class="e2h-xa"><div class="e2h-lv">${L('Across articles','跨文章')} · ${esc(T(c.name))}</div><div class="rel">${L('How they relate: ','两篇的关系：')}${TE(c.rel)}${c.infer?L(' (our inference; the originals do not link them)','（推断，原文没有直接联系）'):''}</div><p><b>${L('Here: ','这一篇：')}</b>${TE(here.say)}</p><p><b>${L(`In “${esc(tt)}”: `,`在《${esc(tt)}》里：`)}</b>${TE(o.say)}</p>${c.note?`<p class="nt">${TE(c.note)}</p>`:''}<a href="${E.hub}${hubQ()}#${esc(o.a)}/${esc(o.anchor)}" target="_top">→ ${L(`See this concept in “${esc(tt)}”`,`去《${esc(tt)}》看这个概念`)}</a></div>`;}).join('');}).join('');}
function hubQ(){return LANG?`?lang=${LANG}`:'';}
function closeAll(){if(pop){pop.remove();pop=null;}if(sheet){sheet.remove();sheet=null;}if(dim){dim.remove();dim=null;}if(anchor){anchor.classList.remove('on');anchor=null;}hideTip();}
function place(el,rect){const pad=12,vw=document.documentElement.clientWidth;el.style.left='0px';el.style.top='0px';
  const w=el.offsetWidth,h=el.offsetHeight;let x=rect.left+scrollX+rect.width/2-w/2;x=Math.max(pad+scrollX,Math.min(x,scrollX+vw-w-pad));
  let y=rect.bottom+scrollY+8;if(rect.bottom+h+16>innerHeight&&rect.top-h-16>0)y=rect.top+scrollY-h-8;el.style.left=x+'px';el.style.top=y+'px';
  const ox=Math.max(12,Math.min(w-12,rect.left+scrollX+rect.width/2-x)),below=y>rect.top+scrollY;el.style.transformOrigin=`${ox}px ${below?0:h}px`;}
function openCard(html,rect,a){closeAll();
  if(touch()){dim=document.createElement('div');dim.className='e2h-dim';dim.onclick=closeAll;
    sheet=document.createElement('div');sheet.className='e2h-sheet';sheet.setAttribute('role','dialog');sheet.innerHTML='<div class="grab"></div><button class="e2h-x" aria-label="'+L('Close','关闭')+'">'+L('Close','关闭')+'</button>'+html;
    document.body.append(dim,sheet);sheet.querySelector('.e2h-x').onclick=closeAll;}
  else{pop=document.createElement('div');pop.className='e2h-pop';pop.setAttribute('role','dialog');pop.innerHTML='<button class="e2h-x" aria-label="'+L('Close','关闭')+'">'+L('Close','关闭')+'</button>'+html;document.body.appendChild(pop);place(pop,rect);pop.querySelector('.e2h-x').onclick=closeAll;}
  if(a){anchor=a;a.classList.add('on');}
}
function showTip(html,x,y){if(touch())return;if(!tip){tip=document.createElement('div');tip.className='e2h-pop tip';document.body.appendChild(tip);}tip.innerHTML=html;
  const vw=document.documentElement.clientWidth,w=tip.offsetWidth,h=tip.offsetHeight;let l=x+scrollX+14,t=y+scrollY+14;if(x+w+30>vw)l=x+scrollX-w-14;if(y+h+30>innerHeight)t=y+scrollY-h-14;tip.style.left=l+'px';tip.style.top=t+'px';}
function hideTip(){if(tip){tip.remove();tip=null;}}
function instant(d,open){d.classList.remove('anim');d.open=open;requestAnimationFrame(()=>requestAnimationFrame(()=>d.classList.add('anim')));}
function goIn(href){const el=typeof href==='string'?document.querySelector(href):href;if(!el)return;closeAll();let d=el.closest('details');while(d){if(!d.open)instant(d,true);d=d.parentElement&&d.parentElement.closest('details');}if(el.tagName==='DETAILS')el.open=true;
  setTimeout(()=>el.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'}),30);}

document.addEventListener('click',e=>{
  const a=e.target.closest('a[data-in]');if(a){e.preventDefault();goIn(a.getAttribute('href'));return;}
  const t=e.target.closest('.t[data-k]');if(t){const g=E.gloss[t.dataset.k];if(g){e.preventDefault();openCard(cardHTML(g,LV2T(),t.dataset.k),t.getBoundingClientRect(),t);}return;}
  if(pop&&!pop.contains(e.target))closeAll();
});
let hoverT=null;
document.addEventListener('mouseover',e=>{if(touch())return;const t=e.target.closest('.t[data-k]');if(!t||t===anchor)return;clearTimeout(hoverT);hoverT=setTimeout(()=>{const g=E.gloss[t.dataset.k];if(g&&t.matches(':hover'))openCard(cardHTML(g,LV2T(),t.dataset.k),t.getBoundingClientRect(),t);},220);});
document.addEventListener('mouseout',e=>{const t=e.target.closest('.t[data-k]');if(t)clearTimeout(hoverT);});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeAll();const t=e.target.closest&&e.target.closest('.t[data-k]');if(t&&(e.key==='Enter'||e.key===' ')){e.preventDefault();t.click();}});
addEventListener('scroll',hideTip,{passive:true});

E.bind=(sel,fn,opts={})=>{sel.style('cursor','pointer')
  .on('mousemove.e2h',(ev,d)=>showTip(`<div class="e2h-lv">${LV2D()}</div>${fn(d,true)}`,ev.clientX,ev.clientY))
  .on('mouseleave.e2h',hideTip)
  .on('click.e2h',(ev,d)=>{ev.stopPropagation();hideTip();const r=ev.target.getBoundingClientRect();const full=fn(d,false);openCard(`<div class="e2h-lv">${LV2D()}</div>${full}${opts.links?`<div class="e2h-l3">${linksHTML(opts.links(d))}</div>`:''}`,{left:ev.clientX,right:ev.clientX,top:ev.clientY,bottom:ev.clientY,width:0,height:0});});
  return sel;};
E.open=(g,lv)=>openCard(cardHTML(g,lv),{left:innerWidth/2,right:innerWidth/2,top:innerHeight/3,bottom:innerHeight/3,width:0,height:0});
E.close=closeAll;


/* Segmented pill: two edges, two speeds. Moving right, the right edge leads; moving left, the left edge leads. */
function movePill(g,animate){const pill=g.querySelector('.e2h-pill'),on=g.querySelector('button.on');if(!pill||!on)return;
  const gl=g.getBoundingClientRect(),r=on.getBoundingClientRect();const bw=g.clientLeft||0,L0=r.left-gl.left-bw,W0=r.width,R0=gl.width-2*bw-(L0+W0);
  const prevL=parseFloat(pill.style.left)||L0,dir=L0>=prevL?1:-1,far=Math.min(1,Math.abs(L0-prevL)/Math.max(1,gl.width));
  const fast=`${Math.round(200+120*far)}ms cubic-bezier(.3,1.25,.5,1)`,slow=`${Math.round(360+220*far)}ms cubic-bezier(.4,1.2,.5,1)`;
  pill.style.transition=animate&&!RM()&&pill.dataset.ready?(dir>0?`left ${slow},right ${fast}`:`left ${fast},right ${slow}`):'none';
  pill.style.width='auto';pill.style.left=L0+'px';pill.style.right=R0+'px';pill.dataset.ready='1';}
/* Reading progress for article pages, exposed as a progressbar. */
function progress(){if(document.querySelector('.e2h-prog'))return;const b=document.createElement('div');b.className='e2h-prog';b.setAttribute('role','progressbar');
  b.setAttribute('aria-label',L('Reading progress','阅读进度'));b.setAttribute('aria-valuemin','0');b.setAttribute('aria-valuemax','100');b.innerHTML='<i></i>';document.body.appendChild(b);
  let q=0;const up=()=>{q=0;const d=document.documentElement,max=d.scrollHeight-innerHeight,p=max>0?Math.min(100,Math.max(0,scrollY/max*100)):0;b.style.setProperty('--p',p.toFixed(2)+'%');b.setAttribute('aria-valuenow',String(Math.round(p)));};
  addEventListener('scroll',()=>{if(!q)q=requestAnimationFrame(up);},{passive:true});addEventListener('resize',up);up();}
function setMode(m){E.mode=m;document.documentElement.classList.toggle('mode-full',m==='full');
  document.querySelectorAll('details.fold').forEach(d=>{if(d.open!==(m==='full'))instant(d,m==='full');else d.classList.add('anim');});
  document.querySelectorAll('.e2h-mode button').forEach(b=>{const on=b.dataset.m===m;b.classList.toggle('on',on);b.setAttribute('aria-checked',String(on));b.tabIndex=on?0:-1;});
  document.querySelectorAll('.e2h-mode').forEach(g=>movePill(g,true));
  try{localStorage.setItem('e2h-mode',m);}catch(e){}}
function findA(id){const hidden=LANG==='zh'?'en':'zh';const c=[...document.querySelectorAll(`[data-a="${CSS.escape(id)}"]`)];
  return c.find(e=>{const l=e.closest('[lang]');return !l||l.getAttribute('lang')!==hidden;})||c[0]||document.getElementById(id);}
function land(){const id=decodeURIComponent(location.hash.slice(1));if(!id)return;const el=findA(id);if(!el)return;goIn(el);
  if(el.matches('.t[data-k]'))setTimeout(()=>{el.classList.add('e2h-flash');const g=E.gloss[el.dataset.k];if(g)openCard(cardHTML(g,LV2T(),el.dataset.k),el.getBoundingClientRect(),el);},700);}
function setLang(l){try{localStorage.setItem('e2h-lang',l);}catch(e){}
  let w=window;try{if(window.top.location.href)w=window.top;}catch(e){}
  const u=new URL(w.location.href);u.searchParams.set('lang',l);w.location.href=u.toString();}
/* Floating top-right buttons: back to the home page, and a language menu. The hub calls E2H.fab({}) without a home link. */
const IC_HOME='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/></svg>';
const IC_LANG='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a14 14 0 0 1 0 18a14 14 0 0 1 0-18"/></svg>';
const LANGS=[['en','English','EN'],['zh','中文','中文'],['bi','English + 中文','EN+中']];
E.fab=(o={})=>{if(document.querySelector('.e2h-fab'))return;const f=document.createElement('div');f.className='e2h-fab';
  const cur=(LANGS.find(x=>x[0]===LANG)||LANGS[1])[2];
  f.innerHTML=(o.home?`<a class="b home" href="${o.home}" aria-label="${L('Back to home','回到首页')}" title="${L('Back to home','回到首页')}">${IC_HOME}<span class="lb">${L('Home','首页')}</span></a>`:'')+
    `<div class="lw"><button class="b lng" aria-haspopup="true" aria-expanded="false" aria-label="${L('Switch language','切换语言')}" title="${L('Switch language','切换语言')}">${IC_LANG}<span>${cur}</span></button><div class="menu" role="menu">${LANGS.map(([k,n])=>`<button role="menuitemradio" aria-checked="${k===LANG}" data-l="${k}"${k===LANG?' class="on"':''}>${n}</button>`).join('')}</div></div>`;
  if(o.home)document.documentElement.classList.add('e2h-has-fab');document.body.appendChild(f);const btn=f.querySelector('.lng'),menu=f.querySelector('.menu');
  const shut=()=>{menu.classList.remove('open');btn.setAttribute('aria-expanded','false');};
  btn.addEventListener('click',e=>{e.stopPropagation();const op=!menu.classList.contains('open');menu.classList.toggle('open',op);btn.setAttribute('aria-expanded',String(op));});
  menu.addEventListener('click',e=>{const b=e.target.closest('button[data-l]');if(!b)return;shut();if(b.dataset.l!==LANG)setLang(b.dataset.l);});
  document.addEventListener('click',e=>{if(!f.contains(e.target))shut();});document.addEventListener('keydown',e=>{if(e.key==='Escape')shut();});};
E.setLang=setLang;E.lang=LANG;E.L=L;E.LB=LB;E.T=T;E.TB=TB;
E.init=(o)=>{Object.assign(E.gloss,o.gloss||{});E.article=o.article||null;E.hub=o.hub||'../../index.html';
  const C=window.CONCEPTS||[];document.querySelectorAll('.t[data-k]').forEach(t=>{if(C.some(c=>c.in.some(x=>x.a===E.article&&x.k===t.dataset.k)))t.classList.add('xl');});
  document.querySelectorAll('.t[data-k]').forEach(t=>{t.tabIndex=0;t.setAttribute('role','button');});
  document.querySelectorAll('details.fold').forEach(d=>{if(!d.querySelector(':scope>.fb')){const fb=document.createElement('div');fb.className='fb';[...d.childNodes].filter(n=>n.nodeName!=='SUMMARY').forEach(n=>fb.appendChild(n));d.appendChild(fb);}});
  document.querySelectorAll('section').forEach(sec=>{const ks=[...new Set([...sec.querySelectorAll('.t[data-k]')].map(t=>t.dataset.k))].filter(k=>E.gloss[k]);if(!ks.length)return;
    const box=document.createElement('div');box.className='e2h-gl';box.innerHTML='<p>'+L('Terms in this section (expanded mode)','本节术语（全部展开模式）')+'</p>'+ks.map(k=>`<div class="card">${cardHTML(E.gloss[k],null,k)}</div>`).join('');
    (sec.querySelector('.w')||sec).appendChild(box);});
  const me=(window.ARTICLES||[]).find(x=>x.id===E.article),hd=document.querySelector('header');
  if(me&&me.image&&hd&&!document.querySelector('.e2h-head')){const f=document.createElement('figure');f.className='e2h-head';
    f.innerHTML=`<img src="${esc(E.hub.replace(/index\.html$/,'')+me.image)}" alt="" decoding="async">`;(hd.querySelector('.w')||hd).prepend(f);}
  E.fab({home:E.hub+hubQ()});
  const mb=document.getElementById('modebar');
  if(mb){mb.innerHTML=`<div class="e2h-mode" role="group" aria-label="${L('Reading mode','阅读模式')}"><button data-m="quick">${L('Skim','速读')}</button><button data-m="full">${L('Expand all','全部展开')}</button></div><div class="e2h-legend">${LB('What you see first is the gist<i></i>Dotted terms and charts open details; links in the cards lead to sources and deeper content','直接看到的是要点<i></i>虚线词和图表可点开看细节，卡片里的链接通向原文和深入内容')}</div>`;
    mb.addEventListener('click',e=>{const b=e.target.closest('button[data-m]');if(b)setMode(b.dataset.m);const lb=e.target.closest('button[data-l]');if(lb&&lb.dataset.l!==LANG)setLang(lb.dataset.l);});}
  const g=mb&&mb.querySelector('.e2h-mode');if(g){g.setAttribute('role','radiogroup');g.querySelectorAll('button').forEach(b=>b.setAttribute('role','radio'));
    const pill=document.createElement('span');pill.className='e2h-pill';pill.setAttribute('aria-hidden','true');g.prepend(pill);g.classList.add('has-pill');
    g.addEventListener('keydown',e=>{const bs=[...g.querySelectorAll('button')],i=bs.indexOf(document.activeElement);if(i<0)return;
      const j=e.key==='ArrowRight'||e.key==='ArrowDown'?Math.min(bs.length-1,i+1):e.key==='ArrowLeft'||e.key==='ArrowUp'?Math.max(0,i-1):e.key==='Home'?0:e.key==='End'?bs.length-1:-1;
      if(j<0)return;e.preventDefault();bs[j].focus();setMode(bs[j].dataset.m);});
    new ResizeObserver(()=>movePill(g,false)).observe(g);if(document.fonts)document.fonts.ready.then(()=>movePill(g,false));}
  progress();
  let m='quick';try{m=localStorage.getItem('e2h-mode')||'quick';}catch(e){}setMode(m);
  setTimeout(land,600);addEventListener('hashchange',land);
};
/* ---------- Animated diagrams ----------
   Follows cathrynlavery/diagram-design: orthogonal rounded connectors (r=8), fanned attach points, no connector
   behind a box it doesn't join, parallel runs ≥12 px apart, 1–2 accent elements, state never by colour alone,
   static-first (the complete picture is the resting frame), one autoplay run on first sight ending on the complete
   picture, Replay to watch again, keyboard control, <title>/<desc>, and a geometry self-check (el.dataset.geom).
   E2H.anim(el, spec)
   spec = { kick: LK, desc: LK, summary: LK, note: LK, h: px, nh: px (narrow), dur: ms per step, focus: [nodeIds ≤2],
     nodes: [{id, t: LK, x: 0-1, y: 0-1, w, h, c?, link?: '#id', n: {x, y, w, h} (narrow)}],
     edges: [{id, a, b, c?}],
     steps: [{cap: LK, on: [ids], f?: id (focal; default last of on), go: [edgeIds], bad: [ids], off: [ids],
              swap: {nodeId: LK} (a status line under the node's name; the name never changes), link?, linkText?}] }
   Budget: ≤9 nodes, ≤12 edges, ≤8 steps.  E2H.chain(el, {kick, note, items: [{t, cap, link}]}) builds an argument map. */
const RM=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
let ANID=0;
const SVGNS='http://www.w3.org/2000/svg';
const sv=(tag,at,par)=>{const e=document.createElementNS(SVGNS,tag);for(const k in at)if(at[k]!=null)e.setAttribute(k,at[k]);if(par)par.appendChild(e);return e;};
const g4=v=>Math.round(v/4)*4;
function wrapLines(meas,str,w,max){const zh=LANG==='zh';const units=zh?[...str]:str.split(/\s+/);const lines=[];let line=[];
  for(const u of units){line.push(u);const s=line.join(zh?'':' ');if(meas(s)>w&&line.length>1&&!(zh&&/^[）)，。、；：！？”’》]/.test(u))){line.pop();lines.push(line.join(zh?'':' '));line=[u];}}
  if(line.length)lines.push(line.join(zh?'':' '));
  if(zh&&lines.length>1&&[...lines[lines.length-1]].length===1){const pc=[...lines[lines.length-2]];if(pc.length>2){lines[lines.length-1]=pc.pop()+lines[lines.length-1];lines[lines.length-2]=pc.join('');}}
  if(lines.length>max){const k=lines.slice(0,max);k[max-1]=k[max-1].replace(/.$/,'…');return k;}return lines;}
/* orthogonal router: picks the shortest route that crosses no other box and stays inside the frame */
function route(A,B,others,W,H){
  const cands=[],pt=(R,s,t=.5)=>s==='l'?[R.l,R.t+R.h*t]:s==='r'?[R.r,R.t+R.h*t]:s==='t'?[R.l+R.w*t,R.t]:[R.l+R.w*t,R.b];
  if(B.l-A.r>=20)cands.push({k:'hvh',sa:'r',sb:'l'});if(A.l-B.r>=20)cands.push({k:'hvh',sa:'l',sb:'r'});
  if(B.t-A.b>=20)cands.push({k:'vhv',sa:'b',sb:'t'});if(A.t-B.b>=20)cands.push({k:'vhv',sa:'t',sb:'b'});
  const hx=B.x>A.x?'r':'l',vy=B.y>A.y?'b':'t';
  cands.push({k:'hv',sa:hx,sb:B.y>A.y?'t':'b'},{k:'vh',sa:vy,sb:B.x>A.x?'l':'r'});
  cands.push({k:'u',sa:'b',sb:'b'},{k:'u',sa:'t',sb:'t'},{k:'u',sa:'r',sb:'r'},{k:'u',sa:'l',sb:'l'});
  let best=null;
  for(const c of cands){const r={...c,ta:.5,tb:.5,lane:0};const P=pts(r,A,B,pt);if(!P)continue;
    let hits=0;for(const o of others)if(polyHits(P,o))hits++;
    const out=P.some(([x,y])=>x<2||y<2||x>W-2||y>H-2)?1:0;let len=0;for(let i=1;i<P.length;i++)len+=Math.abs(P[i][0]-P[i-1][0])+Math.abs(P[i][1]-P[i-1][1]);
    const sc=hits*1e4+out*5e3+len+(P.length-2)*24;if(!best||sc<best.sc)best={...r,sc,hits};}
  return best;}
function pts(r,A,B,pt){const a=pt(A,r.sa,r.ta),b=pt(B,r.sb,r.tb),L=r.lane||0;
  if(r.k==='hvh'){if(Math.abs(a[1]-b[1])<1)return[a,b];const m=(r.sa==='r'?(A.r+B.l)/2:(A.l+B.r)/2)+L;return[a,[m,a[1]],[m,b[1]],b];}
  if(r.k==='vhv'){if(Math.abs(a[0]-b[0])<1)return[a,b];const m=(r.sa==='b'?(A.b+B.t)/2:(A.t+B.b)/2)+L;return[a,[a[0],m],[b[0],m],b];}
  if(r.k==='hv'){const c=[b[0],a[1]];if(Math.abs(c[0]-a[0])<14||Math.abs(b[1]-c[1])<14)return null;if((r.sb==='t'&&a[1]>B.t-12)||(r.sb==='b'&&a[1]<B.b+12))return null;if((r.sa==='r'&&b[0]<A.r+12)||(r.sa==='l'&&b[0]>A.l-12))return null;return[a,c,b];}
  if(r.k==='vh'){const c=[a[0],b[1]];if(Math.abs(c[1]-a[1])<14||Math.abs(b[0]-c[0])<14)return null;if((r.sb==='l'&&a[0]>B.l-12)||(r.sb==='r'&&a[0]<B.r+12))return null;if((r.sa==='b'&&b[1]<A.b+12)||(r.sa==='t'&&b[1]>A.t-12))return null;return[a,c,b];}
  const g=22+L;if(r.sa==='b'){const m=Math.max(A.b,B.b)+g;return[a,[a[0],m],[b[0],m],b];}if(r.sa==='t'){const m=Math.min(A.t,B.t)-g;return[a,[a[0],m],[b[0],m],b];}
  if(r.sa==='r'){const m=Math.max(A.r,B.r)+g;return[a,[m,a[1]],[m,b[1]],b];}const m=Math.min(A.l,B.l)-g;return[a,[m,a[1]],[m,b[1]],b];}
function polyHits(P,R){const l=R.l+1,r=R.r-1,t=R.t+1,b=R.b-1;for(let i=1;i<P.length;i++){const[x1,y1]=P[i-1],[x2,y2]=P[i];
  if(Math.abs(y1-y2)<.5){if(y1>t&&y1<b&&Math.max(x1,x2)>l&&Math.min(x1,x2)<r)return true;}else if(Math.abs(x1-x2)<.5){if(x1>l&&x1<r&&Math.max(y1,y2)>t&&Math.min(y1,y2)<b)return true;}}return false;}
function roundPath(P,r0=8){if(P.length===2)return`M${P[0][0]},${P[0][1]}L${P[1][0]},${P[1][1]}`;let d=`M${P[0][0]},${P[0][1]}`;
  for(let i=1;i<P.length-1;i++){const[px,py]=P[i-1],[cx,cy]=P[i],[nx,ny]=P[i+1];const r=Math.min(r0,Math.hypot(cx-px,cy-py)/2,Math.hypot(nx-cx,ny-cy)/2);
    const ax=cx-Math.sign(cx-px)*r,ay=cy-Math.sign(cy-py)*r,bx=cx+Math.sign(nx-cx)*r,by=cy+Math.sign(ny-cy)*r;d+=`L${ax},${ay}Q${cx},${cy} ${bx},${by}`;}
  const e=P[P.length-1];return d+`L${e[0]},${e[1]}`;}
function anim(el,spec){
  const id='an'+(++ANID),steps=spec.steps,N=steps.length,FINAL=N;
  const st={i:FINAL,play:false,played:false,vis:false,timer:null,raf:0,nodes:{},edges:{},tokens:[],W:0,user:false};
  el.classList.add('e2h-anim');el.tabIndex=0;el.setAttribute('role','group');el.setAttribute('aria-label',spec.kick?T(spec.kick):L('Diagram','示意图'));
  const capAll=TB(spec.summary||{en:`All ${N} steps at once. Press Replay to watch again, or step through with the arrows.`,zh:`全部 ${N} 步一览。按「重播」再看一遍，或用箭头逐步查看。`});
  el.innerHTML=`<div class="an-top"><span class="an-k">${spec.kick?TB(spec.kick):''}</span><span class="an-ctl"><button data-a="prev" aria-label="${L('Previous step','上一步')}" title="${L('Previous step','上一步')}">‹</button><button data-a="play"></button><button data-a="next" aria-label="${L('Next step','下一步')}" title="${L('Next step','下一步')}">›</button><button data-a="replay" aria-label="${L('Replay','重播')}" title="${L('Replay','重播')}">↺</button></span></div><div class="an-svg"></div><div class="an-cap" aria-live="off" aria-atomic="true"></div><div class="an-dots">${steps.map((s,i)=>`<button data-i="${i}" aria-label="${L('Step','第')} ${i+1}${L('',' 步')}"></button>`).join('')}<button class="all" data-i="${FINAL}" aria-label="${L('Complete picture','完整画面')}"></button></div><div class="an-help">${L('Keys: ← → step, Home / End, Space play or pause, R replay.','键盘：← → 逐步，Home / End 首尾，空格 播放/暂停，R 重播。')}</div><ol class="an-list">${steps.map(s=>`<li>${TB(s.cap)}</li>`).join('')}</ol>${spec.note?`<div class="an-note">${TB(spec.note)}</div>`:''}`;
  const box=el.querySelector('.an-svg'),cap=el.querySelector('.an-cap'),pb=el.querySelector('[data-a=play]');
  el.dataset.counts=`${spec.nodes.length},${spec.edges.length},${N}`;
  const setPlay=p=>{st.play=p;pb.textContent=p?'❚❚':'▶';pb.setAttribute('aria-label',p?L('Pause','暂停'):L('Play','播放'));pb.setAttribute('aria-pressed',String(p));pb.title=pb.getAttribute('aria-label');clearTimeout(st.timer);if(p)tick();};
  function tick(){clearTimeout(st.timer);if(!st.play)return;st.timer=setTimeout(()=>{if(st.i>=N-1){show(FINAL);setPlay(false);}else{show(st.i+1);tick();}},spec.dur||3600);}
  function draw(){const W=box.clientWidth;if(!W)return;st.W=W;const nar=W<560&&spec.nh;const H=st.H=nar?spec.nh:(spec.h||300);
    box.innerHTML='';const svg=sv('svg',{viewBox:`0 0 ${W} ${H}`,height:H,role:'img','aria-labelledby':`${id}-t ${id}-d`},box);
    sv('title',{id:`${id}-t`},svg).textContent=spec.kick?T(spec.kick):'';sv('desc',{id:`${id}-d`},svg).textContent=spec.desc?T(spec.desc):steps.map(s=>T(s.cap)).join(' ');
    const defs=sv('defs',{},svg);[['m','var(--mute,#888)'],['o','var(--ink,#222)'],['x','#d93a2f']].forEach(([k,c])=>{const m=sv('marker',{id:`${id}${k}`,viewBox:'0 0 8 6',refX:7,refY:3,markerWidth:8,markerHeight:6,orient:'auto'},defs);sv('polygon',{points:'0 0, 8 3, 0 6',style:`fill:${c}`},m);});
    const R={};spec.nodes.forEach(n=>{const g=nar&&n.n?{...n,...n.n}:n;const w=g4(Math.min(g.w||150,W-8)),h=g4(g.h||52);const l=Math.max(2,Math.min(W-2-w,g4(g.x*W-w/2))),t=Math.max(2,Math.min(H-2-h,g4(g.y*H-h/2)));R[n.id]={l,t,w,h,r:l+w,b:t+h,x:l+w/2,y:t+h/2};});
    /* routes, then fan the attach points on shared box edges, then separate parallel runs */
    const RT={};spec.edges.forEach(e=>{RT[e.id]=route(R[e.a],R[e.b],spec.nodes.filter(n=>n.id!==e.a&&n.id!==e.b).map(n=>R[n.id]),W,H);});
    const ends={};spec.edges.forEach(e=>{const r=RT[e.id];if(!r)return;[[e.a,r.sa,'ta',e.b],[e.b,r.sb,'tb',e.a]].forEach(([nid,side,key,other])=>{(ends[nid+side]=ends[nid+side]||[]).push({r,key,o:R[other],side});});});
    for(const k in ends){const L0=ends[k];L0.sort((p,q)=>(p.side==='l'||p.side==='r')?p.o.y-q.o.y:p.o.x-q.o.x);L0.forEach((p,i)=>{p.r[p.key]=(i+1)/(L0.length+1);});}
    const pt=(Rr,s,t=.5)=>s==='l'?[Rr.l,Rr.t+Rr.h*t]:s==='r'?[Rr.r,Rr.t+Rr.h*t]:s==='t'?[Rr.l+Rr.w*t,Rr.t]:[Rr.l+Rr.w*t,Rr.b];
    const PP={};const segs=P=>{const o=[];for(let i=1;i<P.length;i++)o.push([P[i-1],P[i]]);return o;};
    const clash=(P,Q)=>segs(P).some(([a,b])=>segs(Q).some(([c,d])=>{if(Math.abs(a[1]-b[1])<.5&&Math.abs(c[1]-d[1])<.5&&Math.abs(a[1]-c[1])<12)return Math.min(Math.max(a[0],b[0]),Math.max(c[0],d[0]))-Math.max(Math.min(a[0],b[0]),Math.min(c[0],d[0]))>2;
      if(Math.abs(a[0]-b[0])<.5&&Math.abs(c[0]-d[0])<.5&&Math.abs(a[0]-c[0])<12)return Math.min(Math.max(a[1],b[1]),Math.max(c[1],d[1]))-Math.max(Math.min(a[1],b[1]),Math.min(c[1],d[1]))>2;return false;}));
    spec.edges.forEach(e=>{const r=RT[e.id];if(!r)return;const others=spec.nodes.filter(n=>n.id!==e.a&&n.id!==e.b).map(n=>R[n.id]);let P=pts(r,R[e.a],R[e.b],pt);
      for(const L of[0,14,-14,28,-28,42,-42]){r.lane=L;const Q=pts(r,R[e.a],R[e.b],pt);if(!Q)continue;if(!Object.values(PP).some(X=>X&&clash(Q,X))&&!others.some(o=>polyHits(Q,o))){P=Q;break;}if(L===0||!P)P=Q;}
      if(!P){r.lane=0;P=pts(r,R[e.a],R[e.b],pt)||[[R[e.a].x,R[e.a].y],[R[e.b].x,R[e.b].y]];}r.lane=r.lane||0;PP[e.id]=P;});
    const eg=sv('g',{},svg),tg=sv('g',{'aria-hidden':'true'},svg),ng=sv('g',{},svg);st.edges={};st.nodes={};st.tg=tg;
    spec.edges.forEach(e=>{const P=PP[e.id];if(!P)return;const p=sv('path',{d:roundPath(P),class:'an-e','marker-end':`url(#${id}m)`,style:e.c?`--ec:${e.c}`:null},eg);st.edges[e.id]=p;});
    const meas=(()=>{const t=sv('text',{x:-999,y:-999,style:'font:600 13px Inter,"Noto Sans SC",system-ui,sans-serif'},svg);return s=>{t.textContent=s;return t.getComputedTextLength();};})();
    spec.nodes.forEach(n=>{const g=R[n.id],gr=sv('g',{class:'an-n'+(n.link?' lk':''),style:n.c?`--nc:${n.c}`:null},ng);
      sv('rect',{class:'bx',x:g.l,y:g.t,width:g.w,height:g.h,rx:8},gr);sv('rect',{class:'tint',x:g.l,y:g.t,width:g.w,height:g.h,rx:8},gr);
      const tx=sv('text',{x:g.x,'text-anchor':'middle'},gr),ts=sv('text',{x:g.x,'text-anchor':'middle',class:'stt'},gr);
      const bb=sv('g',{class:'bdg b'},gr);sv('circle',{cx:g.r-2,cy:g.t+2,r:8},bb);sv('text',{x:g.r-2,y:g.t+6,'text-anchor':'middle'},bb).textContent='!';
      const bo=sv('g',{class:'bdg o'},gr);sv('circle',{cx:g.r-2,cy:g.t+2,r:8},bo);sv('text',{x:g.r-2,y:g.t+6,'text-anchor':'middle'},bo).textContent='×';
      st.nodes[n.id]={g:gr,tx,ts,R:g,n,key:''};
      if(n.link){gr.setAttribute('tabindex','0');gr.setAttribute('role','link');gr.setAttribute('aria-label',T(n.t));const go=()=>{setPlay(false);const tgt=document.getElementById(n.link.slice(1));if(tgt)tgt.scrollIntoView({behavior:RM()?'auto':'smooth',block:'start'});};
        gr.addEventListener('click',go);gr.addEventListener('keydown',ev=>{if(ev.key==='Enter'){ev.stopPropagation();go();}});}});
    st.meas=meas;show(st.i,true);geom(R,PP,W,H);}
  function label(o,stat){const key=T(o.n.t)+'|'+(stat||'');if(o.key===key)return;o.key=key;const g=o.R,w=g.w-16,m=st.meas;
    const nl=wrapLines(m,T(o.n.t),w,stat?2:3),sl=stat?wrapLines(s=>m(s)*.88,stat,w,2):[];const lh=15,sh=14,tot=nl.length*lh+(sl.length?sl.length*sh+2:0);let y=g.y-tot/2+11;
    o.tx.textContent='';nl.forEach(l=>{sv('tspan',{x:g.x,y},o.tx).textContent=l;y+=lh;});y+=2;o.ts.textContent='';sl.forEach(l=>{sv('tspan',{x:g.x,y},o.ts).textContent=l;y+=sh;});}
  function show(i,keep){st.i=Math.max(0,Math.min(FINAL,i));const fin=st.i===FINAL,s=fin?{on:spec.nodes.map(n=>n.id),go:[],bad:[],off:[]}:steps[st.i];
    const on=new Set(s.on||[]),go=new Set(s.go||[]),bad=new Set(s.bad||[]),off=new Set(s.off||[]);
    const fx=new Set(fin?(spec.focus||[]):[].concat(s.f||((s.on||[]).filter(k=>!bad.has(k)&&!off.has(k)).slice(-1))));
    for(const k in st.nodes){const o=st.nodes[k],G=o.g;G.classList.toggle('on',on.has(k));G.classList.toggle('fx',fx.has(k)&&!bad.has(k));G.classList.toggle('bad',bad.has(k));G.classList.toggle('off',off.has(k));
      G.classList.toggle('dim',!fin&&!on.has(k)&&!bad.has(k)&&!off.has(k));label(o,!fin&&s.swap&&s.swap[k]?T(s.swap[k]):'');}
    for(const k in st.edges){const p=st.edges[k],b=bad.has(k),a=go.has(k);p.classList.toggle('on',a&&!b);p.classList.toggle('bad',b);p.setAttribute('marker-end',`url(#${id}${b?'x':a?'o':'m'})`);p.style.opacity=fin?'.9':'';}
    st.tg.innerHTML='';st.tokens=[];if(!RM())[...go].forEach(k=>{const p=st.edges[k];if(!p)return;const c=sv('circle',{r:4,class:'an-t'+(bad.has(k)?' bad':''),style:p.getAttribute('style')},st.tg);st.tokens.push({c,p,L0:p.getTotalLength()});});
    place(performance.now());if(st.tokens.length&&!st.raf&&st.vis)st.raf=requestAnimationFrame(loop);
    cap.innerHTML=fin?`<b class="st">${N} / ${N}</b> ${capAll}`:`<b class="st">${st.i+1} / ${N}</b> ${TB(s.cap)}${s.link?` <a href="${s.link}">${TB(s.linkText||{en:'Go to this section',zh:'跳到这一节'})}</a>`:''}`;
    el.querySelectorAll('.an-dots button').forEach((b,j)=>b.classList.toggle('on',j===st.i));
    el.querySelector('[data-a=prev]').disabled=st.i===0;el.querySelector('[data-a=next]').disabled=fin;}
  function place(now){for(const t of st.tokens){const f=(now/2400)%1,pt=t.p.getPointAtLength(f*t.L0);t.c.setAttribute('cx',pt.x);t.c.setAttribute('cy',pt.y);t.c.setAttribute('opacity',Math.min(1,Math.sin(f*Math.PI)*1.6).toFixed(2));}}
  function loop(now){place(now);st.raf=st.vis&&st.tokens.length?requestAnimationFrame(loop):0;}
  /* geometry self-check, after the diagram-design verifier: overlaps, frame, text fit, connectors behind boxes, parallel runs */
  function geom(R,PP,W,H){const iss=[],ids=Object.keys(R);
    ids.forEach((a,i)=>{const A=R[a];if(A.l<0||A.t<0||A.r>W||A.b>H)iss.push(`box '${a}' leaves the frame`);
      ids.slice(i+1).forEach(b=>{const B=R[b];const gx=Math.max(B.l-A.r,A.l-B.r),gy=Math.max(B.t-A.b,A.t-B.b);if(gx<8&&gy<8)iss.push(`boxes '${a}' and '${b}' are ${Math.max(gx,gy)<0?'overlapping':'closer than 8px'}`);});});
    const fit=(k,o,tag)=>[o.tx,o.ts].forEach(t=>{if(!t.textContent)return;const bb=t.getBBox();if(bb.x<o.R.l+3||bb.x+bb.width>o.R.r-3||bb.y<o.R.t+1||bb.y+bb.height>o.R.b-1)iss.push(`text in '${k}'${tag} doesn't fit its box`);});
    for(const k in st.nodes){const o=st.nodes[k];label(o,'');fit(k,o,'');steps.forEach((s,j)=>{if(s.swap&&s.swap[k]){label(o,T(s.swap[k]));fit(k,o,` (step ${j+1})`);}});}
    show(st.i,true);
    spec.edges.forEach(e=>{const P=PP[e.id];if(!P){iss.push(`edge '${e.id}' has no route`);return;}spec.nodes.forEach(n=>{if(n.id!==e.a&&n.id!==e.b&&polyHits(P,R[n.id]))iss.push(`edge '${e.id}' passes behind '${n.id}'`);});});
    const E=Object.entries(PP);E.forEach(([a,P],i)=>E.slice(i+1).forEach(([b,Q])=>{const sg=X=>X.slice(1).map((p,j)=>[X[j],p]);if(sg(P).some(([p1,p2])=>sg(Q).some(([q1,q2])=>{const hp=Math.abs(p1[1]-p2[1])<.5,hq=Math.abs(q1[1]-q2[1])<.5;if(hp!==hq)return false;const c=hp?1:0,o=hp?0:1;if(Math.abs(p1[c]-q1[c])>=12)return false;return Math.min(Math.max(p1[o],p2[o]),Math.max(q1[o],q2[o]))-Math.max(Math.min(p1[o],p2[o]),Math.min(q1[o],q2[o]))>2;})))iss.push(`edges '${a}' and '${b}' run closer than 12px`);}));
    if(spec.nodes.length>9)iss.push('more than 9 nodes');if(spec.edges.length>12)iss.push('more than 12 edges');if(N>8)iss.push('more than 8 steps');
    el.dataset.geom=JSON.stringify(iss);if(iss.length)console.warn('[e2h anim]',spec.kick?T(spec.kick):id,iss);}
  el.querySelector('.an-ctl').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset.a;st.user=true;cap.setAttribute('aria-live','polite');
    if(a==='play'){if(!st.play&&st.i===FINAL)show(0);setPlay(!st.play);}else if(a==='replay'){show(0);setPlay(true);}else{setPlay(false);show(st.i+(a==='next'?1:-1));}});
  el.querySelector('.an-dots').addEventListener('click',e=>{const b=e.target.closest('button[data-i]');if(b){st.user=true;cap.setAttribute('aria-live','polite');setPlay(false);show(+b.dataset.i);}});
  el.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key,onBtn=e.target.closest&&e.target.closest('button,a,[role=link]');let h=true;cap.setAttribute('aria-live','polite');
    if(k==='ArrowRight'){setPlay(false);show(st.i+1);}else if(k==='ArrowLeft'){setPlay(false);show(st.i-1);}else if(k==='Home'){setPlay(false);show(0);}else if(k==='End'){setPlay(false);show(FINAL);}
    else if(k===' '&&!onBtn){if(!st.play&&st.i===FINAL)show(0);setPlay(!st.play&&!RM());}else if((k==='r'||k==='R')&&!RM()){show(0);setPlay(true);}else h=false;if(h)e.preventDefault();});
  new IntersectionObserver(es=>{st.vis=es[0].isIntersecting;if(!st.vis){cancelAnimationFrame(st.raf);st.raf=0;if(st.play){clearTimeout(st.timer);st.paused=true;}return;}
    if(st.tokens.length&&!st.raf)st.raf=requestAnimationFrame(loop);
    if(!st.played&&!RM()){st.played=true;show(0);setPlay(true);}else if(st.paused&&st.play){st.paused=false;tick();}},{threshold:.35}).observe(el);
  addEventListener('pagehide',()=>{clearTimeout(st.timer);});
  let lw=0;new ResizeObserver(()=>{const w=box.clientWidth;if(w&&w!==lw){lw=w;draw();}}).observe(box);
  setPlay(false);return{show,setPlay};}
function chain(el,o){const it=o.items,n=it.length;
  const per=n<=4?n:Math.ceil(n/2),rows=n<=4?1:2,nodes=[],edges=[],steps=[];
  it.forEach((d,i)=>{const r=Math.floor(i/per),c0=i%per,c=r===1?per-1-c0:c0;
    nodes.push({id:'c'+i,t:{en:`${i+1} · ${d.t.en}`,zh:`${i+1} · ${d.t.zh}`},x:(c+.5)/per,y:rows===1?.5:(r===0?.25:.75),w:Math.max(96,Math.min(188,880/per)),h:56,link:d.link,
      n:{x:.5,y:(i+.5)/n,w:320,h:44}});
    if(i)edges.push({id:'e'+i,a:'c'+(i-1),b:'c'+i});
    steps.push({cap:d.cap,on:['c'+i],go:i?['e'+i]:[],link:d.link,linkText:o.linkText});});
  return anim(el,{kick:o.kick,note:o.note,desc:o.desc,summary:o.summary||{en:`All ${n} steps of the argument. Tap a box to jump to that section.`,zh:`论证的全部 ${n} 步。点方框可跳到对应章节。`},
    h:rows===1?132:244,nh:n*62+8,dur:o.dur||4200,nodes,edges,steps});}
E.anim=anim;E.chain=chain;
window.E2H=E;
})();
