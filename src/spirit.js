/* ===================== SPIRIT: AWAKENED SHAMANS, THE CIRCLE, BEES, FUNERALS =====================
   A curious layer between history and the game. Villagers who spend time with forest plants may walk
   away and "awaken": free shamans who make their own choices, build tipis, forage, heal anyone, hold
   fire ceremonies, sometimes foresee the weather, and may found a religion. The player can't command
   them. Meanwhile flowers bloom, bees make honey, and the dead are buried, burned or returned to the forest. */
const AWAKE_LINES={ roam:[`The trees are louder today.`,`Everything is connected. Even the coins.`,`I don't belong to the village anymore. I belong to the forest.`],
  heal:[`Be still. The forest remembers you.`,`Breathe. Let the fever go.`], forage:[`The frogs agreed to share.`,`Mushrooms only grow where they are welcome.`],
  venom:[`A little venom, a little courage.`], cere:[`Come sit by the fire.`,`Tonight we sing for the river.`], recruit:[`You can stay with us, if you like.`] };
const FAITHS=[`The Way of the Green Smoke`,`Children of the Frog`,`The Mycelium Circle`,`The River Song`,`Keepers of the Old Fire`];
const PROPHECY={flood:[`I dreamed of water inside the houses.`,`The river is thirsty. It will come for us.`], storm:[`The sky is angry. Fire will fall from it.`], drought:[`The rain spirits have gone quiet.`], heat:[`The sun is coming closer.`]};
const isAwake=u=>u&&u.kind==='unit'&&u.owner==='free';
const freeShamans=()=>G.ents.filter(isAwake);

// ---------- new resources: frogs; and the tipi & stone circle buildings ----------
BLD.tipi={name:`Tipi`, age:1, w:1, h:1, hp:120, time:1, cost:{}, icon:'house', desc:`Home of a free shaman. Not yours.`};
BLD.stonecircle={name:`Stone Circle`, age:1, w:3, h:3, hp:900, time:1, cost:{}, icon:'temple', desc:`Sacred ground of the Circle. Built by the shamans, not by you.`};
function spiritInit(){ if(G.spiritInit) return; G.spiritInit=1;
  // frogs: by the water's edge and in the dark woods
  for(let i=0;i<6;i++){ let s=null; for(let k=0;k<40&&!s;k++){ const c=freeSpot(20,8,56,MH-2,1); if(c&&nearWater(c[0],c[1],1)&&!nearWater(c[0],c[1],0)) s=c; } if(!s&&G.dark) s=freeSpot(G.dark.x0,G.dark.y0,G.dark.x1,G.dark.y1,20); if(s){ const r=addRes('herbs',s[0],s[1],20); r.plant='frog'; r.max=20; } }
  // flowers in the meadows (decoration + bees)
  G.flowers=[]; for(let i=0;i<160;i++){ const x=1+Math.floor(Math.random()*(MW-2)), y=6+Math.floor(Math.random()*(MH-7)); const t=G.tiles[y*MW+x]; if(t===0||t===4) G.flowers.push([x,y,['#f4c542','#d9668f','#f1ead2','#b070d0','#e0524d'][i%5],Math.random()*16|0,Math.random()*12|0]); }
  G.graves=G.graves||[]; rebuildOcc(); }

// ---------- awakening ----------
function awaken(u,why){ if(!u||u.owner!=='p') return; u.owner='free'; u.type='shaman'; u.maxhp=60; u.hp=Math.max(u.hp,40); u.job=null; u.target=null; u.path=[]; u.state='roam'; u.free={stash:0,tipi:null,t:0}; G.sel=G.sel.filter(id=>id!==u.id);
  G.awakened=(G.awakened||0)+1; if(typeof logEvt==='function') logEvt(`${u.name} walked into the forest and did not come back the same. ${why}`);
  toastSpirit(`${u.name} has awakened. They no longer follow your orders.`); say(u,pick([`I see it now. I can't go back.`,`Don't call me to work anymore. I have other work.`]),5000);
  const p=u.partner&&byId(u.partner); if(p&&p.owner==='p') setTimeout(()=>say(p,`${u.name} talks to the trees now. I don't know what to tell the children.`,5000),2500);
  lessonOnce('awaken',`<b>Shamans.</b> In many cultures, a few people stepped outside ordinary life to become healers, seers and keepers of ritual, often after visions with plants or fasting. They answered to the spirits, not to chiefs. Some of the oldest religions may have grown from circles like these.`); }
function toastSpirit(t){ (typeof _toastG==='function'?_toastG:toast)(t); }
function wandererArrives(){ const edge=G.dark?[G.dark.x0,G.dark.y0]:[3,20]; const s=freeSpot(edge[0]-2,edge[1]-2,edge[0]+4,edge[1]+4,30)||freeSpot(2,8,20,40,30); if(!s) return;
  const u=addUnit('shaman',(s[0]+.5)*T,(s[1]+.5)*T,'free'); persona(u); u.free={stash:5,tipi:null,t:0}; u.state='roam'; u.maxhp=60; u.hp=60; u.wanderer=true;
  if(typeof logEvt==='function') logEvt(`A wanderer named ${u.name} came out of the woods.`); say(u,pick([`I go where the mushrooms lead.`,`Your village is loud. The forest is louder.`]),4500); }

// ---------- what a free shaman decides to do ----------
function freeAI(u,dt){ const F=u.free||(u.free={stash:0,tipi:null,t:0}); F.t+=dt; u.anim+=dt; u.cool=Math.max(0,(u.cool||0)-dt);
  if(u.poison>0){ u.poison-=dt*2; u.hp-=.6*dt; } u.hp=Math.min(u.maxhp,u.hp+.4*dt); if(u.hp<=0){ killUnit(u); return; }
  if(u.path.length){ moveAlong(u,dt); if(u.path.length) return; }
  const night=isNight();
  // 1) someone hurt or sick nearby: go and heal them (any villager, they don't care whose)
  const patient=G.ents.filter(p=>p.kind==='unit'&&(p.owner==='p'||p.owner==='free')&&p!==u&&(p.sick||p.poison>0||p.hp<p.maxhp*.6)&&Math.hypot(p.x-u.x,p.y-u.y)<T*12).sort((a,b)=>Math.hypot(a.x-u.x,a.y-u.y)-Math.hypot(b.x-u.x,b.y-u.y))[0];
  if(patient){ if(Math.hypot(patient.x-u.x,patient.y-u.y)>T*1.5){ const [tx,ty]=tileOf(patient); goTo(u,{fn:(x,y)=>Math.abs(x-tx)<=1&&Math.abs(y-ty)<=1}); return; }
    u.healing=patient.id; patient.hp=Math.min(patient.maxhp,patient.hp+5*dt); patient.poison=0; if(patient.sick&&Math.random()<dt*.3){ (patient.immune=patient.immune||{})[patient.sick.k]=1; patient.sick=null; G.spiritHealed=(G.spiritHealed||0)+1; }
    if(Math.random()<dt*.15) say(u,pick(AWAKE_LINES.heal),3000); return; }
  u.healing=null;
  // 2) night: ceremony at the tipi (or the stone circle)
  if(night){ const site=(G.ents.find(b=>b.type==='stonecircle'))||(F.tipi&&byId(F.tipi)); if(site){ const cx0=(site.tx+site.w/2)*T, cy0=(site.ty+site.h+.5)*T; if(Math.hypot(cx0-u.x,cy0-u.y)>T*1.6){ goTo(u,nearRect(site)); return; }
      F.cere=(F.cere||0)+dt; if(F.cere>8){ F.cere=0; ceremonyPulse(u,site); } return; } }
  // 3) a home: build a tipi once there's something in the stash
  if(!F.tipi&&F.stash>=8){ const s=freeSpot(Math.floor(u.x/T)-4,Math.floor(u.y/T)-4,Math.floor(u.x/T)+4,Math.floor(u.y/T)+4,30); if(s&&!nearWater(s[0],s[1],2)){ const b=addBld('tipi',s[0],s[1],'free',1); F.tipi=b.id; F.stash-=8; say(u,`A home of skins and sticks. Enough.`,3500); if(typeof logEvt==='function') logEvt(`${u.name} put up a tipi at the forest edge.`); } }
  // 4) forage: mushrooms, vines, frogs, sometimes snake venom in the dark woods
  if((F.forageT=(F.forageT||0)-dt)<=0){ F.forageT=6+Math.random()*6;
    if(Math.random()<.2 && G.ents.some(e=>e.type==='snake')){ const sn=G.ents.find(e=>e.type==='snake'); const [tx,ty]=tileOf(sn); goTo(u,{fn:(x,y)=>Math.abs(x-tx)<=1&&Math.abs(y-ty)<=1}); F.venom=sn.id; return; }
    const r=G.ents.filter(e=>e.kind==='res'&&e.plant&&e.amt>3).sort((a,b)=>Math.hypot(a.tx*T-u.x,a.ty*T-u.y)-Math.hypot(b.tx*T-u.x,b.ty*T-u.y))[0];
    if(r){ goTo(u,nearRect(r)); F.pick=r.id; return; } }
  if(F.pick){ const r=byId(F.pick); F.pick=null; if(r&&Math.hypot(r.tx*T+8-u.x,r.ty*T+8-u.y)<T*2){ r.amt-=3; F.stash+=3; if(Math.random()<.4) say(u,pick(AWAKE_LINES.forage),3000); if(r.amt<=0){ G.ents=G.ents.filter(e=>e!==r); rebuildOcc(); } } }
  if(F.venom){ const sn=byId(F.venom); F.venom=null; if(sn&&Math.hypot(sn.x-u.x,sn.y-u.y)<T*2){ F.stash+=6; if(Math.random()<.35){ u.poison=4; say(u,`Ah. It bit me. That's part of it.`,3000); } else say(u,pick(AWAKE_LINES.venom),3000);
      lessonOnce('venom',`<b>Venom and medicine.</b> Snake venoms are deadly, yet medicines have been made from them: captopril, a common blood-pressure drug, was developed from the venom of a Brazilian pit viper.`); } }
  // 5) otherwise wander, now and then saying something strange (or prophetic)
  if(Math.random()<dt*.02) say(u,G.nextEv&&PROPHECY[G.nextEv]?pick(PROPHECY[G.nextEv]):pick(AWAKE_LINES.roam),4500);
  if(!u.path.length&&Math.random()<dt*.3){ const [tx,ty]=tileOf(u); const s=freeSpot(tx-4,ty-4,tx+4,ty+4,10); if(s) goTo(u,{fn:(x,y)=>x===s[0]&&y===s[1]}); } }
function ceremonyPulse(u,site){ const near=myVillagers().filter(v=>Math.hypot(v.x-u.x,v.y-u.y)<T*9);
  if(Math.random()<.4) say(u,pick(AWAKE_LINES.cere),3500); G.happy=Math.min(100,G.happy+.6);
  for(const v of near){ if(G.faith&&!v.faith&&Math.random()<.15){ v.faith=G.faith.name; G.faith.followers=(G.faith.followers||0)+1; if(Math.random()<.5) say(v,pick([`I felt something tonight.`,`I want to come back tomorrow.`]),3500); }
    if(Math.random()<.01 && freeShamans().length<6) awaken(v,'(after a night at the fire)'); } }

// ---------- the Circle: a religion forms ----------
function circleCheck(){ const fs=freeShamans(); const tipis=G.ents.filter(b=>b.type==='tipi').length;
  if(!G.faith && fs.length>=3 && tipis>=2){ const name=pick(FAITHS); G.faith={name, founded:G.t, followers:0};
    const c=fs[0]; let ok=false; for(let r=3;r<=14&&!ok;r++) for(let k=0;k<24&&!ok;k++){ const ang=k/24*Math.PI*2; const x=Math.round(c.x/T+Math.cos(ang)*r)-1, y=Math.round(c.y/T+Math.sin(ang)*r)-1; if(canPlace('stonecircle',x,y)&&!nearWater(x+1,y+1,3)){ addBld('stonecircle',x,y,'free',1); ok=true; } }
    flashText(name); toastSpirit(`The shamans have founded a faith: ${name}.`); if(typeof logEvt==='function') logEvt(`The shamans founded ${name}.`);
    lessonOnce('circle',`<b>Temples before towns?</b> At Göbekli Tepe in Turkey, people carved huge stone pillars in rings around 9500 BC, before anyone there farmed. Some archaeologists think shared rituals came first and helped bring people together to settle. Religions often begin as small circles around a teacher or seer.`); }
  // the ruler must decide what to do about it
  if(G.faith && !G.faith.status && G.age>=2) G.faith.ask=true; }
BLD.tc.actions=(BLD.tc.actions||[]).concat(['faithYes','faithNo']);
Object.assign(ACTIONS,{
  faithYes:{label:()=>`Recognise ${G.faith?G.faith.name:'the faith'}`, sub:`Official faith: trust up, followers tithe to the treasury.`, need:()=>!!(G.faith&&G.faith.ask&&!G.faith.status),
    run(){ G.faith.status='official'; G.trust=Math.min(100,G.trust+8); toastSpirit(`${G.faith.name} is now the official faith.`);
      lessonOnce('divine',`<b>Faith and power.</b> Rulers have long joined forces with religion: Egyptian pharaohs claimed to be gods, European kings claimed a "divine right" to rule, and temples collected taxes and tithes. A shared faith makes rule feel legitimate, and binds the ruler too.`); refreshPanel(true); }},
  faithNo:{label:()=>`Ban ${G.faith?G.faith.name:'the faith'}`, sub:`Followers turn against you. The shamans keep going anyway.`, need:()=>!!(G.faith&&G.faith.ask&&!G.faith.status),
    run(){ G.faith.status='banned'; G.trust=Math.max(0,G.trust-6); toastSpirit(`${G.faith.name} is banned. Its followers meet in secret.`); refreshPanel(true); }},
});
const _cohesionS=cohesionTick; cohesionTick=function(){ const n=myVillagers().length, f=myVillagers().filter(v=>v.faith).length; if(G.faith && f>=n*.3 && n>30) return; _cohesionS(); };

// ---------- flowers, bees, honey ----------
BLD.apiary={name:`Apiary`, age:99, w:1, h:1, hp:100, time:8, cost:{wood:40}, icon:'grain', desc:`Beehives. Honey from nearby flowers; bees also help farms within 6 tiles grow more.`,
  lesson:`<b>Bees.</b> Rock paintings in Spain over 8,000 years old show people taking honey from wild hives, and Egyptians kept bees in clay hives by 2400 BC. About three-quarters of the world's main food crops depend at least partly on pollinators like bees.`};
{ const i=BUILD_ORDER.indexOf('pen'); BUILD_ORDER.splice(i+1,0,'apiary'); }
const flowersNear=(x,y,r)=>(G.flowers||[]).filter(f=>Math.abs(f[0]-x)<=r&&Math.abs(f[1]-y)<=r).length;
{ const _fyS=farmYield; farmYield=function(f){ const bees=G.ents.some(a=>a.type==='apiary'&&a.built>=1&&Math.abs(a.tx-f.tx)<=6&&Math.abs(a.ty-f.ty)<=6); return _fyS(f)*(bees?1.1:1); }; }
const _plantS=plantSapling; plantSapling=function(x,y){ const s=_plantS(x,y); if(s&&G.flowers&&Math.random()<.6) G.flowers.push([x+(Math.random()<.5?1:-1),y,pick(['#f4c542','#d9668f','#f1ead2','#b070d0']),Math.random()*16|0,Math.random()*12|0]); return s; };

// ---------- funerals ----------
function funeralFor(e){ const [tx,ty]=tileOf(e); const name=e.name||'A villager', year=yearsOf(e);
  let kind = e.faith||e.owner==='free' ? 'forest' : e.sickDeath ? 'pyre' : G.age===1 ? 'mound' : G.age===2 ? (Math.random()<.5?'pyre':'grave') : G.age<=5 ? 'grave' : G.path==='cbdc'?'pyre':'forest';
  if(e.swept){ kind='stone'; }
  // where: graves gather in a cemetery near the Town Center; forest burials go under a new tree
  let spot=null; const tc=G.ents.find(b=>b.type==='tc');
  if(kind==='forest'){ const tr=G.ents.filter(r=>r.kind==='res'&&r.k==='wood'&&!inDark(r.tx,r.ty)); const a=tr.length?pick(tr):null; spot=a?freeSpot(a.tx-1,a.ty-1,a.tx+1,a.ty+1,10):null; if(spot) plantSapling(spot[0],spot[1]); }
  else { if(!G.cemetery&&tc){ G.cemetery=freeSpot(tc.tx-9,tc.ty+5,tc.tx-4,tc.ty+10,40)||[tc.tx-6,tc.ty+6]; } const c=G.cemetery; if(c) for(let k=0;k<60&&!spot;k++){ const x=c[0]+(k%6)-1, y=c[1]+Math.floor(k/6); if(x>0&&y>5&&x<MW&&y<MH&&!G.graves.some(g=>g[0]===x&&g[1]===y)&&!occ[y*MW+x]) spot=[x,y]; } }
  if(!spot) spot=[tx,ty];
  G.graves.push([spot[0],spot[1],kind,name,year,G.age,G.t]); if(G.graves.length>120) G.graves.shift();
  if(kind==='pyre') G.pyres=(G.pyres||[]).concat([{x:spot[0],y:spot[1],t:0}]);
  // mourners: family first, then a couple of neighbours
  const fam=myVillagers().filter(v=>v.id===e.partner||v.partner===e.id); const others=myVillagers().filter(v=>!fam.includes(v)&&v.state==='idle').slice(0,2);
  for(const v of [...fam,...others].slice(0,4)){ if(v.state==='sleep'||v.job==='attack'||v.sick) continue; v.prevJob={target:v.target}; v.state='mourn'; v.mournT=0; v.target=null; v.job=null; goTo(v,{fn:(x,y)=>Math.abs(x-spot[0])<=1&&Math.abs(y-spot[1])<=1&&!(x===spot[0]&&y===spot[1])}); }
  const m=[...fam,...others][0]; if(m) setTimeout(()=>say(m,kind==='pyre'?`The fire takes ${name} home.`:kind==='forest'?`${name} is part of the forest now.`:kind==='stone'?`The river never gave ${name} back. We set a stone.`:`Rest well, ${name}.`,4500),1200);
  const why={mound:'buried under a mound of stones',grave:'buried in the village cemetery',pyre:e.sickDeath?'burned on a pyre, so the sickness would not spread':'burned on a pyre',forest:'buried under a young tree',stone:'remembered with a stone (the body was never found)'}[kind];
  if(typeof logEvt==='function') logEvt(`${name} (${year}) was ${why}.`);
  lessonOnce('funeral',`<b>Honouring the dead.</b> Deliberate burials go back at least 100,000 years, to graves at Qafzeh in Israel. Cultures chose differently: Romans and Hindus often cremated, Christians and Muslims bury, some peoples return the dead to forests or the sky. During plagues, burning the dead was sometimes used to slow the spread.`); }
const _killS=killUnit; killUnit=function(e){ if(e.kind==='unit'&&(e.owner==='p'||e.owner==='free')&&['villager','shaman','guard','archer'].includes(e.type)&&e.hp<=0&&G.graves){ try{ funeralFor(e); }catch(err){} } _killS(e); };

// ---------- unit hooks ----------
const _updS=updateUnit; updateUnit=function(u,dt){
  if(isAwake(u)) return freeAI(u,dt);
  if(u.state==='mourn'&&u.owner==='p'){ if(u.path.length){ moveAlong(u,dt); return; } u.mournT=(u.mournT||0)+dt; if(u.mournT>8){ u.state='idle'; u.idleT=0; const t=u.prevJob&&u.prevJob.target?byId(u.prevJob.target):null; u.prevJob=null; if(t&&t.kind!=='unit') _command([u],t,t.tx,t.ty); } return; }
  _updS(u,dt); };
const _updEnemyS=updateEnemy; updateEnemy=function(u,dt){ if(isAwake(u)) return freeAI(u,dt); return _updEnemyS(u,dt); };
// you can't order the awakened around, and villagers won't attack them
const _cmdS=command; command=function(units,target,tx,ty){ units=units.filter(u=>!isAwake(u)); if(target&&isAwake(target)) target=null; if(!units.length) return; return _cmdS(units,target,tx,ty); };
// predict the next weather event a little ahead of time (so prophecies can come true)
const _weatherS=weatherEvent; weatherEvent=function(){ if(G.nextEv&&G.nextEv!=='calm'&&typeof startWeather==='function'&&!WX){ const ev=G.nextEv; G.nextEv=null; startWeather(ev); return; } G.nextEv=null; _weatherS(); };

// ---------- ticks ----------
const _econS=econTick; econTick=function(){ _econS(); if(!G||!G.natureInit) return; spiritInit(); const t=G.t|0;
  // pre-roll the next event ~40s ahead (only the shamans "know")
  if(G.evT<40&&G.nextEv==null&&G.t>120){ const rc=clamp((riverTrees()+3)/8,0,1), w=G.warm||0, cover=G.cover||1; const opts=[['flood',.22+(1-rc)*.5+w*.25],['drought',.08+w*.3+(1-cover)*.12],['heat',G.age>=4?w*.35:0],['storm',.1+w*.1],['calm',.45]]; let r=Math.random()*opts.reduce((s,o)=>s+o[1],0); G.nextEv='calm'; for(const [k,p] of opts){ r-=p; if(r<=0){ G.nextEv=k; break; } } }
  if(t%30===0){ // awakening: herb gatherers, now and then
    for(const v of myVillagers()){ const tg=v.target&&byId(v.target); if(tg&&tg.plant&&['gather','toRes','return'].includes(v.state)){ v.herbTime=(v.herbTime||0)+30; if(v.herbTime>120&&freeShamans().length<6&&Math.random()<.06) awaken(v,'(after long days gathering forest plants)'); } } }
  if(t%420===0 && G.t>600 && freeShamans().length<5 && Math.random()<.6) wandererArrives();
  if(t%20===0) circleCheck();
  if(t%60===0 && G.faith && G.faith.status==='official'){ const f=myVillagers().filter(v=>v.faith).length; if(f&&AGES[G.age].money){ G.res.money+=Math.round(f*1.5); } G.happy=Math.min(100,G.happy+f*.05); }
  if(t%60===0 && G.faith && G.faith.status==='banned'){ const f=myVillagers().filter(v=>v.faith).length; G.trust=Math.max(0,G.trust-f*.1); }
  // a wild hive is discovered once, then Apiaries can be built
  if(!G.hiveFound && G.t>300 && t%30===0 && Math.random()<.15){ G.hiveFound=1; BLD.apiary.age=1; const u=speakerFor(); if(u) say(u,`I found a wild beehive in an old tree. Honey!`,5000); G.res.food+=40; toastSpirit(`A wild beehive was found. You can build Apiaries now.`); lessonOnce('b_apiary',BLD.apiary.lesson); }
  if(G.hiveFound) BLD.apiary.age=1;
  if(t%10===0) for(const a of G.ents.filter(b=>b.type==='apiary'&&b.built>=1&&b.owner==='p')){ const h=Math.min(6,1+flowersNear(a.tx,a.ty,6)*.15)*(G.drought>G.t?.6:1); G.res.food+=Math.round(h); if(G.dietT) G.dietT.honey=G.t; } };

// ---------- drawing ----------
const _bldSpriteS=bldSprite; bldSprite=function(b){ if(b.type==='tipi'||b.type==='stonecircle'){ const k=b.type; if(bldCache[k]) return bldCache[k]; const W=b.w*T, H=b.h*T+12, c=document.createElement('canvas'); c.width=W; c.height=H; const x=c.getContext('2d');
    if(b.type==='tipi'){ const R=(a,b2,w,h,col)=>{ x.fillStyle=col; x.fillRect(a,b2,w,h); }; const top=H-24, rows=21; R(1,H-3,W-2,2,'rgba(0,0,0,.25)'); R(5,top-4,1,2,'#5a3a22'); R(6,top-2,1,2,'#5a3a22'); R(10,top-4,1,2,'#5a3a22'); R(9,top-2,1,2,'#5a3a22'); R(7,top-5,1,3,'#5a3a22'); for(let j=0;j<rows;j++){ const w=2+Math.round(j*12/(rows-1)), x0=8-(w>>1); R(x0,top+j,w,1,'#e2cfa2'); R(x0+(w>>1),top+j,w-(w>>1),1,'#cdb88a'); if(j===8||j===9) R(x0,top+j,w,1,'#e0524d'); if(j===14) R(x0,top+j,w,1,'#4aa0b0'); if(j===15) R(x0,top+j,w,1,'#f4c542'); R(x0,top+j,1,1,'#8a6a42'); R(x0+w-1,top+j,1,1,'#8a6a42'); } R(7,top+4,2,2,'#f4c542'); R(6,top+11,1,1,'#3a2414'); R(9,top+11,1,1,'#3a2414'); for(let j=0;j<6;j++){ const w=1+Math.round(j*.8); R(8-(w>>1),top+rows-6+j,w,1,'#3a2414'); } R(9,top+rows-6,2,1,'#b89a6a'); }
    else { x.fillStyle='#5a7a4a'; x.fillRect(4,16,W-8,H-20); for(let i=0;i<10;i++){ const a=i/10*Math.PI*2, px=W/2+Math.cos(a)*18, py=H/2+6+Math.sin(a)*12; x.fillStyle='#6e6a64'; x.fillRect(Math.round(px)-2,Math.round(py)-8,4,10); x.fillStyle='#9a958c'; x.fillRect(Math.round(px)-2,Math.round(py)-8,4,2); } x.fillStyle='#3a2414'; x.fillRect(W/2-3,H/2+4,6,4); }
    bldCache[k]=c; return c; } return _bldSpriteS(b); };
const _drawResS=drawRes; drawRes=function(e){ if(e.plant==='frog'){ const X=e.tx*T, Y=e.ty*T, hop=Math.floor(performance.now()/700+e.tx)%4===0?2:0; cx.fillStyle='#3a76a8'; cx.fillRect(X+3,Y+11,10,2); for(const [a,b,c] of [[4,8,'#4ad070'],[10,6,'#4a7fd6']]){ cx.fillStyle=c; cx.fillRect(X+a,Y+b-hop,4,3); cx.fillStyle='#1a1424'; cx.fillRect(X+a+1,Y+b-hop,1,1); cx.fillRect(X+a+3,Y+b-hop,1,1); cx.fillStyle='#f4c542'; cx.fillRect(X+a,Y+b+2-hop,1,1); } return; } _drawResS(e); };
const _drawUnitS=drawUnit; drawUnit=function(u){ if(isAwake(u)){ const X=Math.round(u.x), Y=Math.round(u.y), t=performance.now()/400; cx.fillStyle=`rgba(176,112,208,${.25+Math.sin(t+u.id)*.1})`; cx.fillRect(X-6,Y-14,12,18); } _drawUnitS(u);
  if(u.state==='mourn'&&!u.path.length){ const X=Math.round(u.x), Y=Math.round(u.y); cx.fillStyle='#1a1424'; cx.fillRect(X-2,Y-10,5,1); } };
const _renderS=render; render=function(){ _renderS(); if(!G||!G.spiritInit) return; const cam=G.cam, tk=performance.now()/1000;
  // flowers and bees
  for(const f of G.flowers||[]){ const X=f[0]*T-cam.x+f[3]%14, Y=f[1]*T-cam.y+f[4]%12; if(X<-4||Y<-4||X>VW||Y>VH) continue; cx.fillStyle='#3f9a4f'; cx.fillRect(X,Y+1,1,2); cx.fillStyle=f[2]; cx.fillRect(X-1,Y,3,1); cx.fillRect(X,Y-1,1,3); }
  const hives=G.ents.filter(a=>a.type==='apiary'&&a.built>=1); for(const a of hives){ for(let i=0;i<6;i++){ const X=Math.round(a.tx*T-cam.x+8+Math.sin(tk*2+i*1.7)*18), Y=Math.round(a.ty*T-cam.y+4+Math.cos(tk*2.6+i)*10); cx.fillStyle='#f4c542'; cx.fillRect(X,Y,2,1); cx.fillStyle='#1a1424'; cx.fillRect(X+1,Y,1,1); } }
  if(!hives.length&&G.flowers) for(let i=0;i<8;i++){ const f=G.flowers[(i*17)%G.flowers.length]; if(!f) break; const X=Math.round(f[0]*T-cam.x+6+Math.sin(tk*3+i)*6), Y=Math.round(f[1]*T-cam.y+2+Math.cos(tk*2+i)*4); if(X<0||Y<0||X>VW||Y>VH) continue; cx.fillStyle='#f4c542'; cx.fillRect(X,Y,1,1); }
  // graves
  for(const g of G.graves||[]){ const X=g[0]*T-cam.x, Y=g[1]*T-cam.y; if(X<-T||Y<-T||X>VW||Y>VH) continue; const k=g[2];
    if(k==='mound'){ cx.fillStyle='#7a6a5a'; cx.fillRect(X+3,Y+9,10,4); cx.fillStyle='#9a958c'; cx.fillRect(X+5,Y+7,6,3); }
    else if(k==='grave'){ cx.fillStyle='#5a4a32'; cx.fillRect(X+4,Y+10,8,3); cx.fillStyle=g[5]>=5?'#d8d8d8':'#9a958c'; cx.fillRect(X+6,Y+3,4,8); cx.fillRect(X+5,Y+4,6,1); }
    else if(k==='pyre'){ cx.fillStyle='#3a3a3a'; cx.fillRect(X+3,Y+10,10,3); cx.fillStyle='#6a6a6a'; cx.fillRect(X+5,Y+11,6,1); }
    else if(k==='forest'){ cx.fillStyle='#b070d0'; cx.fillRect(X+2,Y+12,2,2); }
    else if(k==='stone'){ cx.fillStyle='#9a958c'; cx.fillRect(X+6,Y+6,4,6); cx.fillStyle='#4a7fd6'; cx.fillRect(X+7,Y+8,2,1); } }
  // pyres burning
  for(const p of G.pyres||[]){ p.t+=1/60; const X=p.x*T-cam.x+8, Y=p.y*T-cam.y+10; cx.fillStyle='#5a3a22'; cx.fillRect(X-6,Y,12,3); for(let i=0;i<5;i++){ const f=Math.floor(tk*9+i)%3; cx.fillStyle=['#f7931a','#e0524d','#f4c542'][f]; cx.fillRect(X-5+i*2,Y-3-f*3,2,4+f*2); } cx.fillStyle='rgba(90,90,100,.4)'; for(let i=0;i<3;i++) cx.fillRect(X-3+i*3+Math.sin(tk*2+i)*2,Y-14-((tk*12+i*5)%16),4,3); }
  G.pyres=(G.pyres||[]).filter(p=>p.t<8);
  // night fires at tipis and the stone circle
  if(isNight()) for(const b of G.ents){ if(b.type!=='tipi'&&b.type!=='stonecircle') continue; const X=(b.tx+b.w/2)*T-cam.x, Y=(b.ty+b.h)*T-cam.y+3; const f=Math.floor(tk*8)%3; cx.fillStyle=['#f7931a','#e0524d','#f4c542'][f]; cx.fillRect(X-2,Y-3-f,4,3+f); cx.fillStyle='rgba(247,147,26,.15)'; cx.fillRect(X-14,Y-12,28,20); } };
// panels
const _rpS=refreshPanel; refreshPanel=function(force){ _rpS(force); const s=G.sel.map(byId)[0]; if(!s) return; const pi=$('#panel .pi'); if(!pi||pi.querySelector('.spr')) return;
  if(isAwake(s)){ pi.innerHTML=`<b>${s.name} · awakened</b><p class="spr">Makes their own choices: forages, heals anyone, builds tipis, holds fire ceremonies. ${G.faith?`Follows ${G.faith.name}.`:''} You cannot command them.</p>`; }
  if(s.type==='tipi') pi.innerHTML=`<b>Tipi</b><p class="spr">A free shaman's home. Not yours to command.</p>`;
  if(s.type==='stonecircle') pi.innerHTML=`<b>Stone Circle</b><p class="spr">Sacred ground of ${G.faith?G.faith.name:'the shamans'}. ${G.faith?`${myVillagers().filter(v=>v.faith).length} followers. ${G.faith.status==='official'?'Official faith.':G.faith.status==='banned'?'Banned.':'The ruler has not decided.'}`:''}</p>`;
  if(s.kind==='res'&&s.plant==='frog') pi.innerHTML=`<b>River frogs</b><p class="spr">Herbs: ${s.amt}. In the Amazon some groups use a frog's secretion in a ritual called kambo; it is a strong poison and can be dangerous.</p>`; };
