/* ===================== REPORTS · testers tell you what broke; crashes report themselves =====================
   1) "Report a problem" (a tab in the Log window, and a button in Help): the tester writes what
      happened; the report is saved with the game's state (age, land, people, language, recent
      events) to reports/<their id> in the database, which only the artifact's owner can read.
      Signed out or offline, it is kept in this browser and can be copied as text.
   2) Crash catcher: the main loop's parts (economy, units, drawing, panels) run inside a guard.
      An error is recorded once per kind and the game keeps running instead of freezing. */
const RP={db:null,uid:null,ready:null,sent:new Set(),local:[]};
const GAME_VERSION='beta-1';
RP.ready=(async function(){ if(typeof claude==='undefined'||!claude||!claude.use) return false; let db=null,user=null;
  try{ [db,user]=await Promise.all([claude.use('db'),claude.use('user')]); }catch(e){} const uid=user?await user.id():null; if(!db||!uid) return false; RP.db=db; RP.uid=uid; return true; })();
function rpState(){ if(!G) return {}; return {age:G.age, land:G.land||'', mins:Math.floor(G.t/60), pop:popUsed(), happy:Math.round(G.happy), trust:Math.round(G.trust), food:Math.round(G.res.food), lang:typeof LANG!=='undefined'?LANG:'en', map:MW+'x'+MH, ents:G.ents.length, recent:(typeof VLOG!=='undefined'?VLOG.slice(-6):[])}; }
async function rpSave(item){ item={...item, at:Date.now(), v:GAME_VERSION, game:rpState(), screen:innerWidth+'x'+innerHeight, ua:navigator.userAgent.slice(0,140)};
  await RP.ready; if(RP.db){ try{ const ref=RP.db.doc('reports/'+RP.uid); const d=await ref.get(); const items=d.exists?((d.data().items)||[]):[]; items.push(item); await ref.set({items:items.slice(-30)}); return 'sent'; }catch(e){} }
  try{ const L=JSON.parse(localStorage.getItem('ol-reports')||'[]'); L.push(item); localStorage.setItem('ol-reports',JSON.stringify(L.slice(-30))); }catch(e){} return 'local'; }
// crashes: record each kind once per session, keep the game running
function rpCrash(where,e){ const msg=String(e&&e.message||e).slice(0,200); const key=where+'|'+msg; if(RP.sent.has(key)) return; RP.sent.add(key);
  rpSave({kind:'crash', where, text:msg, stack:String(e&&e.stack||'').split('\n').slice(0,6).join(' | ').slice(0,700)});
  if(RP.sent.size===1&&typeof toast==='function') toast(`Something went wrong behind the scenes. The game kept going, and a report was saved for the designer.`); }
addEventListener('error',e=>rpCrash('window',e.error||e.message)); addEventListener('unhandledrejection',e=>rpCrash('promise',e.reason));
const guard=(name,fn)=>function(...a){ try{ return fn.apply(this,a); }catch(e){ rpCrash(name,e); } };
econTick=guard('economy',econTick); updateUnit=guard('units',updateUnit); render=guard('drawing',render); refreshPanel=guard('panel',refreshPanel); hud=guard('top bar',hud);
if(typeof updateBld==='function') updateBld=guard('buildings',updateBld);

// the form
function reportHtml(){ return `<h2>Report a problem</h2><p class="rp-p">What happened? What did you expect? Anything confusing, unfair or broken helps. Your game's state (age, land, people, language) is attached automatically.</p>
  <textarea id="rpText" maxlength="1500" placeholder="For example: I built a farm but nobody worked on it…"></textarea>
  <div class="rp-row"><button class="btn go" id="rpSend">Send report</button><span id="rpMsg"></span></div>
  <div class="choices"><button class="btn" id="ok">Back to the game</button></div>`; }
function wireReport(el){ const s=el.querySelector('#rpSend'), msg=el.querySelector('#rpMsg'), ta=el.querySelector('#rpText'); setTimeout(()=>ta&&ta.focus(),50);
  ta.addEventListener('keydown',e=>e.stopPropagation());
  s.onclick=async()=>{ const t=(ta.value||'').trim(); if(t.length<3){ msg.textContent=`Write a few words first.`; return; } s.disabled=true; msg.textContent=`Sending…`;
    const r=await rpSave({kind:'player', text:t.slice(0,1500)}); ta.value=''; s.disabled=false;
    msg.textContent=r==='sent'?`Thank you! Your report was sent to the designer.`:`Saved in this browser (you're not signed in). Thank you!`; };
  el.querySelector('#ok').onclick=()=>closeModal(); }
function openReport(){ pause(true); modal(`<div class="log-tabs"><button class="btn" data-tab="events">Events</button><button class="btn" data-tab="chain">Decisions</button><button class="btn" data-tab="ledger">Ledger</button><button class="btn go" data-tab="report">Report a problem</button></div>`+reportHtml(), el=>{ wireTabs(el); wireReport(el); }); }
const _wireTabsR=wireTabs; wireTabs=function(el){ const bar=el.querySelector('.log-tabs'); if(bar&&!bar.querySelector('[data-tab="report"]')) bar.insertAdjacentHTML('beforeend',`<button class="btn" data-tab="report">Report a problem</button>`);
  _wireTabsR(el); const r=el.querySelector('[data-tab="report"]'); if(r) r.onclick=openReport; };
// a button in Help too
const _helpBtn=document.getElementById('help'); if(_helpBtn) _helpBtn.addEventListener('click',()=>setTimeout(()=>{ const ch=$('#mbox .choices'); if(ch&&!ch.querySelector('#rpOpen')){ const b=document.createElement('button'); b.className='btn'; b.id='rpOpen'; b.textContent=`Report a problem`; b.onclick=openReport; ch.appendChild(b); } },0));
