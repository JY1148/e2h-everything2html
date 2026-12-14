/* Paste this inline in <head> (before any CSS-dependent paint). Sets html[data-lang] and the L/LB/T/TB helpers.
   Language = ?lang= in the URL, else the reader's saved choice, else Chinese. */
(function(){var ok=['en','zh','bi'],q=new URLSearchParams(location.search).get('lang'),s=null;try{s=localStorage.getItem('e2h-lang')}catch(e){}
var l=ok.indexOf(q)>-1?q:(ok.indexOf(s)>-1?s:'zh');var h=document.documentElement;h.setAttribute('data-lang',l);h.lang=l==='zh'?'zh-CN':'en';window.LANG=l;
window.L=function(en,zh){return l==='zh'?zh:en};
window.LB=function(en,zh){return l==='en'?en:l==='zh'?zh:'<span lang="en">'+en+'</span><span lang="zh">'+zh+'</span>'};
window.T=function(o){return o==null?'':typeof o==='string'?o:window.L(o.en,o.zh)};
window.TB=function(o){return o==null?'':typeof o==='string'?o:window.LB(o.en,o.zh)};})();
