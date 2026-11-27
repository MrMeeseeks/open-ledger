/* ===================== LEDGER · reserves you can rely on, and a forecast =====================
   1) Reserves: for each resource the player sets an amount to keep. It is moved into the
      granary/vault (G.vault), where nothing automatic can touch it: not the villagers' own
      building projects, canoes, bridges, greedy villagers, thieves or outlaws. When the player
      buys or builds something themselves, the vault tops up the cost automatically.
   2) The Ledger window: for each resource, what came in and went out over the last minute, how
      much of that went to the villagers' own projects, and where the stock will be in 5 minutes. */
const LR=['food','wood','metal','money'];
let LAST_USER=0; for(const ev of ['pointerdown','keydown']) document.addEventListener(ev,()=>{ LAST_USER=performance.now(); },true);
const byUser=()=>performance.now()-LAST_USER<600;
function vaultOf(){ return G.vault||(G.vault={food:0,wood:0,metal:0,money:0}); }
function keepOf(){ return G.keep||(G.keep={food:0,wood:0,metal:0,money:0}); }
// spending: automatic spending sees only what's outside the vault; the player's own spending may draw on it
const _canAffordL=canAfford; canAfford=function(c){ if(_canAffordL(c)) return true; if(!G||!G.vault) return false; return Object.entries(c).every(([k,v])=>G.res[k]+(G.vault[k]||0)>=v); };
const _payL=pay; pay=function(c){ if(!G) return _payL(c); const V=vaultOf();
  if(byUser()){ for(const [k,v] of Object.entries(c)){ const short=v-G.res[k]; if(short>0&&V[k]>0){ const t=Math.min(short,V[k]); V[k]-=t; G.res[k]+=t; } } return _payL(c); }
  if(!Object.entries(c).every(([k,v])=>G.res[k]>=v)) return false;
  const r=_payL(c); if(r!==false) for(const [k,v] of Object.entries(c)) ledAdd(k,'own',v); return r; };

// filling and releasing the reserve, and the per-minute ledger
function ledAdd(k,cat,v){ const L=G.led||(G.led={}); const row=L[k]||(L[k]={in:[],out:[],own:[]}); (row[cat]||(row[cat]=[])).push([G.t,v]); }
function ledSum(k,cat){ const row=(G.led||{})[k]; if(!row||!row[cat]) return 0; const t0=G.t-60; row[cat]=row[cat].filter(e=>e[0]>=t0); return row[cat].reduce((s,e)=>s+e[1],0); }
function vaultTick(){ const V=vaultOf(), K=keepOf();
  for(const k of LR){ if(V[k]>K[k]){ G.res[k]+=V[k]-K[k]; V[k]=K[k]; } else if(V[k]<K[k]&&G.res[k]>0){ const m=Math.min(G.res[k],K[k]-V[k]); G.res[k]-=m; V[k]+=m; } }
  const S=G._ledSnap; const now={}; for(const k of LR) now[k]=G.res[k]+V[k];
  if(S) for(const k of LR){ const d=now[k]-S[k]; if(d>0) ledAdd(k,'in',d); else if(d<0) ledAdd(k,'out',-d); }
  G._ledSnap=now; }
const _econL=econTick; econTick=function(){ _econL(); if(!G||G.over) return; vaultTick(); if(LEDOPEN&&!$('#modal').hidden&&$('#mbox').querySelector('table.led')) ledgerRefresh(); };


/* ---------- the Ledger window ---------- */
let LEDOPEN=false;
const LED_NAME={food:`Food`,wood:`Wood`,metal:`Metal`};
const ledName=k=>k==='money'?(AGES[G.age].money||`Money`):LED_NAME[k];
function ledRows(){ const V=vaultOf(), K=keepOf(); return LR.filter(k=>k!=='money'||G.age>=2).map(k=>{ const inn=Math.round(ledSum(k,'in')), out=Math.round(ledSum(k,'out')), own=Math.round(ledSum(k,'own')), net=inn-out;
  const have=Math.floor(G.res[k]+V[k]), f5=Math.max(0,Math.round(have+net*5));
  return `<tr><td><b>${ledName(k)}</b></td><td class="num">${fmt(have)}</td>
    <td class="keep"><button class="btn" data-k="${k}" data-d="-50">−</button><span>${fmt(K[k])}</span><button class="btn" data-k="${k}" data-d="50">+</button><small>${fmt(Math.floor(V[k]))} kept safe</small></td>
    <td class="num in">+${fmt(inn)}</td><td class="num out">−${fmt(out)}${own?`<small>${fmt(own)} on villagers' own building</small>`:''}</td>
    <td class="num ${net>=0?'in':'out'}">${net>=0?'+':'−'}${fmt(Math.abs(net))}</td><td class="num">${fmt(f5)}</td></tr>`; }).join(''); }
function ledgerHtml(){ const auto=G.autoBuild!==false; return `<span class="yr">Your village's books</span><h2>Ledger</h2>
  <table class="led"><tr><th></th><th>You have</th><th>Reserve (only you can spend it)</th><th>Came in<small>last minute</small></th><th>Went out<small>last minute</small></th><th>Net per minute</th><th>In 5 minutes</th></tr>${ledRows()}</table>
  <div class="led-auto"><button class="btn${auto?'':' go'}" id="ledAuto">${auto?`Stop villagers building on their own`:`Let villagers build on their own again`}</button><span>${auto?`Villagers now build what they think the village needs, with what's not in the reserve.`:`Villagers only build what you order. Your stock moves only when you spend it, or when someone eats, steals or trades.`}</span></div>
  <p class="led-note">Set a reserve and the village puts that much aside where nothing automatic can touch it: not the villagers' own projects, not canoes or bridges, not thieves or greedy neighbours. When you build or buy something yourself, it is used automatically.</p>
  <div class="choices"><button class="btn go" id="ok">Back to the game</button></div>`; }
function ledgerRefresh(){ const t=$('#mbox table.led'); if(!t) return; t.innerHTML=t.rows[0].outerHTML+ledRows(); wireLedger($('#mbox'),true); }
function wireLedger(el,rowsOnly){ el.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{ const K=keepOf(); K[b.dataset.k]=Math.max(0,K[b.dataset.k]+(+b.dataset.d)); vaultTick(); ledgerRefresh();
    lessonOnce('reserve',`<b>Reserves.</b> Joseph told Pharaoh to store grain in the seven good years for the seven lean ones. Banks keep reserves for the same reason: a stock you don't touch lets you plan, and survive a bad year. Its cost is that money set aside earns nothing while it waits.`); });
  if(rowsOnly) return; const a=el.querySelector('#ledAuto'); if(a) a.onclick=()=>{ G.autoBuild=G.autoBuild===false?true:false; const ab=$('#autoBtn'); if(ab) ab.textContent=G.autoBuild===false?'Auto ✗':'Auto ✓'; openLedger(); };
  el.querySelector('#ok').onclick=()=>closeModal(); }
function openLedger(){ if(!G) return; LEDOPEN=true; pause(true); modal(ledgerHtml(),el=>wireLedger(el,false)); }
const _closeModalL=closeModal; closeModal=function(){ const was=LEDOPEN&&!!document.querySelector('#mbox table.led'); _closeModalL(); if(was){ LEDOPEN=false; if(G&&!G.over) pause(false); } };
document.getElementById('res').addEventListener('click',()=>{ if(G&&$('#modal').hidden) openLedger(); }); document.getElementById('res').title=`Click to open the Ledger: income, spending and reserves`;
// the top bar: show what is kept safe
const _hudL=hud; hud=function(){ _hudL(); if(!G||!G.vault) return; const V=G.vault; const ks=LR.filter(k=>V[k]>=1); if(!ks.length) return; const el=document.createElement('div'); el.className='rc'; el.style.cursor='pointer';
  el.title=`Kept safe in the reserve: ${ks.map(k=>`${fmt(V[k])} ${ledName(k).toLowerCase()}`).join(', ')}. Click to open the Ledger.`; el.onclick=openLedger;
  el.innerHTML=`<span style="color:#f4c542">🔒</span><b>${fmt(ks.reduce((s,k)=>s+V[k],0))}</b><small>reserve</small>`; $('#res').appendChild(el); };

/* ---------- what free villagers work on ---------- */
const IDLE_OPTS=[['auto',`Let them choose`],['farm',`Farms`],['food',`Gather food`],['wood',`Wood`],['metal',`Metal`],['build',`Building sites only`]];
const _findWorkI=findWork; findWork=function(u){ const p=G.idlePref||'auto'; if(p==='auto') return _findWorkI(u);
  const near=e=>Math.hypot((e.tx+(e.w||1)/2)*T-u.x,(e.ty+(e.h||1)/2)*T-u.y);
  const site=G.ents.filter(e=>e.kind==='bld'&&e.owner==='p'&&e.built<1&&G.ents.filter(w=>w.kind==='unit'&&w.target===e.id&&(w.state==='build'||w.state==='toBuild')).length<2).sort((a,b)=>near(a)-near(b))[0];
  if(site&&near(site)<40*T) return ['build',site]; if(p==='build') return null;
  if(p==='farm'){ const f=G.ents.filter(e=>e.kind==='bld'&&e.owner==='p'&&e.built>=1&&BLD[e.type].farm&&!['canal','levee'].includes(e.type)&&!G.ents.some(w=>w.kind==='unit'&&w.target===e.id&&['farm','toFarm','farmReturn'].includes(w.state))).sort((a,b)=>near(a)-near(b))[0]; if(f) return ['farm',f]; }
  const k=p==='farm'?'food':p;
  const r=G.ents.filter(e=>e.kind==='res'&&e.k===k&&(e.amt==null||e.amt>0)).sort((a,b)=>near(a)-near(b))[0]; if(r&&near(r)<40*T) return [k,r];
  return _findWorkI(u); };
const _updI=updateUnit; updateUnit=function(u,dt){ if(G&&G.idlePref&&G.idlePref!=='auto'&&u.type==='villager'&&u.owner==='p'&&u.state==='idle'&&(u.patience||0)>5) u.patience=5; return _updI(u,dt); };
const _ledgerHtmlI=ledgerHtml; ledgerHtml=function(){ const h=_ledgerHtmlI(); const p=G.idlePref||'auto';
  const row=`<div class="led-idle"><b>When villagers have nothing to do:</b>${IDLE_OPTS.map(([k,l])=>`<button class="btn${p===k?' go':''}" data-idle="${k}">${l}</button>`).join('')}</div>`;
  return h.replace('<div class="led-auto">',row+'<div class="led-auto">'); };
const _wireLedgerI=wireLedger; wireLedger=function(el,rowsOnly){ _wireLedgerI(el,rowsOnly); if(rowsOnly) return; el.querySelectorAll('[data-idle]').forEach(b=>b.onclick=()=>{ G.idlePref=b.dataset.idle; openLedger(); }); };
