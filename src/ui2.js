/* ===================== BALANCE FIXES + VILLAGER SHEET POP-UP ===================== */
// raids scale with the village, and raiders leave after a while instead of piling up forever
spawnRaid=function(){ G.raided=(G.raided||0)+1; const vs=myVillagers().length; const n=clamp(1+Math.floor(vs/8)+Math.floor(G.t/2400),1,5);
  if(!G.warned) G.warned=rnd(RAID_SIDES); const sides=[G.warned]; if(G.warned2&&n>1) sides.push(G.warned2); G.lastSides=sides;
  for(let i=0;i<n;i++){ const [x,y]=edgeSpawn(sides[i%sides.length]); const r=addUnit('raider',x+(i>>1)*6,y,'enemy'); r.raidT=0; } G.warned2=null;
  if(sides.length>1){ banner(`Raiders attack from two sides! Your guards ride out to meet them.`); G.warned=null; return; }
  banner(n===1?`A raider is coming! Guards and villagers will fight back.`:`${n} raiders attack! Guards and villagers fight back. Select soldiers and click a raider to focus.`); G.warned=null; };
const _updEnemyF=updateEnemy; updateEnemy=function(u,dt){ if(u.type==='raider'&&u.owner==='enemy'){ u.raidT=(u.raidT||0)+dt; if(u.raidT>100&&!u.leaving){ u.leaving=true; u.path=[]; } if(u.leaving){ if(!u.path.length) goTo(u,{fn:(x,y)=>x<=1||y>=MH-1||y<=5}); if(moveAlong(u,dt)) killUnit(u); return; } } _updEnemyF(u,dt); };
// small villages have more children (and couples form sooner), so a village can recover
const _econF=econTick; econTick=function(){ _econF(); if(!G) return; const vs=myVillagers(); if(vs.length<10 && (G.t|0)%20===0){
    const single=vs.filter(v=>!v.partner||!byId(v.partner)); if(single.length>=2 && Math.random()<.5){ const a=single[0], b=single[1]; a.partner=b.id; b.partner=a.id; if(typeof logEvt==='function') logEvt(`${a.name} and ${b.name} started a family.`); }
    for(const a of vs){ const b=a.partner?byId(a.partner):null; if(!b||a.id>b.id) continue; if(G.res.food>40 && popUsed()<popCap() && ((a.kids||[]).length+(b.kids||[]).length)<4 && Math.random()<.3 && birthAllowed()){ G.birthLog=G.birthLog||[]; G.birthLog.push(G.t); (a.kids=a.kids||[]).push({name:pick(KIDNAMES), born:G.t-120, bread:G.age>=2?2*G.P/100:2}); if(typeof logEvt==='function') logEvt(`${a.name} and ${b.name} had a baby.`); } } } };

// ---------- villager sheet ----------
const sheet=document.createElement('div'); sheet.id='vsheet'; sheet.className='px'; sheet.hidden=true; cv.parentElement.appendChild(sheet);
let sheetFor=null;
function openSheet(u){ sheetFor=u.id; speech.delete(u.id); if(!think(u)) say(u,lineFor(u,'content')); renderSheet(); sheet.hidden=false; }
function renderSheet(){ const u=sheetFor?byId(sheetFor):null; if(!u||!G.sel.includes(u.id)){ sheet.hidden=true; sheetFor=null; return; }
  const sp=speech.get(u.id), p=u.partner?byId(u.partner):null, kids=[...(u.kids||[]),...((p&&p.kids)||[])], k=passionOf(u), P=PASSIONS[k], home=u.home&&byId(u.home);
  const rows=[
    ['Age', `${yearsOf(u)} years${u.sick?` · sick with ${DISEASES[u.sick.k].n}`:''}`],
    ['Feeling', G.happy>65?'Content':G.happy>40?'Getting by':'Worried'],
    ['Family', p?`${p.name}${kids.length?` + ${kids.map(x=>x.name).join(', ')}`:''}`:'Single'],
    ['Loves', `${P.l}${(G.industries||{})[k]?' (now an industry)':` · ${Math.min(100,Math.round(((G.passionXP||{})[k]||0)/60*100))}% to an industry`}`],
    ...(hasMoney()?[['Money', `${Math.round(u.sav||0)} coins saved${(u.sav||0)<breadP()*3?' (poor)':''} · ${home?'owns a home':'no home of their own'}`]]:[]),
    ['Remembers', G.age>=2&&G.path!=='venus'?`bread at ${(u.bornBread||2).toFixed(2)} when they arrived (now ${(2*G.P/100).toFixed(2)})`:'the barter days'],
    ['Health', `${Math.round(u.hp)}/${u.maxhp}${Object.keys(u.immune||{}).length?` · immune to ${Object.keys(u.immune).map(x=>DISEASES[x].n).join(', ')}`:''}`],
    ...(u.hero?[['Hero', `${u.name} ${u.legend?'the Legend':HERO[u.hero].t} · ${u.kills||0} wins`]]:u.kills?[['Fights', `${u.kills} won (3 makes a hero)`]]:[]),
  ];
  sheet.innerHTML=`<div class="vs-h"><b>${u.name}</b><span>${TRAITS[u.trait].l}</span><button class="vs-x" aria-label="Close">×</button></div>
    <p class="vs-say">“${sp?sp.text:'…'}”</p>
    <dl>${rows.map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>
    <button class="btn" id="vsAgain">Listen again</button>`;
  sheet.querySelector('.vs-x').onclick=()=>{ sheet.hidden=true; sheetFor=null; };
  sheet.querySelector('#vsAgain').onclick=()=>openSheet(u); }
setInterval(()=>{ if(!sheet.hidden) renderSheet(); },1000);
document.addEventListener('keydown',e=>{ if(e.key==='Escape'){ sheet.hidden=true; sheetFor=null; } });
// the bottom card stays short: name, personality, mood, and the Listen button that opens the sheet
const _rpF=refreshPanel; refreshPanel=function(force){ _rpF(force); const u=G.sel.length===1?byId(G.sel[0]):null;
  if(!u||u.type!=='villager'||u.owner!=='p'){ if(sheetFor&&!G.sel.includes(sheetFor)){ sheet.hidden=true; sheetFor=null; } return; }
  const pi=$('#panel .pi'); if(!pi) return; pi.classList.add('slim');
  pi.classList.add('mini'); let vb=pi.querySelector('.vbtn'); if(!vb||vb.dataset.id!=String(u.id)){ if(vb) vb.remove(); vb=document.createElement('button'); vb.className='btn vbtn'; vb.dataset.id=u.id; pi.prepend(vb); }
  vb.innerHTML=`<span>Listen</span><b>${u.name}</b><small>${TRAITS[u.trait].l}${u.sick?' · sick':''}${u.hero?' · hero':''}</small>`; vb.title=`Hear what ${u.name} is thinking, and see their life`; vb.onclick=()=>openSheet(u); };
// Escape closes any menu pop-up (Help, Learn, Log, and other "Back to the game" windows); decisions stay open
document.addEventListener('keydown',e=>{ if(e.key!=='Escape') return; const m=$('#modal'); if(!m||m.hidden) return; const back=m.querySelector('#ok'); if(back){ e.preventDefault(); back.click(); } });
