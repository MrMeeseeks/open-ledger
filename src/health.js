/* ===================== SAPIENS: AGE, DIET, DISEASE, GROUP SIZE =====================
   Ideas from Yuval Noah Harari's "Sapiens", shown as mechanics, not lectures:
   farming feeds more people but narrows the diet; crowds and animals breed disease; survivors become
   immune and the village recovers; past a certain size, gossip can't hold a group together and
   shared stories have to. One game minute is about a year and a half of a villager's life. */
const YEARS_PER_SEC=1/40;
const yearsOf=u=>Math.floor(16+(G.t-(u.born??G.t))*YEARS_PER_SEC);
const DISEASES={
  cough:{n:`Coughing fever`, from:`crowded houses`, spread:.09, die:.10, dur:30},
  pox:{n:`Cattle pox`, from:`the farm animals`, spread:.11, die:.14, dur:34},
  fowl:{n:`Bird fever`, from:`the chickens`, spread:.10, die:.10, dur:28},
  river:{n:`River fever`, from:`dirty water by the river`, spread:.06, die:.12, dur:36},
  plague:{n:`The Great Plague`, from:`rats on the trade routes`, spread:.14, die:.30, dur:40},
};
const HLINES={ sick:[`My whole family is coughing.`,`I can't stop shivering.`,`Keep the children away from me.`], survived:[`I survived it. Nothing scares me now.`,`Still here. Weak, but here.`],
  grief:[`We lost so many this season.`,`Too many empty beds.`], old:[`I've seen bread go from {then} to {now}. Look after each other.`,`Long life. Good village. Bury me by the river.`] };

// ---------- ageing (and making sure everyone has a birth time) ----------
function healthInit(){ if(G.healthInit) return; G.healthInit=1; G.deaths=G.deaths||{}; G.births=G.births||0; G.outbreaks=G.outbreaks||[]; G.dietT=G.dietT||{};
  for(const v of G.ents) if(v.kind==='unit'&&v.owner==='p'&&v.born==null) v.born=G.t-Math.random()*300; }
const _addUnitH=addUnit; addUnit=function(type,x,y,owner){ const u=_addUnitH(type,x,y,owner); if(G&&(owner||'p')==='p'&&['villager','guard','archer','shaman'].includes(type)){ u.born=G.t; u.lifespan=48+Math.random()*30; if(G.healthInit&&G.t>3) G.births=(G.births||0)+1; } return u; };

// ---------- diet: where food comes from ----------
const _updH2=updateUnit; updateUnit=function(u,dt){
  if(u.owner==='p'&&u.carry&&u.carry.k==='food'&&!u.carry.src){ const t=u.target?byId(u.target):null; u.carry.src= !t?'farm': t.fish?'fish': t.meat?'meat': t.kind==='bld'?(t.type==='plantation'?'farm':'farm'):'wild'; }
  if(u.state==='rest'&&u.owner==='p'){ u.hp=Math.min(u.maxhp,u.hp+.08*dt); if(!u.sick){ u.state='idle'; u.idleT=0; } return; }
  _updH2(u,dt); };
const _delivH=deliver; deliver=function(c){ if(c&&c.k==='food'&&G.dietT) G.dietT[c.src||'farm']=G.t; _delivH(c); };
function dietVariety(){ const d=G.dietT||{}; let n=0; for(const k in d) if(G.t-d[k]<180) n++; if(G.ents.some(p=>p.type==='pen'&&(p.animals||[]).length)) n++; return n; }
function susceptibility(u){ const v=dietVariety(); let s=v>=3?.7:v===2?1:1.5; if(yearsOf(u)>55) s*=1.4; if(u.hero) s*=.8; return s; }

// ---------- disease ----------
function crowding(){ return popCap()?popUsed()/popCap():1; }
function pickDisease(){ const animals=G.ents.filter(p=>p.type==='pen').reduce((s,p)=>s+(p.animals||[]).length,0), chickens=G.ents.filter(p=>p.type==='pen').reduce((s,p)=>s+(p.animals||[]).filter(a=>a==='chicken').length,0);
  const riverside=myVillagers().filter(v=>nearWater(Math.floor(v.x/T),Math.floor(v.y/T),3)).length; const trade=G.ents.some(b=>b.type==='market'||b.type==='tradepost');
  const w=[['cough',crowding()>.85?1.2:.3],['pox',animals*.15],['fowl',chickens*.25],['river',riverside*.12+(G.ents.some(b=>b.type==='plantation')?.3:0)],['plague',trade&&myVillagers().length>25?.35:0]];
  let r=Math.random()*w.reduce((s,x)=>s+x[1],0); for(const [k,p] of w){ r-=p; if(r<=0) return k; } return 'cough'; }
function outbreakRisk(){ const vs=myVillagers().length; if(vs<6) return 0; const animals=G.ents.filter(p=>p.type==='pen').reduce((s,p)=>s+(p.animals||[]).length,0);
  return .015 + (crowding()>.9?.03:0) + Math.min(.03,animals*.004) + (vs>20?.02:0) + (G.warm||0)*.01 + (dietVariety()<=1?.015:0); }
function startOutbreak(k){ const D=DISEASES[k]; const vs=myVillagers().filter(v=>!(v.immune||{})[k]); if(!vs.length) return; const p0=pick(vs);
  infect(p0,k); G.outbreaks.push({k,t:Math.round(G.t),cases:1,deaths:0}); G.curOutbreak=G.outbreaks.length-1;
  banner(`Outbreak: ${D.n}, caught from ${D.from}.`); say(p0,pick(HLINES.sick),4000);
  lessonOnce('disease',`<b>Where disease comes from.</b> In <i>Sapiens</i>, Harari points out that most infectious diseases came after farming: from animals people lived beside (measles from cattle, flu from birds) and from crowded, dirty villages. Foragers on the move caught far fewer. Shamans, herbs, a varied diet and space help. Survivors become immune.`); }
function infect(u,k){ const D=DISEASES[k]; u.sick={k,t:0,dur:D.dur*(.8+Math.random()*.4)}; if(G.curOutbreak!=null&&G.outbreaks[G.curOutbreak]&&u!==null) G.outbreaks[G.curOutbreak].cases++; }
function diseaseTick(){ const vs=myVillagers(); const sick=vs.filter(v=>v.sick); if(!sick.length){ G.curOutbreak=null; return; }
  const shamans=G.ents.filter(s=>s.type==='shaman');
  for(const s of sick){ const D=DISEASES[s.sick.k]; s.sick.t+=1; s.hp-=.12*D.die*10;
    if(shamans.some(sh=>sh.healing===s.id)) s.sick.cared=true;
    if(!G.sel.includes(s.id)&&s.state!=='rest'&&s.state!=='sleep'&&s.job!=='attack'){ s.prevJob=s.prevJob||{target:s.target}; s.state='rest'; s.path=[]; s.target=null; s.job=null; }
    // spread to neighbours (more when sleeping under the same roofs)
    for(const v of vs){ if(v===s||v.sick||(v.immune||{})[s.sick.k]) continue; const d=Math.hypot(v.x-s.x,v.y-s.y); if(d>T*1.8) continue;
      let p=D.spread*susceptibility(v)*(v.state==='sleep'&&s.state==='sleep'?1.6:1)*(shamans.some(sh=>Math.hypot(sh.x-v.x,sh.y-v.y)<T*4)?.6:1); if(Math.random()<p) infect(v,s.sick.k); }
    // the illness ends: recover (and become immune) or die
    if(s.sick.t>=s.sick.dur || s.hp<=0){ const pDie=D.die*susceptibility(s)*(s.sick.cared?.4:1)*(G.res.herbs>0?.8:1);
      if(s.hp<=0||Math.random()<pDie){ s.sickDeath=s.sick.k; s.hp=0; const o=G.outbreaks[G.curOutbreak]; if(o) o.deaths++; killUnit(s); continue; }
      (s.immune=s.immune||{})[s.sick.k]=1; s.sick=null; if(Math.random()<.4) say(s,pick(HLINES.survived),3500); if(s.prevJob&&s.prevJob.target){ const t=byId(s.prevJob.target); s.prevJob=null; s.state='idle'; if(t&&t.kind!=='unit') _command([s],t,t.tx,t.ty); } } }
  const o=G.outbreaks[G.curOutbreak]; if(o && !vs.some(v=>v.sick)){ if(o.deaths>=3){ const u=speakerFor(); if(u) say(u,pick(HLINES.grief),4500); toast(`The ${DISEASES[o.k].n} is over: ${o.cases} fell ill, ${o.deaths} died. Survivors are now immune.`); } else toast(`The ${DISEASES[o.k].n} has passed. Survivors are now immune.`);
    if(G.outbreaks.filter(x=>x.k===o.k).length>=2) lessonOnce('immune',`<b>Surviving, again and again.</b> Each wave leaves survivors who can't catch that disease again, so the next wave is weaker. The Black Death killed about a third to half of Europe in the 1340s; within two centuries the population had grown back. Births and immunity are how humans keep coming back.`); G.curOutbreak=null; } }

// ---------- group size: gossip has limits, stories don't ----------
function cohesionTick(){ const n=myVillagers().length; const stories=G.ents.some(b=>(b.type==='temple'||b.type==='ind_story'||b.type==='commons')&&b.built>=1&&b.owner==='p');
  if(n>30 && !stories){ G.trust=Math.max(0,G.trust-1.5); G.happy=Math.max(0,G.happy-1);
    lessonOnce('dunbar',`<b>Too big for gossip.</b> <i>Sapiens</i> argues that people can know and trust only about 150 others through gossip. Bigger groups hold together through shared stories: gods, nations, laws and money. Your village has outgrown gossip (in this game, about 30 people). A Temple, a Commons Hall or storytellers will help.`);
    if(Math.random()<.3){ const u=speakerFor(); if(u) say(u,pick([`I don't even know half these people anymore.`,`Who are all these strangers?`,`Folks from the east end don't talk to us.`]),4000); } } }
function farmTrapCheck(){ const d=G.dietT||{}; if(dietVariety()<=1 && d.farm && G.t-d.farm<60 && myVillagers().length>=10)
  lessonOnce('farmtrap',`<b>The farming trap.</b> In <i>Sapiens</i>, Harari argues that farming let far more people live, but often worse: longer days of work, a narrow diet of one or two crops, and more disease than foragers had. Mix in berries, fish, meat and animals for a healthier village.`); }

// ---------- old age ----------
function ageTick(){ for(const v of myVillagers()){ if(v.lifespan==null) v.lifespan=48+Math.random()*30; if(yearsOf(v)>=16+v.lifespan){ v.oldAge=1;
      if(Math.random()<.6) say(v,pick(HLINES.old).replace('{then}',(v.bornBread||2).toFixed(2)).replace('{now}',(2*G.P/100).toFixed(2)),4000);
      toast(`${v.name||'A villager'} died of old age at ${yearsOf(v)}.`); v.hp=0; killUnit(v); } } }

// ---------- ticks ----------
const _econH=econTick; econTick=function(){ _econH(); if(!G) return; healthInit(); const t=G.t|0;
  diseaseTick();
  if(t%60===0){ if(!myVillagers().some(v=>v.sick) && Math.random()<outbreakRisk()*4) startOutbreak(pickDisease()); cohesionTick(); farmTrapCheck(); }
  if(t%5===0) ageTick(); };

// ---------- death causes (for the village record) ----------
const _killH2=killUnit; killUnit=function(e){ if(e.kind==='unit'&&e.owner==='p'&&['villager','guard','archer','shaman'].includes(e.type)&&e.hp<=0){
    let c= e.swept?'flood': e.sickDeath?'disease': e.oldAge?'old age': e.poison>0?'snake/spider bite':'other';
    if(c==='other'){ const near=G.ents.filter(x=>x.kind==='unit'&&(x.owner==='enemy'||x.hostile)&&Math.hypot(x.x-e.x,x.y-e.y)<T*2.5).sort((a,b)=>Math.hypot(a.x-e.x,a.y-e.y)-Math.hypot(b.x-e.x,b.y-e.y))[0]; if(near) c= near.type==='raider'?'raiders':'predators'; }
    G.deaths=G.deaths||{}; G.deaths[c]=(G.deaths[c]||0)+1; }
  _killH2(e); };

// ---------- look & card ----------
const _drawH2=drawUnit; drawUnit=function(u){ const elder=u.type==='villager'&&u.born!=null&&yearsOf(u)>55; const keep=u.hair; if(elder) u.hair='#d8d8d8'; _drawH2(u); if(elder) u.hair=keep;
  if(u.sick&&!u.swept){ const X=Math.round(u.x), Y=Math.round(u.y); cx.fillStyle='rgba(140,200,90,.75)'; cx.fillRect(X-2,Y-9,5,4); if(Math.floor(performance.now()/500+u.id)%3===0){ cx.fillStyle='rgba(220,230,220,.7)'; cx.fillRect(X+(u.face<0?-5:4),Y-8,2,2); cx.fillRect(X+(u.face<0?-7:6),Y-10,1,1); } } };
const _rpH2=refreshPanel; refreshPanel=function(force){ _rpH2(force); const u=G.sel.length===1?byId(G.sel[0]):null; if(!u||u.owner!=='p'||u.born==null||u.kind!=='unit') return; const pi=$('#panel .pi'); if(!pi||pi.querySelector('.hl')) return;
  const b=pi.querySelector('b'); if(!b) return; const im=Object.keys(u.immune||{}).map(k=>DISEASES[k].n); const el=document.createElement('span'); el.className='hl'; el.style.cssText='font-weight:400;color:var(--dim);font-size:13px';
  el.textContent=` · ${yearsOf(u)} yrs${u.sick?` · sick: ${DISEASES[u.sick.k].n}`:''}${im.length?` · immune: ${im.join(', ')}`:''}`; const name=b.firstChild; name&&name.after?name.after(el):b.appendChild(el); };
