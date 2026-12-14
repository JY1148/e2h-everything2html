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
@media print{.e2h-mode,.e2h-pop,.e2h-sheet,.e2h-dim{display:none!important}.e2h-gl{display:block}details.fold>.fb{display:block}}
`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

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
  let y=rect.bottom+scrollY+8;if(rect.bottom+h+16>innerHeight&&rect.top-h-16>0)y=rect.top+scrollY-h-8;el.style.left=x+'px';el.style.top=y+'px';}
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
function goIn(href){const el=typeof href==='string'?document.querySelector(href):href;if(!el)return;closeAll();let d=el.closest('details');while(d){d.open=true;d=d.parentElement&&d.parentElement.closest('details');}if(el.tagName==='DETAILS')el.open=true;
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

function setMode(m){E.mode=m;document.documentElement.classList.toggle('mode-full',m==='full');
  document.querySelectorAll('details.fold').forEach(d=>{d.open=m==='full';});
  document.querySelectorAll('.e2h-mode button').forEach(b=>b.classList.toggle('on',b.dataset.m===m));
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
  E.fab({home:E.hub+hubQ()});
  const mb=document.getElementById('modebar');
  if(mb){mb.innerHTML=`<div class="e2h-mode" role="group" aria-label="${L('Reading mode','阅读模式')}"><button data-m="quick">${L('Skim','速读')}</button><button data-m="full">${L('Expand all','全部展开')}</button></div><div class="e2h-legend">${LB('What you see first is the gist<i></i>Dotted terms and charts open details; links in the cards lead to sources and deeper content','直接看到的是要点<i></i>虚线词和图表可点开看细节，卡片里的链接通向原文和深入内容')}</div>`;
    mb.addEventListener('click',e=>{const b=e.target.closest('button[data-m]');if(b)setMode(b.dataset.m);const lb=e.target.closest('button[data-l]');if(lb&&lb.dataset.l!==LANG)setLang(lb.dataset.l);});}
  let m='quick';try{m=localStorage.getItem('e2h-mode')||'quick';}catch(e){}setMode(m);
  setTimeout(land,600);addEventListener('hashchange',land);
};
window.E2H=E;
})();
