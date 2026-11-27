/* ===================== CLOUD SAVES · your saves follow your account =====================
   For a signed-in player, every save (the autosave and the five slots) is also copied to their
   own private space in the game's database (data/users/<id>/), which only they can read.
   A save is split into parts under 200 KB. An "index" document lists what is stored and when.
   When a game is loaded, whichever copy is newer, this browser's or the account's, wins. */
const CL={db:null,uid:null,on:false,idx:{},queue:Promise.resolve(),lastAuto:0,ready:null};
const CL_PART=180000;
CL.ready=(async function(){ if(typeof claude==='undefined'||!claude||!claude.use) return false;
  let db=null,user=null; try{ [db,user]=await Promise.all([claude.use('db'),claude.use('user')]); }catch(e){}
  const uid=user?await user.id():null; if(!db||!uid) return false; CL.db=db; CL.uid=uid;
  try{ const d=await clDoc('index').get(); CL.idx=d.exists?(d.data().slots||{}):{}; CL.on=true; }catch(e){ CL.on=false; }
  const mb=$('#mbox'), ch=mb&&!$('#modal').hidden&&mb.querySelector('#new')&&mb.querySelector('.choices'); if(CL.on&&ch&&!ch.querySelector('#loadg')&&Object.keys(CL.idx).length){ const b=document.createElement('button'); b.className='btn'; b.id='loadg'; b.textContent=`Load game`; b.onclick=()=>savesMenu(true); ch.insertBefore(b,ch.querySelector('#how')||null); }
  return CL.on; })();
const clDoc=k=>CL.db.collection('data/users/'+CL.uid).doc(k);
const clKey=i=>i==='auto'?'auto':'s'+i;
function clUpload(i,str,meta){ if(!CL.on||!str) return; const k=clKey(i);
  CL.queue=CL.queue.then(async()=>{ const n=Math.ceil(str.length/CL_PART);
    for(let p=0;p<n;p++) await clDoc(k+'_'+p).set({d:str.slice(p*CL_PART,(p+1)*CL_PART)});
    CL.idx[k]={...meta,parts:n}; await clDoc('index').set({slots:CL.idx}); }).catch(()=>{ CL.err=1; }); }
async function clDownload(i){ const k=clKey(i), m=CL.idx[k]; if(!CL.on||!m) return null; let s='';
  for(let p=0;p<m.parts;p++){ const d=await clDoc(k+'_'+p).get(); if(!d.exists) return null; s+=d.data().d||''; } return s; }
function clDelete(i){ if(!CL.on) return; const k=clKey(i), m=CL.idx[k]; if(!m) return; delete CL.idx[k];
  CL.queue=CL.queue.then(async()=>{ for(let p=0;p<(m.parts||1);p++) await clDoc(k+'_'+p).delete(); await clDoc('index').set({slots:CL.idx}); }).catch(()=>{}); }
const localMeta=i=>{ const m=slotMeta(); return i==='auto'?m.auto:m[i]; };
const cloudNewer=i=>{ const c=CL.idx[clKey(i)], l=localMeta(i); return !!c&&(!l||!(i==='auto'?lsGet(AUTO_KEY):lsGet(SLOT_KEY(i)))||c.at>l.at+1000); };

// mirror every local save to the account
const _autoSaveCl=autoSave; autoSave=function(force){ const ok=_autoSaveCl(); if(ok&&CL.on&&(force||Date.now()-CL.lastAuto>60000)){ CL.lastAuto=Date.now(); clUpload('auto',lsGet(AUTO_KEY),slotMeta().auto); } return ok; };
const _saveSlotCl=saveSlot; saveSlot=function(i,name){ const ok=_saveSlotCl(i,name); if(ok&&CL.on){ clUpload(i,lsGet(SLOT_KEY(i)),slotMeta()[i]); CL.lastAuto=Date.now(); clUpload('auto',lsGet(AUTO_KEY),slotMeta().auto); } return ok; };
const _deleteSlotCl=deleteSlot; deleteSlot=function(i){ _deleteSlotCl(i); clDelete(i); };
// leaving the page: always push the autosave (best effort)
addEventListener('visibilitychange',()=>{ if(document.visibilityState==='hidden') autoSave(true); });
addEventListener('pagehide',()=>autoSave(true));
const _econCl=econTick; econTick=function(){ _econCl(); if(G&&CL.on&&(G.t|0)%60===0&&G.t>5) autoSave(); };

// loading: pull the account's copy first when it is newer
const _loadSlotCl=loadSlot; loadSlot=function(i){ if(CL.on&&cloudNewer(i)){ toast(`Fetching your save from your account…`);
    clDownload(i).then(s=>{ if(!s){ toast(`Couldn't fetch that save from your account.`); return; } try{ localStorage.setItem(i==='auto'?AUTO_KEY:SLOT_KEY(i),s); const m=slotMeta(); const c={...CL.idx[clKey(i)]}; delete c.parts; if(i==='auto') m.auto=c; else m[i]=c; setSlotMeta(m); }catch(e){ toast(`This browser's storage is full.`); return; } if(!_loadSlotCl(i)) toast(`That save couldn't be loaded.`); }); return true; }
  return _loadSlotCl(i); };

// the menu: cloud slots count as saves, and each row says where it lives
const _savesMenuCl=savesMenu; savesMenu=function(fromTitle){ _savesMenuCl(fromTitle); const mb=$('#mbox'); if(!mb) return; const rows=[...mb.querySelectorAll('table.sv tr')];
  const ids=['auto',1,2,3,4,5,'q']; rows.forEach((tr,n)=>{ const i=ids[n]; const c=CL.idx[clKey(i)]; const td=tr.children[0], act=tr.children[1]; if(!td||!act) return;
    const localHas=i==='auto'?!!lsGet(AUTO_KEY):!!lsGet(SLOT_KEY(i));
    if(c&&!localHas){ td.innerHTML=slotLine(c)+(i==='auto'?`<small class="sv-tag">Autosave · saved automatically when you leave</small>`:''); if(!act.querySelector('[data-load]')){ const b=document.createElement('button'); b.className='btn'; b.dataset.load=i; b.textContent=`Load`; b.onclick=()=>{ if(!loadSlot(i)) toast(`That save couldn't be loaded.`); }; act.appendChild(b); } }
    if(c){ const s=document.createElement('small'); s.className='sv-cloud'; s.textContent=cloudNewer(i)?`☁ A newer copy is on your account`:`☁ Also saved to your account`; td.appendChild(s); } });
  const note=mb.querySelector('.sv-note'); if(note) note.textContent=CL.on?`Saves are kept in this browser and copied to your account, so you can carry on from another device. Your game also saves itself every few seconds, when you switch tabs or close the page, when you reach a new age, and after each story.`:`Saves are kept in this browser on this device. Sign in on the published game to also save to your account and carry on from another device.`; };
// the title screen: offer "Load game" when only the account has saves
const _titleCl=title; title=function(){ _titleCl(); const mb=$('#mbox'), ch=mb&&mb.querySelector('.choices'); if(ch&&!ch.querySelector('#loadg')&&CL.on&&Object.keys(CL.idx).length){ const b=document.createElement('button'); b.className='btn'; b.id='loadg'; b.textContent=`Load game`; b.onclick=()=>savesMenu(true); ch.insertBefore(b,ch.querySelector('#how')||null); } };
