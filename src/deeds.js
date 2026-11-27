/* ===================== DEEDS · every decision does something you can see =====================
   Each answer to a story, a crossroads or a news item now also sets villagers moving: they lay
   roads, put up buildings, gather to cheer or protest, haul goods, welcome traders, arm
   themselves, plant trees, mourn, and so on. Plus: roads (faster walking), and a pause button
   on the "Obol says" box so lessons can be read at leisure. */

/* ---------- roads ---------- */
const ROAD=11; GBUSY.add('crowd'); GBUSY.add('roadwork');
function roadPaint(x,i){ const cob=G.age>=3; const X=(i%MW)*T, Y=Math.floor(i/MW)*T;
    x.fillStyle=cob?'#8a8478':'#a8865a'; x.fillRect(X,Y,T,T); x.fillStyle=cob?'#9a948a':'#b8966a';
    for(let k=0;k<6;k++){ const a=(i*7+k*5)%13, b=(i*11+k*3)%13; x.fillRect(X+a,Y+b,cob?3:2,2); } x.fillStyle=cob?'#6a665e':'#8a6a44'; x.fillRect(X+((i*3)%12),Y+((i*5)%12),2,1); }
const _buildTilesD=buildTiles; buildTiles=function(){ _buildTilesD(); if(!G||!tileCache) return; const x=tileCache.getContext('2d'); for(let i=0;i<G.tiles.length;i++) if(G.tiles[i]===ROAD) roadPaint(x,i); };
const _moveAlongD=moveAlong; moveAlong=function(u,dt){ const tx=Math.floor(u.x/T), ty=Math.floor(u.y/T); const onRoad=G&&tx>=0&&ty>=0&&tx<MW&&ty<MH&&G.tiles[ty*MW+tx]===ROAD; return _moveAlongD(u,onRoad?dt*1.6:dt); };
function roadTarget(){ const tc=tcP(); const far=G.ents.filter(b=>b.kind==='bld'&&b.owner==='p'&&b.built>=1&&b!==tc&&['market','store','farm','mint','bank','temple','canoe','export','barracks'].includes(b.type));
  if(G.bridges&&G.bridges.length){ const br=G.bridges[0]; return {tx:br.x0-1,ty:br.y,w:1,h:1}; }
  if(far.length) return far.sort((a,b)=>Math.hypot(b.tx-tc.tx,b.ty-tc.ty)-Math.hypot(a.tx-tc.tx,a.ty-tc.ty))[0];
  return {tx:Math.min(MW-12,tc.tx+16),ty:tc.ty+1,w:1,h:1}; }
function startRoad(n){ const tc=tcP(); if(!tc) return false; const tg=roadTarget(); const probe={x:(tc.tx+1.5)*T,y:(tc.ty+tc.h+.5)*T,type:'villager',path:[]};
  goTo(probe,{fn:(x,y)=>Math.abs(x-(tg.tx+((tg.w||1)>>1)))<=1&&Math.abs(y-(tg.ty+(tg.h||1)))<=1}); let tiles=probe.path.map(([px,py])=>[Math.floor(px/T),Math.floor(py/T)]).filter(([x,y])=>{ const t=G.tiles[y*MW+x]; return t===0||t===2||t===4||t===5; });
  if(!tiles.length) return false; tiles=tiles.slice(0,n); G.roadJob={tiles,i:0,p:0}; return true; }
function roadTick(){ const J=G.roadJob; if(!J) return; const ws=myVillagers().filter(u=>u.state==='roadwork');
  if(ws.length<2){ const c=freeV()[0]; if(c){ c.state='roadwork'; c.target=null; c.job=null; c.rAt=false; roadGo(c); if(!ws.length) say(c,pick([`Gravel and sweat. Let's lay this road.`,`A road! No more mud to the knees.`]),3500); } }
  J.p+=ws.filter(u=>u.rAt).length; if(J.p>=3){ J.p=0; const [x,y]=J.tiles[J.i]; G.tiles[y*MW+x]=ROAD; J.i++; if(tileCache&&tileEarth===G.earth) roadPaint(tileCache.getContext('2d'),y*MW+x); else tileCache=null; for(const u of ws){ u.rAt=false; roadGo(u); }
    if(J.i>=J.tiles.length){ G.roadJob=null; G.roads=(G.roads||0)+J.tiles.length; for(const u of ws){ u.state='idle'; u.idleT=0; u.path=[]; } toast(`A new road is finished. Villagers walk faster on roads.`);
      lessonOnce('roads',`<b>Roads are shared wealth.</b> Rome built about 80,000 km of paved roads; they moved armies, but also grain, coins and news. A road makes every trip cheaper for everyone, which is why roads are usually paid for with taxes. The catch: you have to trust the tax will really build the road.`); } } }
function roadGo(u){ const J=G.roadJob; if(!J) return; const [x,y]=J.tiles[Math.min(J.i,J.tiles.length-1)]; goTo(u,{fn:(a,b)=>Math.abs(a-x)<=1&&Math.abs(b-y)<=1}); }

/* ---------- the action library ---------- */
const DO_SAY={cheer:[`Hooray!`,`Good decision!`,`About time!`],protest:[`This isn't fair!`,`We won't accept this!`,`Who decided this?`],mourn:[`We'll miss them.`,`Rest well.`],
  ceremony:[`Let the drums speak.`,`Sing with us.`],haul:[`Heavy, but it's for all of us.`,`Where does this go?`],militia:[`We guard our own homes.`,`Spears ready.`],rest:[`I need to lie down.`,`Not today.`],shrug:[`Just talk.`,`I'll believe it when I see it.`,`Gossip.`]};
function crowdAt(n,mood,where){ const tc=tcP(); const site=where||(mood==='ceremony'?(G.ents.find(b=>['hut','temple','stonecircle'].includes(b.type)&&b.built>=1)||tc):tc); if(!site) return 0;
  const vs=freeV().slice(0,n); vs.forEach((u,k)=>{ u.state='crowd'; u.mood=mood; u.crowdT=mood==='haul'?40:25; u.target=null; u.job=null; u.cAt=false;
    if(mood==='haul'){ const b=pick(G.ents.filter(e=>e.kind==='bld'&&e.owner==='p'&&e.built>=1&&e!==site))||site; u.haulTo=b.id; u.haulBack=false; goTo(u,nearRect(b)); }
    else goTo(u,{fn:(x,y)=>Math.abs(x-(site.tx+1))<=2+(k>>2)&&Math.abs(y-(site.ty+site.h))<=1+(k>>2)&&!(x>=site.tx&&x<site.tx+site.w&&y>=site.ty&&y<site.ty+site.h)});
    if(k===0||Math.random()<.4) say(u,pick(DO_SAY[mood]||DO_SAY.cheer),3500); }); return vs.length; }
function crowdUpdate(u,dt){ u.anim+=dt*(u.mood==='cheer'?4:1.5); if(u.path.length){ moveAlong(u,dt); }
  else if(u.mood==='haul'){ const b=byId(u.haulTo), tc=tcP(); if(!u.haulBack&&tc){ u.haulBack=true; goTo(u,nearRect(tc)); } else { u.crowdT=0; } }
  u.crowdT-=dt; if(u.crowdT<=0){ u.state='idle'; u.idleT=0; u.mood=null; u.path=[]; } }
function traders(n){ const tc=tcP(); if(!tc) return 0; for(let i=0;i<n;i++){ const ty=clamp(tc.ty+((i%3)-1)*2,6,MH-3); const u=addUnit('villager',(MW-3)*T,ty*T+8,'neutral'); u.trader=true; u.trT=0; persona(u); goTo(u,nearRect(tc,2)); } return n; }
function startBuild(type){ if(!BLD[type]||(BLD[type].age||1)>G.age) type=G.age>=2&&BLD.market?'house':'house'; const tc=tcP(); if(!tc) return null; let s=null;
  for(let r=3;r<16&&!s;r++) for(let k=0;k<50&&!s;k++){ const x=tc.tx+Math.round((Math.random()-.5)*2*r), y=tc.ty+Math.round((Math.random()-.5)*2*r); if(canPlace(type,x,y)&&!nearAnyBld(x,y,1)) s=[x,y]; }
  if(!s) return null; const b=addBld(type,s[0],s[1],'p',0); const ws=freeV().slice(0,2); if(ws.length) command(ws,b,b.tx,b.ty); ping((b.tx+b.w/2)*T,(b.ty+b.h/2)*T,'#f4c542'); return b; }
function setFire(){ const b=pick(G.ents.filter(e=>e.kind==='bld'&&e.owner==='p'&&e.built>=1&&e.type!=='tc')); if(!b) return false; b.fireT=G.t+15; b.hp=Math.max(1,b.hp-b.maxhp*.2); return true; }
const DO={
 road:(n)=>startRoad(n)?`Villagers are laying a road`:``,
 build:(t)=>{ const b=startBuild(t); return b?`Villagers started building a ${BLD[b.type].name}`:``; },
 cheer:(n)=>crowdAt(n,'cheer')?`People gather at the town centre to celebrate`:``,
 protest:(n)=>crowdAt(n,'protest')?`Angry villagers protest at the town centre`:``,
 mourn:(n)=>crowdAt(n,'mourn')?`The village gathers to mourn`:``,
 ceremony:(n)=>crowdAt(n,'ceremony')?`Villagers gather for a ceremony`:``,
 haul:(n)=>crowdAt(n,'haul')?`Villagers are carrying goods across the village`:``,
 militia:(n)=>crowdAt(n,'militia')?`Villagers take up spears to guard the village`:``,
 rest:(n)=>crowdAt(n,'rest')?`Some villagers stop work and rest`:``,
 shrug:()=>{ const u=pick(freeV()); if(u) say(u,pick(DO_SAY.shrug),3500); return ``; },
 traders:(n)=>traders(n)?`Traders are coming to the village`:``,
 guards:(n)=>{ const tc=tcP(); if(!tc) return ``; for(let i=0;i<n;i++) addUnit('guard',(tc.tx+i)*T+8,(tc.ty+tc.h+1)*T+8,'p'); return `New guards stand at the town centre`; },
 join:(n)=>{ for(let i=0;i<n;i++) if(typeof ECHO_JOIN==='function') ECHO_JOIN(); return `Newcomers arrive and settle in`; },
 leave:(n)=>{ for(let i=0;i<n;i++) if(typeof ECHO_LEAVE==='function') ECHO_LEAVE(); return `Some villagers pack up and leave`; },
 plant:(n)=>{ const vs=freeV().slice(0,n); if(vs.length) plantOrder(vs); return vs.length?`Villagers head out to plant trees`:``; },
 chop:(n)=>{ let k=0; for(const u of freeV().slice(0,n)){ const t=G.ents.filter(e=>e.kind==='res'&&e.k==='wood').sort((a,b)=>Math.hypot(a.tx*T-u.x,a.ty*T-u.y)-Math.hypot(b.tx*T-u.x,b.ty*T-u.y))[0]; if(t){ command([u],t,t.tx,t.ty); k++; } } return k?`Woodcutters head into the forest`:``; },
 fish:(n)=>{ let k=0; for(const u of freeV().slice(0,n)){ const f=G.ents.filter(e=>e.fish&&e.amt>0).sort((a,b)=>Math.hypot(a.tx*T-u.x,a.ty*T-u.y)-Math.hypot(b.tx*T-u.x,b.ty*T-u.y))[0]; if(f){ command([u],f,f.tx,f.ty); k++; } } return k?`Villagers go down to the river to fish`:``; },
 hunt:(n)=>{ let k=0; for(const u of freeV().slice(0,n)){ const a=G.ents.find(e=>e.kind==='unit'&&e.wild&&!e.hostile); if(a){ command([u],a,Math.floor(a.x/T),Math.floor(a.y/T)); k++; } } return k?`Hunters set out after the herds`:``; },
 jail:()=>{ const u=pick(freeV()); if(!u) return ``; jail(u,45); return `${u.name} is locked up as a warning`; },
 fire:()=>setFire()?`A building is on fire!`:``,
 trek:(n)=>{ let k=0; for(const u of freeV().slice(0,n)) if(sendTrek(u,'prospect')) k++; return k?`Prospectors set off for the mountain`:``; },
 feast:()=>{ G.feastT=G.t+25; crowdAt(5,'cheer'); return `A feast is laid out at the town centre`; },
};
function runActs(list,why){ if(!G||!list||!list.length) return; const said=[]; for(const [k,a] of list){ try{ const s=DO[k]&&DO[k](a); if(s) said.push(s); }catch(e){} }
  if(said.length){ const msg=said.join(' · '); setTimeout(()=>{ if(G) toast(msg); },400); if(typeof logEvt==='function') logEvt(msg); } }

/* ---------- which answer does what ---------- */
const A=(...xs)=>xs; const C=(k,a)=>[k,a];
const STORY_ACTS={
 barter:A([C('haul',3)],[C('traders',2),C('cheer',2)],[C('protest',2)]), credit:A([C('haul',2),C('build','temple')],[C('haul',2)],[C('protest',2)]),
 commons:A([C('fish',2),C('cheer',3)],[C('fish',5)]), coins:A([C('build','mint'),C('traders',2)],[C('traders',1),C('haul',2)]),
 debase:A([C('protest',2),C('traders',1)],[C('protest',3)],[C('traders',2)]), jar:A([C('haul',1)],[C('build','store')]),
 poverty:A([C('jail'),C('protest',2)],[C('feast')],[C('cheer',3)]), receipts:A([C('traders',2)],[C('haul',3)]),
 fractional:A([C('cheer',3),C('build','house')],[C('haul',2)],[C('cheer',2)]), kingsborrow:A([C('guards',2)],[C('protest',2)]),
 parliament:A([C('cheer',4)],[C('protest',3)]), goldstd:A([C('haul',3)],[C('cheer',2),C('traders',1)]),
 cantillon:A([C('traders',2),C('build','house')],[C('haul',1)]), rates:A([C('protest',2)],[C('build','house'),C('build','house')],[C('cheer',2)]),
 mortgage:A([C('build','house')],[C('haul',1)]), index:A([C('build','commons')],[C('traders',2)]),
 prohibition:A([C('jail'),C('guards',1)],[C('build','garden'),C('traders',1)]), industry:A([C('build','store'),C('cheer',2)],[C('protest',2)],[C('haul',2)]),
 crisis:A([C('traders',2)],[C('cheer',3),C('traders',1)],[C('haul',3)]), disease:A([C('build','house')],[C('rest',3)]),
 btc:A([C('build','node')],[C('traders',1)]), cbdc:A([C('protest',3)],[C('cheer',3)]), venus:A([C('haul',3)],[C('cheer',4)],[C('traders',2)]),
 hunt:A([C('hunt',3)],[C('plant',2)]), forest:A([C('plant',4)],[C('chop',4)]), soil:A([C('build','farm'),C('plant',2)],[C('haul',2)]),
 climate:A([C('plant',4)],[C('chop',3)]), rivermoves:A([C('build','canalworks')],[C('build','farm')]), floodplain:A([C('build','house')],[C('build','house')]),
 canal:A([C('guards',1),C('haul',3)],[C('cheer',3),C('haul',2)]), bees:A([C('build','apiary')],[C('haul',2)]), diet:A([C('fish',2),C('hunt',1)],[C('build','farm')]),
 immunity:A([C('rest',2)],[C('rest',4)]), migrants:A([C('join',3),C('cheer',2)],[C('guards',1),C('protest',1)]),
 dunbar:A([C('build','temple')],[C('protest',2)]), defense:A([C('guards',2)],[C('guards',2),C('protest',1)],[C('militia',4)]),
 demographic:A([C('build','house')],[C('haul',1)]), raise:A([C('build','house'),C('cheer',2)],[C('rest',1)]),
 funeral:A([C('mourn',4)],[C('mourn',4)],[C('mourn',3),C('plant',1)]), shaman:A([C('ceremony',3)],[C('haul',1)]), temple:A([C('ceremony',4)],[C('haul',1)]),
 faithpower:A([C('ceremony',4)],[C('protest',2)]), medicine:A([C('ceremony',2)],[C('rest',2)]), venom:A([C('trek',1)],[C('haul',1)]),
 forks:A([C('build','node')],[C('cheer',2)]), negrates:A([C('traders',2)],[C('cheer',2)]), transition:A([C('traders',3)],[C('guards',1)]),
 x_oil:A([C('build','export'),C('cheer',2)],[C('traders',3)],[C('cheer',5)]), x_petro:A([C('guards',3)],[C('traders',3)],[C('traders',2)]),
 x_liberate:A([C('cheer',3),C('traders',1)],[C('traders',3)],[C('militia',4),C('fire')]), x_chips:A([C('build','export'),C('haul',2)],[C('traders',2)],[C('traders',2)]),
 x_ai:A([C('cheer',2),C('rest',2)],[C('cheer',3)],[C('rest',3)]), x_plan:A([C('haul',3)],[C('traders',2)],[C('feast')]), x_reform:A([C('build','market'),C('traders',3)],[C('rest',2)]),
 x_strong:A([C('guards',3),C('jail')],[C('cheer',3)]), x_cartel:A([C('guards',3),C('fire')],[C('build','garden')],[C('traders',2)]),
 x_bubble:A([C('build','house'),C('build','house')],[C('protest',2)]), x_uranium:A([C('build','export')],[C('guards',3)],[C('traders',2)]),
 x_debt:A([C('traders',2),C('protest',2)],[C('protest',3)],[C('cheer',3)]), x_agi:A([C('rest',2)],[C('cheer',2)],[C('traders',2)],[C('protest',1)]),
 killing:A([C('mourn',3)],[C('guards',1)],[C('mourn',3)]), bondage:A([C('haul',2)],[C('cheer',4)],[C('cheer',3)]),
};
const NEWS_ACTS={ crier_raid:[C('guards',2)], gossip_well:[C('leave',2)], elders_flood:[C('haul',3)], herald_coins:[C('haul',2)],
 herald_tax:(v)=>[C('road',v==='true'?14:4)], gazette_bank:[C('haul',3)], pamphlet_run:[C('protest',3)], press_war:[C('militia',3)], paper_gold:[C('haul',2)],
 scandal_true:[C('protest',3)], tv_inflation:[C('haul',2)], tv_housing:[C('build','house')], influencer:[C('traders',1)], blogger_true:[C('cheer',2)],
 state_cash:[C('protest',2)], forum_cap:[C('traders',2)], tobacco:[C('rest',2)] };
for(const s of STORIES){ const acts=STORY_ACTS[s.id]; (s.choices||[]).forEach((c,i)=>{ const f=c.fx; c.fx=function(){ f.apply(this,arguments); runActs((acts&&acts[i])||[C('cheer',2)],c.l); }; }); }
if(typeof newsResult==='function'){ const _nrD=newsResult; newsResult=function(n,acted,checks){ const r=_nrD(n,acted,checks); const a=NEWS_ACTS[n.id]; runActs(acted?(typeof a==='function'?a(n.truth()):a||[C('cheer',1)]):[C('shrug')]); return r; }; }

/* ---------- hooks: units, drawing, ticks ---------- */
const _updD=updateUnit; updateUnit=function(u,dt){
  if(u.kind==='unit'&&u.owner==='p'&&u.type==='villager'){ if(u.state==='crowd') return crowdUpdate(u,dt); if(u.state==='roadwork'){ u.anim+=dt*(u.rAt?3:1); if(!u.rAt&&(moveAlong(u,dt)||!u.path.length)) u.rAt=true; if(!G.roadJob){ u.state='idle'; u.idleT=0; } return; } }
  if(u.kind==='unit'&&u.trader){ u.trT+=dt; if(u.path.length){ moveAlong(u,dt); if(!u.path.length&&u.leaving) killUnit(u); return; }
    if(!u.leaving&&u.trT>8){ u.leaving=true; goTo(u,{fn:(x,y)=>x>=MW-3}); if(Math.random()<.5) say(u,pick([`Good trading!`,`See you next season.`]),3000); } else if(u.leaving&&!u.path.length&&u.trT>12) killUnit(u); return; }
  return _updD(u,dt); };
const _cmdD=command; command=function(units,target,tx,ty){ for(const u of units) if(u.state==='crowd'||u.state==='roadwork'){ u.state='idle'; u.mood=null; } return _cmdD(units.filter(u=>!u.trader),target,tx,ty); };
const _drawUnitD=drawUnit; drawUnit=function(u){ _drawUnitD(u); if(u.kind!=='unit') return; const X=Math.round(u.x), Y=Math.round(u.y), R=(a,b,w,h,c)=>{ cx.fillStyle=c; cx.fillRect(a,b,w,h); };
  if(u.trader){ R(X-4,Y-7,4,5,'#8a5a32'); R(X-4,Y-7,4,1,'#c48a5a'); }
  if(u.state==='roadwork'&&u.rAt){ const p=Math.floor(G.t*5)%2; R(X+3,Y-7+p*2,1,6,'#6a4a2a'); R(X+2,Y-8+p*2,4,2,'#8a8fa3'); }
  if(u.state!=='crowd') return; const m=u.mood, t=G.t;
  if(m==='cheer'&&!u.path.length){ if(Math.floor(t*4+u.id)%2) { R(X-4,Y-13,1,3,'#f4c542'); R(X+4,Y-13,1,3,'#f4c542'); } }
  if(m==='protest'){ R(X+4,Y-16,1,10,'#5a3a22'); R(X+2,Y-19,8,5,'#f0e7cd'); R(X+3,Y-17,6,1,'#e0524d'); }
  if(m==='mourn'){ R(X-3,Y-11,7,2,'#1a1424'); }
  if(m==='ceremony'&&!u.path.length){ if(Math.floor(t*3+u.id)%2) R(X-1,Y-15,2,2,'#c9a0f0'); }
  if(m==='haul'){ R(X-3,Y-13,7,5,'#a8683e'); R(X-3,Y-13,7,1,'#d8b07a'); R(X,Y-13,1,5,'#6a4a2a'); }
  if(m==='militia'){ R(X+4,Y-14,1,13,'#8a6a44'); R(X+3,Y-16,3,2,'#cfd3da'); }
  if(m==='rest'&&!u.path.length){ cx.fillStyle='#cfe6f7'; cx.font='8px monospace'; cx.fillText('z',X+3,Y-9-(Math.floor(t*2)%3)); } };
const _renderD=render; render=function(){ _renderD(); if(!G) return; const cam=G.cam;
  for(const b of G.ents){ if(b.kind!=='bld'||!(b.fireT>G.t)) continue; const X=b.tx*T-(cam.x|0), Y=b.ty*T-(cam.y|0); for(let k=0;k<5;k++){ const f=Math.floor(G.t*10+k*3)%4; cx.fillStyle=['#f7931a','#e0524d','#f4c542','#ffd66a'][f]; cx.fillRect(X+3+k*b.w*T/6,Y-4-f*2,3,5+f); } }
  if(G.feastT>G.t){ const tc=tcP(); if(tc){ const X=(tc.tx+tc.w)*T-(cam.x|0)+2, Y=(tc.ty+tc.h)*T-(cam.y|0)-2; cx.fillStyle='#6a4a2a'; cx.fillRect(X,Y,14,3); cx.fillStyle='#e0a050'; cx.fillRect(X+1,Y-3,4,3); cx.fillStyle='#e0524d'; cx.fillRect(X+6,Y-3,3,3); cx.fillStyle='#6cc070'; cx.fillRect(X+10,Y-3,3,3); } } };
const _econD=econTick; econTick=function(){ _econD(); if(!G||G.over) return; roadTick(); };

/* ---------- a pause button for "Obol says" ---------- */
const LH={hold:false,q:[]};
(function(){ const box=document.getElementById('lessonBox'); const h=box&&box.querySelector('h3'); if(!h) return;
  const b=document.createElement('button'); b.id='lessonPause'; b.className='lp'; b.title=`Pause the game to read`; b.textContent='⏸'; h.appendChild(b);
  const nx=document.createElement('button'); nx.id='lessonNext'; nx.className='lp'; nx.hidden=true; h.appendChild(nx);
  b.onclick=()=>{ LH.hold=!LH.hold; if(LH.hold){ pause(true); b.textContent='▶'; b.title=`Resume the game`; box.classList.add('held'); } else { b.textContent='⏸'; b.title=`Pause the game to read`; box.classList.remove('held'); if($('#modal').hidden) pause(false); lhShowNext(); } lhBtn(); };
  nx.onclick=()=>lhShowNext(); })();
function lhBtn(){ const nx=document.getElementById('lessonNext'); if(!nx) return; nx.hidden=!LH.q.length; nx.textContent=`Next ▸ ${LH.q.length}`; nx.title=`Read the next lesson`; }
function lhShowNext(){ if(!LH.q.length) return lhBtn(); const h=LH.q.shift(); _lessonD(h); lhBtn(); }
const _lessonD=lesson; lesson=function(html){ if(LH.hold){ LH.q.push(html); lhBtn(); return; } _lessonD(html); };
setInterval(()=>{ if(LH.hold&&G&&!paused&&$('#modal').hidden) pause(true); },250);
