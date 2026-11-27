/* ===================== DECISION CHAIN · never the same question twice, and a record of
   how each answer shaped the village =====================
   A story, crossroads or news item counts as answered the moment a choice is made (not only
   when its quiz is passed), so it never comes back. Every answer is written into G.chain with
   the village's numbers at that moment, what the choice set in motion right away, and what it
   caused later (consequences, coups, crashes, sanctions). The Log window gets three tabs:
   Events, Decisions (the chain, page by page) and Ledger. */
const CH_STATS=()=>({pop:popUsed(),trust:Math.round(G.trust),happy:Math.round(G.happy),money:Math.round(G.res.money+((G.vault||{}).money||0)),food:Math.round(G.res.food+((G.vault||{}).food||0))});
function chainAdd(e){ G.chain=G.chain||[]; G.chain.push({t:Math.round(G.t),age:G.age,...e,now:[],later:[],before:CH_STATS()}); if(G.chain.length>200) G.chain.shift(); return G.chain.length-1; }
function chainNote(i,where,txt){ const e=G.chain&&G.chain[i]; if(!e||!txt) return; const arr=e[where]; if(!arr.includes(txt)) arr.push(String(txt).slice(0,300)); }

// answered = done: stories and crossroads never come back once a choice is made
const _storyEligibleC=storyEligible; storyEligible=function(s){ if((G.answered||{})[s.id]) return false; return _storyEligibleC(s); };
if(typeof xrEligible==='function'){ const _xrEC=xrEligible; xrEligible=function(s){ if((G.answered||{})[s.id]) return false; return _xrEC(s); }; }
for(const s of STORIES) (s.choices||[]).forEach((c,ci)=>{ const f=c.fx; c.fx=function(){ (G.answered=G.answered||{})[s.id]=1;
  const i=chainAdd({kind:s.id.startsWith('x_')?'crossroads':'story',id:s.id,title:s.title,choice:c.l}); G._cap=i; try{ f.apply(this,arguments); } finally{ G._cap=null; }
  try{ const o=typeof c.out==='function'?c.out():c.out; if(o) G.chain[G.chain.length-1].out=String(o).replace(/<[^>]+>/g,'').slice(0,300); }catch(e){} }; });
// news: one appearance each, and the answer goes in the chain
if(typeof newsResult==='function'){ const _nrC=newsResult; newsResult=function(n,acted,checks){ const i=chainAdd({kind:'news',id:n.id,title:n.head(),choice:acted?`Believed it and acted`:`Didn't act on it`,verdict:n.truth()});
  G._cap=i; let r; try{ r=_nrC(n,acted,checks); } finally{ G._cap=null; } const e=G.chain[i]; if(e) e.now=e.now.filter(x=>!x.startsWith(n.outlet+":")); return r; }; }

// capture what each answer set in motion (deeds, toasts, banners), and what came back later
const _logEvtC=logEvt; logEvt=function(t){ _logEvtC(t); if(G&&G._cap!=null) chainNote(G._cap,G._capLater?'later':'now',t); };
const _bannerC=banner; banner=function(t){ _bannerC(t); if(G&&G._cap!=null) chainNote(G._cap,G._capLater?'later':'now',t); };
if(typeof showEcho==='function'){ const _seC=showEcho; showEcho=function(title,choice,msg){ _seC(title,choice,msg); if(!G||!G.chain) return; for(let i=G.chain.length-1;i>=0;i--){ const e=G.chain[i]; if(e.title===title&&e.choice===choice){ chainNote(i,'later',msg); break; } } }; }
if(typeof nLater==='function'){ const _nlC=nLater; nLater=function(sec,k){ _nlC(sec,k); const L=G.nlater[G.nlater.length-1]; if(L&&G._cap!=null) L.src=G._cap; };
  laterTickN=function(){ if(!G.nlater||!G.nlater.length) return; const due=G.nlater.filter(l=>l.t<=G.t); G.nlater=G.nlater.filter(l=>l.t>G.t);
    for(const l of due){ if(l.src!=null){ G._cap=l.src; G._capLater=1; } try{ NL[l.k]&&NL[l.k](); } finally{ G._cap=null; G._capLater=0; } } }; }

/* ---------- the Log window, with tabs ---------- */
const CH_KIND={story:`Story`,crossroads:`Crossroads`,news:`News`};
const CH_VERD={true:`it was true`,spin:`it was spin`,false:`it was false`};
let chPage=-1;
function chainDiff(a,b){ const out=[]; const f=(k,l)=>{ if(a[k]!==b[k]) out.push(`${l} ${fmt(a[k])} → ${fmt(b[k])}`); }; f('pop',`People`); f('trust',`Trust`); f('happy',`Happiness`); f('food',`Food`); if(G.age>=2) f('money',resName('money')); return out.join(' · '); }
function chainHtml(){ const C=G.chain||[]; if(!C.length) return `<p>No decisions yet. Every answer you give to a story, a crossroads or the news will be written here, with what it led to.</p>`;
  const per=3, pages=Math.ceil(C.length/per); if(chPage<0||chPage>=pages) chPage=pages-1; const s=chPage*per, part=C.slice(s,s+per);
  const items=part.map((e,j)=>{ const i=s+j, next=C[i+1]?C[i+1].before:CH_STATS(); const d=chainDiff(e.before,next);
    return `<div class="ch-e"><small>${Math.floor(e.t/60)} min · ${AGES[e.age]?AGES[e.age].name:''} · ${CH_KIND[e.kind]||''}</small><b>${e.title}</b>
      <p class="ch-c">You chose: <i>${e.choice}</i>${e.verdict?` (${CH_VERD[e.verdict]||''})`:''}</p>${e.now.length?`<p class="ch-n"><b class="ch-k">Right away:</b> ${e.now.slice(0,2).map(x=>`<span>${escH(x)}</span>`).join('<i class="ch-s"> · </i>')}</p>`:''}${e.later.length?`<p class="ch-l"><b class="ch-k">Later:</b> ${e.later.slice(0,2).map(x=>`<span>${escH(x)}</span>`).join('<i class="ch-s"> · </i>')}</p>`:''}${d?`<p class="ch-d">${i+1<C.length?`Until your next decision`:`Since then`}: ${d}</p>`:''}</div>`; }).join('<div class="ch-arrow">→</div>');
  const sys=typeof sysTop==='function'?sysTop():null; const L=typeof landOf==='function'?landOf().n:'';
  return `<p class="ch-sum"><span>${C.length} decisions so far.</span> ${L?`<span>Your land: ${L}.</span> `:''}${sys?`<span>Your economy is becoming: ${SYSN[sys]}.</span> `:''}<span>Each answer below led to the next chapter of your village.</span></p><div class="ch-row">${items}</div>
    <div class="ch-nav"><button class="btn" id="chPrev"${chPage<=0?' disabled':''}>◂ Earlier</button><span>Page ${chPage+1} of ${pages}</span><button class="btn" id="chNext"${chPage>=pages-1?' disabled':''}>Later ▸</button></div>`; }
function logTabs(tab){ pause(true); const T=(k,l)=>`<button class="btn${tab===k?' go':''}" data-tab="${k}">${l}</button>`;
  const head=`<div class="log-tabs">${T('events',`Events`)}${T('chain',`Decisions`)}${T('ledger',`Ledger`)}</div>`;
  if(tab==='ledger'){ openLedger(); return; }
  const body=tab==='chain'?`<h2>How your decisions shaped the village</h2>${chainHtml()}`:evHtml();
  modal(head+body+`<div class="choices"><button class="btn go" id="ok">Back to the game</button></div>`, el=>{ wireTabs(el); el.querySelector('#ok').onclick=closeModal;
    const ep=el.querySelector('#evPrev'), en=el.querySelector('#evNext'); if(ep) ep.onclick=()=>{ evPage++; logTabs('events'); }; if(en) en.onclick=()=>{ evPage--; logTabs('events'); }; const p=el.querySelector('#chPrev'), n=el.querySelector('#chNext'); if(p) p.onclick=()=>{ chPage--; logTabs('chain'); }; if(n) n.onclick=()=>{ chPage++; logTabs('chain'); }; }); }
function wireTabs(el){ el.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{ if(b.dataset.tab==='chain') chPage=-1; if(b.dataset.tab==='events') evPage=0; logTabs(b.dataset.tab); }); }
logBtn.onclick=()=>logTabs('events');
const _openLedgerC=openLedger; openLedger=function(){ _openLedgerC(); const mb=$('#mbox'); if(mb&&!mb.querySelector('.log-tabs')){ mb.insertAdjacentHTML('afterbegin',`<div class="log-tabs"><button class="btn" data-tab="events">Events</button><button class="btn" data-tab="chain">Decisions</button><button class="btn go" data-tab="ledger">Ledger</button></div>`); wireTabs(mb); } };

let evPage=0;
function evHtml(){ const all=VLOG.slice().reverse(), per=9, pages=Math.max(1,Math.ceil(all.length/per)); evPage=clamp(evPage,0,pages-1); const part=all.slice(evPage*per,evPage*per+per);
  return `<h2>Village log</h2><div class="ev-list">${part.map(l=>`<p>${l}</p>`).join('')||'<p>Nothing yet.</p>'}</div>${pages>1?`<div class="ch-nav"><button class="btn" id="evPrev"${evPage>=pages-1?' disabled':''}>◂ Earlier</button><span>Page ${evPage+1} of ${pages}</span><button class="btn" id="evNext"${evPage<=0?' disabled':''}>Later ▸</button></div>`:''}`; }
