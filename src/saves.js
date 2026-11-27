/* ===================== SAVES · five save slots plus an autosave =====================
   The autosave lives where it always did ("openledger-save"). It is now also written when the
   player leaves or hides the page, when the age changes and after each story choice, so the
   game always picks up where it left off. Five named slots hold games the player saves by hand.
   Loading a slot copies it into the autosave and loads that. */
const SLOTS=5, SLOT_KEY=i=>'ol-slot-'+i, AUTO_KEY='openledger-save';
const lsGet=k=>{ try{ return localStorage.getItem(k); }catch(e){ return null; } };
function slotMeta(){ try{ return JSON.parse(lsGet('ol-slots')||'{}'); }catch(e){ return {}; } }
function setSlotMeta(m){ try{ localStorage.setItem('ol-slots',JSON.stringify(m)); }catch(e){} }
function metaNow(name){ return {name:String(name||'').slice(0,30), age:G.age, land:G.land||'valley', pop:popUsed(), mins:Math.floor(G.t/60), at:Date.now()}; }
const inRealGame=()=>!!G&&!G.over&&G.t>3;
function autoSave(){ if(!inRealGame()) return false; save(); const ok=lsGet(AUTO_KEY)!=null; if(ok){ const m=slotMeta(); m.auto=metaNow(''); setSlotMeta(m); } return ok; }
function saveSlot(i,name){ if(!G) return false; save(); const s=lsGet(AUTO_KEY); if(!s){ toast(`Couldn't save: the browser's storage is full.`); return false; }
  try{ localStorage.setItem(SLOT_KEY(i),s); }catch(e){ toast(`Couldn't save: the browser's storage is full. Delete an old save first.`); return false; }
  const m=slotMeta(); m[i]=metaNow(name); m.auto=metaNow(''); setSlotMeta(m); toast(`Game saved.`); return true; }
function loadSlot(i){ const s=i==='auto'?lsGet(AUTO_KEY):lsGet(SLOT_KEY(i)); if(!s) return false;
  if(inRealGame()&&i!=='auto') autoSave();
  try{ if(i!=='auto') localStorage.setItem(AUTO_KEY,s); }catch(e){ return false; }
  const ok=load(); if(!ok) return false; const m=slotMeta(); if(i!=='auto'&&m[i]){ m.auto={...m[i],name:''}; setSlotMeta(m); }
  closeModal(); paused=false; G.over=false; refreshPanel(true); toast(`Game loaded.`); return true; }
function deleteSlot(i){ try{ localStorage.removeItem(SLOT_KEY(i)); }catch(e){} const m=slotMeta(); delete m[i]; setSlotMeta(m); }
function slotLine(m){ if(!m) return `<i>Empty</i>`; const L=typeof LANDS!=='undefined'?(LANDS[m.land]||{}).n:''; const d=new Date(m.at);
  return `${m.name?`<b>${escH(m.name)}</b>`:''}<small>${AGES[m.age]?AGES[m.age].name:''}${L?` · ${L}`:''} · ${m.pop} people · ${m.mins} min · ${d.toLocaleDateString()} ${d.toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})}</small>`; }
function savesMenu(fromTitle){ const m=slotMeta(); const canSave=!fromTitle&&inRealGame(); const hasAuto=!!lsGet(AUTO_KEY);
  let rows=`<tr class="sv-auto"><td>${hasAuto?slotLine(m.auto||{name:'',age:1,land:'valley',pop:0,mins:0,at:Date.now()}):`<i>No autosave yet</i>`}<small class="sv-tag">Autosave · saved automatically when you leave</small></td><td class="sv-act">${hasAuto?`<button class="btn" data-load="auto">Load</button>`:''}</td></tr>`;
  for(let i=1;i<=SLOTS;i++){ const has=!!lsGet(SLOT_KEY(i)); rows+=`<tr><td>${has?slotLine(m[i]):`<i>Empty slot</i>`}</td><td class="sv-act">${canSave?`<button class="btn go" data-save="${i}">${has?`Overwrite`:`Save here`}</button>`:''}${has?`<button class="btn" data-load="${i}">Load</button><button class="btn" data-del="${i}" title="Delete this save">✕</button>`:''}</td></tr>`; }
  { const hasQ=!!lsGet(SLOT_KEY('q')); rows+=`<tr class="sv-quick"><td>${hasQ?slotLine(m.q):`<i>No quick save yet</i>`}<small class="sv-tag">Quick save · save with the save icon or Ctrl+S, load with the folder icon or F9</small></td><td class="sv-act">${hasQ?`<button class="btn" data-load="q">Load</button><button class="btn" data-del="q" title="Delete this save">✕</button>`:''}</td></tr>`; }
  modal(`<span class="yr">${canSave?`Save or load`:`Load a game`}</span><h2>Saved games</h2>${canSave?`<div class="sv-name"><input id="svName" maxlength="30" placeholder="Name this save (optional)"></div>`:''}<table class="sv">${rows}</table>
    <p class="sv-note">Saves are kept in this browser on this device. Your game also saves itself every few seconds, when you switch tabs or close the page, when you reach a new age, and after each story.</p>
    <div class="choices"><button class="btn" id="ok">${fromTitle?`Back`:`Close`}</button></div>`,
    el=>{ el.querySelectorAll('[data-save]').forEach(b=>b.onclick=()=>{ const i=+b.dataset.save; if(saveSlot(i,(el.querySelector('#svName')||{}).value||'')) savesMenu(false); });
      el.querySelectorAll('[data-load]').forEach(b=>b.onclick=()=>{ const v=b.dataset.load, i=v==='auto'||v==='q'?v:+v; if(!loadSlot(i)) toast(`That save couldn't be loaded.`); });
      el.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{ const i=b.dataset.del==='q'?'q':+b.dataset.del; if(b.dataset.sure){ deleteSlot(i); savesMenu(fromTitle); } else { b.dataset.sure=1; b.textContent=`Delete?`; b.classList.add('warn'); } });
      el.querySelector('#ok').onclick=()=>fromTitle?title():closeModal(); }); }

// buttons: top bar, and the title screen
(function(){ const tools=document.getElementById('tools'); if(!tools) return; const b=document.createElement('button'); b.className='btn'; b.id='savesBtn'; b.title=`Save or load a game`; b.textContent=`Save`;
  b.onclick=()=>{ if(!G) return; paused=true; savesMenu(!inRealGame()); }; const help=document.getElementById('help'); tools.insertBefore(b,help||null);
  const q=document.createElement('button'); q.className='btn qsave'; q.id='qsaveBtn'; q.title=`Save game (Ctrl+S)`; q.setAttribute('aria-label',`Save game`);
  q.innerHTML='<svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true"><path d="M2 1.5h9.5L14.5 4.5V14a.5.5 0 0 1-.5.5H2a.5.5 0 0 1-.5-.5V2a.5.5 0 0 1 .5-.5z" fill="none" stroke="currentColor" stroke-width="1.4"/><rect x="4.5" y="1.5" width="6" height="4" fill="currentColor"/><rect x="4" y="9" width="8" height="5.5" rx=".5" fill="none" stroke="currentColor" stroke-width="1.2"/></svg>';
  q.onclick=()=>quickSave(); tools.insertBefore(q,b);
  const l=document.createElement('button'); l.className='btn qsave'; l.id='qloadBtn'; l.title=`Load your quick save (F9)`; l.setAttribute('aria-label',`Load game`);
  l.innerHTML='<svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true"><path d="M1.5 3.5h4l1.5 1.5h6.5v2" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M1.5 3.5v9.5h11l2-6.5H4L1.5 13" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>';
  l.onclick=()=>quickLoad(); tools.insertBefore(l,b); })();
// load: the quick save if there is one (the game you were playing is kept in the Autosave slot first), otherwise the list of saves
function quickLoad(){ if(!G) return; if(!lsGet(SLOT_KEY('q'))){ paused=true; savesMenu(!inRealGame()); toast(`No quick save yet. Pick a saved game to load.`); return; }
  const had=inRealGame(); if(loadSlot('q')){ toast(had?`Quick save loaded. The game you were playing is kept in the Autosave slot.`:`Quick save loaded.`); const l=document.getElementById('qloadBtn'); if(l){ l.classList.remove('saved'); void l.offsetWidth; l.classList.add('saved'); } }
  else toast(`That save couldn't be loaded.`); }
addEventListener('keydown',e=>{ if(e.key==='F9'){ e.preventDefault(); if($('#modal').hidden) quickLoad(); } });
function quickSave(){ if(!G||!inRealGame()){ toast(`Start a game first.`); return false; } const ok=saveSlot('q',`Quick save`); const q=document.getElementById('qsaveBtn'); if(ok&&q){ q.classList.remove('saved'); void q.offsetWidth; q.classList.add('saved'); } return ok; }
addEventListener('keydown',e=>{ if((e.ctrlKey||e.metaKey)&&(e.key==='s'||e.key==='S')){ e.preventDefault(); quickSave(); } });
const _titleSv=title; title=function(){ _titleSv(); const mb=document.getElementById('mbox'); const ch=mb&&mb.querySelector('.choices');
  const any=[1,2,3,4,5,'q'].some(i=>lsGet(SLOT_KEY(i)))||!!lsGet(AUTO_KEY);
  if(ch&&any&&!ch.querySelector('#loadg')){ const b=document.createElement('button'); b.className='btn'; b.id='loadg'; b.textContent=`Load game`; b.onclick=()=>savesMenu(true); const how=ch.querySelector('#how'); ch.insertBefore(b,how||null); } };
const _closeModalSv=closeModal; closeModal=function(){ const wasSaves=!!document.querySelector('#mbox table.sv'); _closeModalSv(); if(wasSaves&&G&&!G.over) paused=false; };

// automatic saves: leaving, hiding the page, new age, after a story
addEventListener('visibilitychange',()=>{ if(document.visibilityState==='hidden') autoSave(); });
addEventListener('pagehide',()=>autoSave());
addEventListener('beforeunload',()=>autoSave());
const _econSv=econTick; econTick=function(){ _econSv(); if(!G) return; if(G._svAge!==G.age){ if(G._svAge!=null) autoSave(); G._svAge=G.age; } };
const _playStorySv=playStory; playStory=function(s){ const r=_playStorySv(s); setTimeout(()=>{ const iv=setInterval(()=>{ if($('#modal').hidden){ clearInterval(iv); autoSave(); } },1000); },500); return r; };
