/* ===================== LANGUAGES: ENGLISH · فارسی · ESPAÑOL =====================
   Every piece of text the game shows passes through the page as DOM text. A watcher swaps each
   text node for its translation as soon as it appears. Templates like "{0} arrived from upriver"
   keep names and numbers in place, so translated sentences can reorder them. Farsi also switches
   the page to right-to-left and to Persian digits. Switching language works mid-game. */
const LANG_NAMES={en:'English',fa:'فارسی',es:'Español'};
let LANG=(()=>{ try{ return localStorage.getItem('openledger-lang')||'en'; }catch(e){ return 'en'; } })();
if(!LANG_NAMES[LANG]) LANG='en';
const I18N_DICT=(typeof I18N_DATA!=='undefined')?I18N_DATA:{};
const _trC={};
function _esc(s){ return s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'); }
function _compile(l){ if(_trC[l]) return _trC[l]; const d=I18N_DICT[l]||{}; const exact=new Map(), lower=new Map(), tpl=[];
  for(const k in d){ const v=d[k]; if(!v) continue;
    if(/\{\d+\}/.test(k)){ const parts=k.split(/(\{\d+\})/); let re='^', chunk='', order=[];
      for(const p of parts){ const m=p.match(/^\{(\d+)\}$/); if(m){ re+='([\\s\\S]*?)'; order.push(+m[1]); } else if(p){ re+=_esc(p); if(p.length>chunk.length) chunk=p; } }
      if(chunk.replace(/[^A-Za-z]/g,'').length<2) continue; tpl.push({re:new RegExp(re+'$'),order,out:v,chunk}); }
    else { exact.set(k,v); lower.set(k.toLowerCase(),v); } }
  tpl.sort((a,b)=>b.chunk.length-a.chunk.length);
  return _trC[l]={exact,lower,tpl,cache:new Map()}; }

// Farsi: proper names are written in Persian too, so no Latin text sits inside right-to-left sentences
const FA_NAMES={"Hearth":"آتشدان","Ironbridge":"پل‌آهن","Riverside":"کناررود","Northstar":"ستاره‌ی شمال","Goldleaf":"برگ زر","Lantern":"فانوس","Meadow":"چمنزار","Anvil":"سندان","Summit":"قله","Syndicate":"سندیکا","Foundation":"بنیاد","Corp":"شرکت","Partners":"و شرکا","Sons":"پسران","Co-op":"تعاونی","Pip":"پاپی","Lu":"لولو","Moss":"خزه","Fig":"انجیر","Tilly":"تیلی","Bean":"لوبیا","Rue":"رو","Sky":"آسمان","Otto":"اتو","Juno":"جونو","Kit":"کیتی","Wynn":"وین","Nell":"نل","Ari":"آری","Dot":"نقطه","Finn":"فین","Iggy":"ایگی","spices":"ادویه","pearls":"مروارید","clay":"خاک رس","oil":"نفت","sunshine":"آفتاب","timber":"الوار","herbs":"گیاهان دارویی","rain":"باران","uranium":"اورانیوم","fish":"ماهی","metal":"فلز","wood":"چوب","grain":"غله","shipping":"کشتیرانی","farmland":"زمین کشاورزی","Ada":"آذر","Bram":"بهرام","Cato":"کاوه","Dara":"دارا","Eli":"ایلیا","Fen":"فرین","Gil":"گیو","Hana":"هما","Ivo":"ایرج","Juna":"ژینا","Kesh":"کیوان","Lio":"لادن","Mara":"مارال","Nilo":"نیلو","Oda":"آیدا","Pim":"پویا","Quin":"کیان","Rhea":"رها","Sami":"سامان","Tova":"تارا","Ulla":"آلا","Vik":"ویدا","Wren":"رامین","Yara":"یارا","Zev":"زال","Ama":"آمیتیس","Bo":"بابک","Cira":"سیما","Dov":"داریوش","Esme":"سپیده","Faro":"فرود","Gwen":"گلاره","Hal":"هومن","Iris":"ایرسا","Jory":"جمشید","Kaia":"کیا","Lev":"لاله","Mina":"مینا","Nox":"نوید","Orla":"ارغوان","Pell":"پرهام","Rina":"روناک","Sol":"سهراب","Tam":"تهمینه","Ugo":"اوژن","Vera":"وندا","Wim":"ویونا","Xan":"خشایار","Yuri":"یزدان","Zia":"ژیلا","Obol":"اوبول","Silverhold":"سیم‌دژ","Printmark":"چاپ‌نشان","Greenvale":"سبزدره"};
const _FA_NRE=new RegExp("(^|[^A-Za-z])("+Object.keys(FA_NAMES).sort((a,b)=>b.length-a.length).join("|")+")(?![A-Za-z])","g");
function faNames(s){ return /[A-Za-z]/.test(s)?s.replace(_FA_NRE,(m,pre,n)=>pre+FA_NAMES[n]):s; }

// Spanish: single goods words that appear inside sentences
const ES_WORDS={"oil":"petróleo","sunshine":"sol","timber":"madera","herbs":"hierbas","rain":"lluvia","uranium":"uranio","fish":"pescado","wood":"madera","grain":"grano","shipping":"transporte marítimo","farmland":"tierras de cultivo","spices":"especias","pearls":"perlas","clay":"arcilla","fresh water":"agua dulce"};
const _ES_WRE=new RegExp("(^|[^A-Za-z])("+Object.keys(ES_WORDS).sort((a,b)=>b.length-a.length).join("|")+")(?![A-Za-z])","g");
function esWords(s){ return /[A-Za-z]/.test(s)?s.replace(_ES_WRE,(m,pre,n)=>pre+ES_WORDS[n]):s; }
const _FA_D='۰۱۲۳۴۵۶۷۸۹';
function faDigits(s){ return s.replace(/[0-9]/g,d=>_FA_D[d]).replace(/%/g,'٪'); }
function trCore(s,C,depth){ if(C.exact.has(s)) return C.exact.get(s); if(C===_trC.fa&&FA_NAMES[s]) return FA_NAMES[s];
  for(const t of C.tpl){ if(!s.includes(t.chunk)) continue; const m=s.match(t.re); if(!m) continue;
    return t.out.replace(/\{(\d+)\}/g,(x,n)=>{ const i=t.order.indexOf(+n); let c=i>=0?m[i+1]:''; if(depth<2){ const r=trCore(c.trim(),C,depth+1); if(r!=null) c=c.replace(c.trim(),r); } return c; }); }
  if(depth>1) return null;
  if(depth===0 && /\s·\s/.test(s)){ const ps=s.split(/(\s·\s)/); let any=false; const o=ps.map(p=>{ if(/^\s·\s$/.test(p)||!/[A-Za-z]/.test(p)) return p; const r=trCore(p.trim(),C,1); if(r!=null){ any=true; return p.replace(p.trim(),r); } return p; }); if(any) return o.join(''); }
  // fallback: short labels mixed with numbers/symbols ("Food 120 · Wood 40")
  if(s.length<90){ let hit=0, miss=0; const out=s.replace(/[A-Za-z][A-Za-z'’\- ]*[A-Za-z.!?]|[A-Za-z]/g,w=>{ const ww=w.trim(); const v=C.exact.get(ww)??C.exact.get(ww.replace(/[.!?]$/,''))??C.lower.get(ww.toLowerCase());
      if(v!=null){ hit+=ww.length; return w.replace(ww,v); } if(ww.length>1) miss+=ww.length; return w; });
    if(hit>0 && hit>=miss) return out; }
  return null; }
function tr(s){ if(LANG==='en'||!s||s.length>4000) return s; const C=_compile(LANG); const c=C.cache.get(s); if(c!==undefined) return c;
  const lead=s.match(/^\s*/)[0], trail=s.match(/\s*$/)[0], core=s.trim(); let out=s;
  if(core && /[A-Za-z]/.test(core)){ const r=trCore(core.replace(/\s+/g,' '),C,0); if(r!=null) out=lead+r+trail; }
  if(LANG==='es') out=esWords(out); if(LANG==='fa') out=faDigits(faNames(out)).replace(/, /g,'، ');
  if(C.cache.size>6000) C.cache.clear(); C.cache.set(s,out); return out; }
const _ORIG=new WeakMap(), _SHOWN=new WeakMap();
function trNode(n){
  if(n.nodeType===3){ const p=n.parentNode; if(!p||p.nodeName==='SCRIPT'||p.nodeName==='STYLE') return;
    if(_SHOWN.has(n) && _SHOWN.get(n)===n.data) return;
    const o=n.data; _ORIG.set(n,o); const t=tr(o); _SHOWN.set(n,t); if(t!==o) n.data=t; return; }
  if(n.nodeType===1){ if(n.nodeName==='SCRIPT'||n.nodeName==='STYLE'||n.nodeName==='CANVAS') return;
    for(const a of ['title','aria-label','placeholder']){ if(n.hasAttribute&&n.hasAttribute(a)){ const k='_o_'+a; if(n[k]==null||n.getAttribute(a)!==n[k+'s']){ n[k]=n.getAttribute(a); } const t=tr(n[k]); n[k+'s']=t; if(n.getAttribute(a)!==t) n.setAttribute(a,t); } }
    for(let c=n.firstChild;c;c=c.nextSibling) trNode(c); } }
function retranslateAll(){ const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT); let n;
  while((n=w.nextNode())){ const pn=n.parentNode&&n.parentNode.nodeName; if(pn==='SCRIPT'||pn==='STYLE'||pn==='NOSCRIPT') continue; const o=_ORIG.has(n)?_ORIG.get(n):n.data; const t=tr(o); _ORIG.set(n,o); _SHOWN.set(n,t); if(n.data!==t) n.data=t; }
  for(const el of document.querySelectorAll('[title],[aria-label],[placeholder]')) trNode(el); }
const _trObs=new MutationObserver(recs=>{ if(LANG==='en'&&!_langWasSet) return;
  for(const r of recs){ if(r.type==='characterData') trNode(r.target); else if(r.type==='attributes') trNode(r.target); else for(const a of r.addedNodes) trNode(a); } });
let _langWasSet=false;
function applyLangDoc(){ const h=document.documentElement; h.lang=LANG; h.dir='ltr';
  const b=document.getElementById('langBtn'); if(b) b.textContent='🌐 '+({en:'EN',fa:'فا',es:'ES'})[LANG]; }
function setLang(l){ if(!LANG_NAMES[l]) return; LANG=l; _langWasSet=true; try{ localStorage.setItem('openledger-lang',l); }catch(e){}
  applyLangDoc(); retranslateAll(); for(const b of document.querySelectorAll('.lang-pick button')) b.classList.toggle('go',b.dataset.lang===l); }
function langRow(){ return `<div class="lang-pick" dir="ltr">${Object.entries(LANG_NAMES).map(([k,v])=>`<button class="btn${k===LANG?' go':''}" data-lang="${k}">${v}</button>`).join('')}</div>`; }
function wireLangRow(el){ for(const b of el.querySelectorAll('.lang-pick button')) b.onclick=e=>{ e.stopPropagation(); setLang(b.dataset.lang); }; }
(function(){ const tools=document.getElementById('tools'); if(tools){ const b=document.createElement('button'); b.className='btn'; b.id='langBtn'; b.title='Language';
    b.onclick=()=>{ const ks=Object.keys(LANG_NAMES); setLang(ks[(ks.indexOf(LANG)+1)%ks.length]); }; tools.appendChild(b); }
  _trObs.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['title','aria-label','placeholder']});
  applyLangDoc(); if(LANG!=='en'){ _langWasSet=true; retranslateAll(); } })();
const _titleI18n=title; title=function(){ _titleI18n(); const mb=document.getElementById('mbox'); if(mb&&!mb.querySelector('.lang-pick')){ mb.insertAdjacentHTML('afterbegin',langRow()); wireLangRow(mb); } };
