/* ===================== GROWTH · forests, mountains, boats & bridges, industries that grow,
   tempers, crime, bondage, and a map that gets bigger =====================
   1) Forests spread on their own; villagers can be told to plant trees.
   2) Villagers trek up the mountain: to prospect, herd goats, pray, or hide as outlaws.
   3) A Canoe Maker puts canoes on the river. Canoes catch fish (and can empty the river).
      The trade grows by itself: bridges, boatyards, shipyards, a trading company.
   4) Any building you put up for an industry is an incentive. Given time, the villagers grow it
      into something you didn't build and can't predict.
   5) Some villagers have a temper: greedy, devout or rebellious. They act on it, unprompted.
   6) Crime beyond petty theft: killings, outlaws in the hills, and the laws that answer them.
   7) Slavery appears the way it did in history: through debt and war. You decide the law.
   8) When the village grows big enough, scouts find new land: the map grows south, then east. */

const gLog=t=>{ if(typeof logEvt==='function') logEvt(t); };
const GBUSY=new Set(['steal','silly','toPlant','plant','trek','outlaw','murder','jail','strike','bridge']);
const freeV=()=>myVillagers().filter(u=>!u.leaving&&!u.high&&!GBUSY.has(u.state)&&!u.outlaw);
const tcP=()=>G.ents.find(e=>e.type==='tc'&&e.owner==='p');
const gClamp=()=>{ G.happy=clamp(G.happy,0,100); G.trust=clamp(G.trust,0,100); G.elite=clamp(G.elite||0,0,100); G.res.money=Math.max(0,G.res.money); G.res.food=Math.max(0,G.res.food); };
const nearAnyBld=(x,y,pad=1)=>G.ents.some(e=>e.kind==='bld'&&x>=e.tx-pad&&x<e.tx+e.w+pad&&y>=e.ty-pad&&y<e.ty+e.h+pad);
function laterG(sec,k){ (G.glater=G.glater||[]).push({t:G.t+sec,k}); }
function queueStory(id){ G.storyQ=G.storyQ||[]; if(!G.storyQ.includes(id)&&!(G.storyDone||{})[id]&&!(G.answered||{})[id]) G.storyQ.push(id); }
function growCard(head,title,line,msg){ if(typeof showEcho!=='function') return toast(msg); showEcho(title,line,msg); const el=document.getElementById('echo'); const sm=el&&el.querySelector('small'); if(sm) sm.textContent=head; }

/* ---------- 1. forests that spread, and trees you can order planted ---------- */
function forestTick(t){ if(t%7) return; const trees=G.ents.filter(e=>e.kind==='res'&&e.k==='wood'); if(!trees.length) return;
  const cap=(G.forest0||trees.length)*1.35; if(trees.length>=cap) return;
  if(Math.random()>Math.max(.4,Math.min(1,G.cover||1))) return;
  const a=pick(trees); const s=freeSpot(a.tx-1,a.ty-1,a.tx+1,a.ty+1,10); if(s&&!nearAnyBld(s[0],s[1],2)) { plantSapling(s[0],s[1]); G.wildTrees=(G.wildTrees||0)+1;
    if(G.wildTrees===12) lessonOnce('forestgrow',`<b>Forests come back.</b> Leave a forest alone and it spreads: seeds fall, saplings grow, the edge creeps outward. Cut faster than it grows and it shrinks instead. A forest is like savings that pay interest, as long as you only spend the interest.`); } }
function plantOrder(us){ let n=0; for(const u of us){ const [tx,ty]=tileOf(u); let s=null; for(let i=0;i<20&&!s;i++){ const c=freeSpot(tx-4,ty-4,tx+4,ty+4,6); if(c&&!nearAnyBld(c[0],c[1],1)) s=c; }
    if(s&&goTo(u,{fn:(x,y)=>x===s[0]&&y===s[1]})){ u.state='toPlant'; u.target=null; u.job=null; u.plantN=0; n++; if(n===1) say(u,pick([`A tree for my grandchildren.`,`Digging in.`,`Roots hold the soil.`]),3000); } }
  if(n) toast(`${n} villager(s) went to plant trees.`); else toast(`No free ground nearby to plant on.`); }

/* ---------- 2. treks up the mountain ---------- */
function ridgeEdge(y){ return 56+Math.round(Math.sin(y*.45)*1.5+Math.sin(y*.17)*1.2); }
function mountFoot(nearY){ const out=[]; for(let y=7;y<MH-2;y++){ let x=36; while(x<MW-1&&!(typeof isMount==='function'&&isMount(x,y))) x++; if(x<MW-1&&passable(x-1,y)) out.push([x-1,y,x]); }
  if(!out.length) return null; out.sort((a,b)=>Math.abs(a[1]-nearY)-Math.abs(b[1]-nearY)); return pick(out.slice(0,4)); }
const TREK_SAY={prospect:[`I'm going up to look for ore.`,`There's silver in those hills. I can feel it.`],herd:[`The wild goats are up on the slopes.`,`Going to fetch some goats.`],
  pray:[`I need to be closer to the gods.`,`Up the mountain to pray. Don't wait for me.`],expedition:[`To the mountain!`,`Pack food. It's a long climb.`]};
function sendTrek(u,why){ const f=mountFoot(Math.floor(u.y/T)); if(!f) return false; if(!goTo(u,{fn:(x,y)=>Math.abs(x-f[0])<=1&&Math.abs(y-f[1])<=1})) return false;
  u.trek={why,st:'go',t:0,f}; u.state='trek'; u.target=null; u.job=null; say(u,pick(TREK_SAY[why]||TREK_SAY.expedition),3500); return true; }
function trekResult(u){ const why=u.trek.why, f=u.trek.f, r=Math.random(); u.trek=null; u.state='idle'; u.idleT=0;
  if(why==='pray'){ G.trust+=2; G.happy+=1; G.res.herbs=(G.res.herbs||0)+4; say(u,pick([`I saw the whole valley from up there. We are small.`,`The mountain was silent. I needed that.`]),4500); gLog(`${u.name} came down from the mountain after praying.`); return; }
  if(why==='herd'){ G.res.food+=40; say(u,`Goats! Milk and cheese for everyone.`,3500); gLog(`${u.name} brought wild goats down from the slopes.`); return; }
  const bonus=why==='expedition'?.15:0;
  if(r<.4+bonus){ const s=freeSpot(f[0]-3,f[1]-2,f[0],f[1]+2,20); if(s){ const m=addRes('metal',s[0],s[1],300); m.rich=true; rebuildOcc(); } toast(`${u.name} found a rich vein of ore at the foot of the mountain.`); say(u,`Ore! A whole vein of it!`,4000); gLog(`${u.name} found ore on the mountain.`); }
  else if(r<.62+bonus){ const v=G.age>=2?30:0; G.res.money+=v; G.res.metal+=v?0:15; toast(`${u.name} brought back obsidian, sharp black volcanic glass. Traders love it.`);
    lessonOnce('obsidian',`<b>The first long-distance trade.</b> Obsidian, a sharp volcanic glass, was traded across hundreds of kilometres more than 10,000 years ago. Stone Age people dealt in it long before money existed: things worth carrying far were among the first trade goods.`); }
  else if(r<.75+bonus){ toast(`${u.name} found old paintings on a cave wall: hunters, herds, and rows of marks like a tally.`);
    lessonOnce('tally',`<b>Counting before writing.</b> People scratched tally marks on bones and walls tens of thousands of years ago. Keeping count, of days, animals or debts, came long before coins. Writing itself began in Mesopotamia mostly as accounting.`); }
  else if(r<.88){ u.hp=Math.max(5,u.hp-18); say(u,`Slipped on the rocks. Nearly broke my neck.`,3500); }
  else say(u,`Nothing up there but wind.`,3000); }
function trekUpdate(u,dt){ const k=u.trek; if(!k){ u.state='idle'; return; } k.t+=dt; u.anim+=dt;
  const fx=(k.f[0]+.5)*T, fy=(k.f[1]+.5)*T, mx=(k.f[2]+1.2)*T, my=fy-T*.8;
  if(k.st==='go'){ if(moveAlong(u,dt)||(!u.path.length&&Math.hypot(u.x-fx,u.y-fy)<T*1.6)){ k.st='up'; k.t=0; k.dur=k.why==='pray'?34:k.why==='expedition'?28:20; } else if(!u.path.length&&k.t>40){ u.trek=null; u.state='idle'; } return; }
  if(k.st==='up'){ const p=Math.min(1,k.t/3); u.x=fx+(mx-fx)*p; u.y=fy+(my-fy)*p; if(p>=1){ k.st='stay'; k.t=0; } return; }
  if(k.st==='stay'){ u.x=mx+Math.sin(k.t*.6)*3; if(k.t>k.dur){ k.st='down'; k.t=0; } return; }
  if(k.st==='down'){ const p=Math.min(1,k.t/3); u.x=mx+(fx-mx)*p; u.y=my+(fy-my)*p; if(p>=1) trekResult(u); return; } }

/* ---------- 3. canoes, boats, ships, and bridges ---------- */
BLD.canoe={name:`Canoe Maker`, age:1, w:2, h:2, hp:220, time:12, cost:{wood:80}, icon:'store', actions:['bridge'],
  desc:`Builds canoes that fish on the river. Must be next to water. Give it time: boat building tends to grow.`,
  lesson:`<b>The oldest boats.</b> The Pesse canoe, a hollowed-out pine log found in the Netherlands, is about 10,000 years old. Boats let people fish, trade and travel long before roads.`};
BLD.guild={name:`Workshop`, age:99, w:1, h:1, hp:160, time:1, cost:{}, icon:'house', desc:`Built by villagers on their own.`};
{ const i=BUILD_ORDER.indexOf('garden'); BUILD_ORDER.splice(i>=0?i+1:BUILD_ORDER.length,0,'canoe'); }
const _canPlaceGr=canPlace; canPlace=function(type,gx,gy){ if(!_canPlaceGr(type,gx,gy)) return false;
  if(type==='canoe'){ for(let y=gy-2;y<=gy+3;y++) for(let x=gx-2;x<=gx+3;x++) if(x>=0&&y>=0&&x<MW&&y<MH&&G.tiles[y*MW+x]===1) return true; return false; } return true; };
ACTIONS.bridge={label:`Build a bridge across the river`, sub:`50 wood. Two villagers build it.`, need:()=>!G.bridgeJob, run(){ if(!pay({wood:50})) return; if(!startBridge(false)){ G.res.wood+=50; toast(`No good crossing found near the village.`); } }};
const BRIDGE=8, wetT=(x,y)=>x>=0&&y>=0&&x<MW&&y<MH&&(G.tiles[y*MW+x]===1||G.tiles[y*MW+x]===BRIDGE);
function findCrossing(){ const tc=tcP(); const cy=tc?tc.ty+1:24; for(let d=0;d<18;d++) for(const sg of [1,-1]){ const y=cy+d*sg; if(y<7||y>=MH-2) continue;
    if((G.bridges||[]).some(b=>Math.abs(b.y-y)<6)) continue; let x0=-1; for(let x=28;x<MW-2;x++) if(G.tiles[y*MW+x]===1){ x0=x; break; } if(x0<0) continue;
    let x1=x0; while(x1+1<MW&&G.tiles[y*MW+x1+1]===1) x1++; if(x1-x0>4||!passable(x0-1,y)||!passable(x1+1,y)) continue;
    let ok=true; for(let x=x0;x<=x1;x++) if(occ[y*MW+x]) ok=false; if(ok) return {y,x0,x1}; } return null; }
function startBridge(auto){ if(G.bridgeJob) return false; if(auto){ if(G.res.wood<50) { laterG(60,'bridgeRetry'); return false; } }
  const c=findCrossing(); if(!c) return false; if(auto) G.res.wood-=50; G.bridgeJob={...c,i:0,p:0,auto}; toast(auto?`The canoe makers started building a bridge on their own.`:`Work on the bridge has begun.`); return true; }
function bridgeTick(){ const J=G.bridgeJob; if(!J) return; const ws=myVillagers().filter(u=>u.state==='bridge');
  if(ws.length<2){ const c=freeV().sort((a,b)=>Math.hypot(a.x/T-J.x0,a.y/T-J.y)-Math.hypot(b.x/T-J.x0,b.y/T-J.y))[0]; if(c){ c.state='bridge'; c.target=null; c.job=null; c.bAt=false; bridgeGo(c); if(!ws.length) say(c,pick([`Planks and rope. Let's build it.`,`A bridge! My grandfather swam across.`]),3500); } }
  J.p+=ws.filter(u=>u.bAt).length; if(J.p>=5){ J.p=0; G.tiles[J.y*MW+J.x0+J.i]=BRIDGE; J.i++; tileCache=null; for(const u of ws){ u.bAt=false; bridgeGo(u); }
    if(J.x0+J.i>J.x1){ (G.bridges=G.bridges||[]).push({y:J.y,x0:J.x0,x1:J.x1}); G.bridgeJob=null; for(const u of ws){ u.state='idle'; u.idleT=0; u.path=[]; }
      banner(`A bridge now crosses the river.`); gLog(`Villagers finished a bridge across the river.`);
      lessonOnce('bridge',`<b>Bridges pay for themselves.</b> Old London Bridge was kept up for over 600 years by the Bridge House Estates, a fund fed by tolls, rents and gifts. That fund still exists and now pays for five London bridges. A bridge is infrastructure: it makes every trip and every trade cheaper.`); } } }
function bridgeGo(u){ const J=G.bridgeJob; if(!J) return; const tx=J.x0+J.i-1; goTo(u,{fn:(x,y)=>Math.abs(x-tx)<=1&&Math.abs(y-J.y)<=1&&!(G.tiles[y*MW+x]===1)}); }
function bridgeUpdate(u,dt){ if(!G.bridgeJob){ u.state='idle'; return; } u.anim+=dt*(u.bAt?3:1); if(!u.bAt){ if(moveAlong(u,dt)||!u.path.length) u.bAt=true; } }

// boats live in G.boats; they move along the water, fish, and trade
const BOATK={canoe:{sp:14,catch:2,len:9},boat:{sp:12,catch:4,len:12},ship:{sp:10,catch:0,len:18}};
function boatsTick(t){ const makers=G.ents.filter(b=>b.type==='canoe'&&b.built>=1&&b.owner==='p'); G.boats=G.boats||[]; if(!makers.length&&!G.boats.length) return;
  const lvl=G.boatLvl||0, cap=makers.length*(2+(lvl>=1?1:0)), ships=G.boats.filter(b=>b.k==='ship').length;
  if(t%25===0&&makers.length&&G.boats.length<cap+(lvl>=2?makers.length:0)&&G.res.wood>=10){ const m=pick(makers); let s=null;
    for(let r=1;r<5&&!s;r++) for(let y=m.ty-r;y<=m.ty+m.h+r&&!s;y++) for(let x=m.tx-r;x<=m.tx+m.w+r&&!s;x++) if(wetT(x,y)&&G.tiles[y*MW+x]===1) s=[x,y];
    if(s){ G.res.wood-=10; const k=lvl>=2&&ships<makers.length?'ship':lvl>=1?'boat':'canoe'; G.boats.push({k,x:(s[0]+.5)*T,y:(s[1]+.5)*T,vy:Math.random()<.5?1:-1,tx:(s[0]+.5)*T,c:0});
      if(k==='canoe') lessonOnce('canoe',`<b>Fishing as an industry.</b> One canoe feeds a family. Ten canoes feed a market, and empty the river faster than the fish can breed. Watch the fish stock.`); } }
  if(t%6===0) for(const b of G.boats){ const K=BOATK[b.k]; if(!K.catch) continue; const f=G.ents.find(e=>e.fish&&e.amt>0&&Math.hypot((e.tx+.5)*T-b.x,(e.ty+.5)*T-b.y)<T*2.2); if(!f) continue;
    const c=Math.min(f.amt,K.catch); f.amt-=c; G.res.food+=c*2; G.stats.food=(G.stats.food||0)+c*2; b.c+=c; if(f.amt<=0){ G.ents=G.ents.filter(e=>e!==f); rebuildOcc(); } }
  if(t%20===0) for(const b of G.boats) if(b.k==='ship'){ const v=10+5*G.age; G.res.money+=v; floatText&&floatText(b.x,b.y-14,`+${v}`); } }
function boatsMove(){ const B=G.boats; if(!B||!B.length) return; const now=G.t, dt=clamp(now-(G.boatT??now),0,.25); G.boatT=now; if(!dt) return;
  const iceRows=2+Math.round(G.earth/100*5);
  for(let i=B.length-1;i>=0;i--){ const b=B[i], K=BOATK[b.k]; b.y+=b.vy*K.sp*dt; const tx=Math.floor(b.x/T), ty=Math.floor(b.y/T);
    if(ty<=iceRows||ty>=MH-1){ b.vy*=-1; b.y=clamp(b.y,(iceRows+1)*T,(MH-1.5)*T); continue; }
    const ny=Math.floor((b.y+b.vy*K.len*.6)/T); let best=null; for(const d of [0,-1,1,-2,2,-3,3]) if(wetT(tx+d,ny)){ best=tx+d; break; }
    if(best===null){ let any=false; for(const d of [0,-1,1,-2,2]) if(wetT(tx+d,ty)) any=true; if(!any){ B.splice(i,1); continue; } b.vy*=-1; continue; }
    b.tx=(best+.5)*T; b.x+=(b.tx-b.x)*Math.min(1,dt*2.5); } }
function drawBoat(b,X,Y){ const c=cx, R=(x,y,w,h,col)=>{ c.fillStyle=col; c.fillRect(x,y,w,h); }; const ph=Math.floor((G.t*4+b.x)%4);
  R(X-3,Y-1+b.vy*-6,6,1,'rgba(255,255,255,.3)');
  if(b.k==='canoe'){ R(X-1,Y-4,3,9,'#5a3a22'); R(X,Y-3,1,7,'#a8683e'); R(X,Y-1,1,2,'#e0b58a'); R(ph<2?X-3:X+2,Y-2+ph,2,1,'#c48a5a'); }
  else if(b.k==='boat'){ R(X-2,Y-6,5,12,'#6a3a1e'); R(X-1,Y-5,3,10,'#a8683e'); R(X,Y-9,1,8,'#3a2414'); R(X-3,Y-8,7,3,'#e2cfa2'); R(X-1,Y,1,1,'#e0b58a'); R(X+1,Y+2,1,1,'#e0b58a'); R(X+3,Y+1+ph%2,2,3,'rgba(220,230,240,.5)'); }
  else { R(X-3,Y-9,7,18,'#3a2414'); R(X-2,Y-8,5,16,'#7a4a2a'); R(X-2,Y-8,5,1,'#f4c542'); for(const o of [-5,3]){ R(X,Y+o-1,1,6,'#2a1408'); R(X-6,Y+o,13,3,'#f0e7cd'); R(X-6,Y+o+3,13,1,'#cdb88a'); } R(X,Y-12,1,3,'#e0524d'); R(X+1,Y-12,3,2,'#e0524d'); } }

/* ---------- 4. industries that grow out of what you build ---------- */
const GROW={
 fish:{src:['canoe'], steps:[
  [{id:'bridgers', n:`Bridge Builders`, m:`The canoe makers started a bridge across the river. Nobody asked them to.`, once(){ startBridge(true); }}],
  [{id:'boatyard', n:`Boatyard`, nob:1, m:`The canoe makers now build big fishing boats. Twice the catch. Watch the fish.`, once(){ G.boatLvl=Math.max(G.boatLvl||0,1); bldCache={}; }},
   {id:'saltfish', n:`Salt-Fish Traders`, m:`Someone began salting fish and selling it upriver. Fish now keeps all winter.`, per(){ G.res.food+=2; if(G.age>=2) G.res.money+=3; }}],
  [{id:'shipyard', age:3, nob:1, n:`Shipyard`, m:`The boatyard grew into a shipyard. Merchant ships now sail out to trade.`, once(){ G.boatLvl=2; bldCache={}; },
    lz:`<b>Ships and trade.</b> By the 1500s Venice's state shipyard, the Arsenal, could finish a war galley in a day, on a moving line of workers, centuries before car factories. Ships let a small city trade with a whole sea.`},
   {id:'whaling', age:3, n:`Whaling Fleet`, m:`The boat crews went whaling. Lamp oil sells well, but the sea is emptier.`, per(){ G.res.money+=6; G.earth=Math.max(0,G.earth-.04); },
    lz:`<b>Whale oil.</b> Before kerosene, whale oil lit the lamps of Europe and America. Whaling made towns like Nantucket rich in the 1800s, and nearly wiped out several kinds of whale.`}],
  [{id:'company', age:4, n:`A Trading Company`, m:`The ship owners formed a company and sold shares to villagers. Everyone wants a piece.`, once(){ G.res.money+=200; G.trust+=3; laterG(240,'bubble'); },
    lz:`<b>The first shares.</b> In 1602 the Dutch East India Company sold shares to the public: anyone could own a slice of its ships' profits. In 1720 Britain's South Sea Company showed the other side: its shares soared, then crashed, and thousands lost their savings.`},
   {id:'insure', age:4, n:`Marine Insurance`, m:`Merchants meeting at a coffee house began insuring each other's ships.`, per(){ G.res.money+=3; },
    lz:`<b>Insurance.</b> In the 1680s ship owners met at Edward Lloyd's coffee house in London to share the risk of lost ships. That became Lloyd's of London. Pooling risk lets people take chances none of them could afford alone.`}] ]},
 farm:{src:['farm'], steps:[
  [{id:'mill', n:`Water Mill`, m:`The farmers built a mill by themselves. Grinding is faster, bread is cheaper.`, per(){ G.res.food+=3; }},
   {id:'brewery', n:`Brewery`, m:`The farmers began brewing beer from spare grain. People are cheerful, and a bit rowdy.`, per(){ G.happy+=.3; if(Math.random()<.06){ G.crimes=(G.crimes||0)+1; toast(`A drunken brawl outside the brewery.`); } },
    lz:`<b>Paid in beer.</b> The workers who built Egypt's pyramids were paid partly in bread and beer, several litres a day. Grain, bread and beer were wages long before coins.`}],
  [{id:'graincartel', age:2, n:`Grain Guild`, m:`The big farmers formed a guild and agreed to keep grain prices high.`, per(){ G.res.money+=3; G.elite+=.1; G.happy-=.15; },
    lz:`<b>Guilds and cartels.</b> Medieval guilds set prices and limited who could trade. That protected their members, but customers paid more. Today, agreeing with rivals to fix prices is illegal in most countries.`},
   {id:'granary', age:2, n:`Granary Bank`, m:`Farmers began storing grain in a shared granary and paying each other with receipts for it.`, per(){ G.trust+=.1; G.res.food+=1; },
    lz:`<b>Banks made of grain.</b> In Ptolemaic Egypt, farmers kept grain in granaries and paid debts by moving grain from one account to another: banking without coins.`}],
  [{id:'futures', age:3, n:`Rice Exchange`, m:`Traders started buying next year's harvest in advance. Prices are steadier. Speculators appear.`, per(){ G.res.money+=2; },
    lz:`<b>Futures.</b> At the Dojima Rice Exchange in Osaka, from 1730, merchants traded contracts for rice that wasn't harvested yet: one of the first organised futures markets.`}] ]},
 garden:{src:['garden'], steps:[
  [{id:'rope', n:`Ropewalk`, m:`Villagers began twisting hemp into rope and sailcloth. Building goes faster.`, per(){ G.res.wood+=2; },
    lz:`<b>Hemp ropes.</b> Sailing ships needed hemp: a big warship carried tonnes of hemp rope and sails. In 1619 Virginia even ordered its farmers to grow it.`},
   {id:'lodge', n:`Smoking Lodge`, m:`Some villagers opened a smoking lodge. More people get high. Fewer turn up for work.`, per(){ G.happy+=.25; if(Math.random()<.05&&typeof lightUp==='function'){ const v=pick(freeV()); if(v) lightUp(v); } }}],
  [{id:'hemptrade', age:2, n:`Hemp Traders`, m:`Hemp merchants now sell rope and cloth to the neighbours.`, per(){ G.res.money+=4; }},
   {id:'smugglers', age:2, n:`Smugglers`, m:`Smugglers moved in. They sell herbs to the neighbours at night and pay no tax.`, per(){ G.elite+=.1; if(Math.random()<.08) G.crimes=(G.crimes||0)+1; },
    lz:`<b>Bans make black markets.</b> When the USA banned alcohol (1920–1933), people kept drinking. The trade moved to smugglers and gangsters who paid no tax and settled arguments with guns.`}] ]},
 temple:{src:['temple'], steps:[
  [{id:'monastery', mount:1, n:`Mountain Monastery`, m:`The devout built a monastery at the foot of the mountain. Some will go up to pray.`, per(){ G.trust+=.1; }, once(){ G.monks=1; }},
   {id:'pilgrims', n:`Pilgrims' Inn`, m:`Pilgrims started coming to the temple, and someone opened an inn for them.`, per(){ if(G.age>=2) G.res.money+=3; G.res.food+=1; }}],
  [{id:'monkbeer', age:2, n:`Monks' Brewery`, m:`The monks brew beer and sell it to pay for their house.`, per(){ G.res.money+=3; G.happy+=.1; },
    lz:`<b>Monks in business.</b> Medieval monasteries were among Europe's biggest farms, breweries and lenders. Some Trappist monks still brew and sell beer to support their abbeys.`},
   {id:'templars', age:3, n:`Knights' Bank`, m:`Warrior-monks began keeping travellers' money and writing letters of credit.`, per(){ if(!G.templarsGone){ G.res.money+=5; } }, once(){ laterG(300,'templars'); },
    lz:`<b>The Knights Templar.</b> In the 1100s a pilgrim could leave money with the Templars in Europe and collect it in Jerusalem with a letter. In 1307 King Philip IV of France, who owed them a fortune, had them arrested and took their wealth.`}] ]},
 market:{src:['market'], steps:[
  [{id:'changers', age:2, n:`Money Changers`, m:`Money changers set up benches by the market. Trading with neighbours got easier.`, per(){ G.res.money+=3; },
    lz:`<b>Bankers' benches.</b> "Bank" comes from the Italian "banco", the bench where money changers sat. A changer who couldn't pay had his bench broken: "banca rotta", bankrupt.`},
   {id:'pedlars', age:2, n:`Pedlars' Guild`, m:`Pedlars now carry goods to every corner of the village.`, per(){ G.happy+=.15; G.res.money+=1; }}],
  [{id:'merchbank', age:3, n:`Merchant Bank`, m:`A merchant family opened a bank and now lends to the whole valley.`, per(){ if(!G.bankRun){ G.res.money+=6; G.elite+=.1; } }, once(){ laterG(360,'bankrun'); },
    lz:`<b>The Medici.</b> In the 1400s the Medici bank of Florence had branches across Europe. Banking made the family rich enough to rule the city and put two of its sons on the papal throne.`},
   {id:'fair', age:3, n:`Trade Fair`, m:`Traders from far away now meet here every season.`, per(){ G.res.money+=4; G.res.food+=1; }}] ]},
 mint:{src:['mint'], steps:[
  [{id:'smiths', age:2, n:`Smiths' Guild`, gm:1, m:`The mint's metalworkers opened a forge. Better tools: everyone works a little faster.`},
   {id:'forgers', age:2, n:`Counterfeiters`, m:`Some metalworkers started making fake coins in secret.`, per(){ G.trust-=.12; G.res.money+=2; if(Math.random()<.05) G.crimes=(G.crimes||0)+1; },
    lz:`<b>Counterfeiting.</b> Fake coins steal a little from everyone who uses money. In medieval England it counted as treason. Coin edges got ridges so people could spot coins that were faked or clipped.`}],
  [{id:'goldsmith', age:3, n:`Goldsmiths' Receipts`, m:`Goldsmiths began storing people's metal and handing out paper receipts. People now pay with the receipts.`, per(){ G.res.money+=4; },
    lz:`<b>Paper from goldsmiths.</b> In 1600s London, goldsmiths stored gold for merchants and gave receipts. People paid with the receipts instead of the gold, and goldsmiths realised they could write more receipts than they had gold. Banknotes, and fractional-reserve banking, grew from that.`}] ]},
 army:{src:['barracks'], steps:[
  [{id:'mercs', age:2, n:`Mercenary Company`, m:`Some soldiers left to sell their swords. They'll fight for you, for pay.`, once(){ const b=G.ents.find(e=>e.type==='barracks'&&e.owner==='p'); if(b) for(let i=0;i<2;i++){ const g=addUnit('guard',(b.tx+1+i)*T,(b.ty+b.h+1)*T,'p'); g.merc=true; } },
    per(){ if(G.res.money>=3) G.res.money-=3; else if(Math.random()<.15){ G.res.food=Math.max(0,G.res.food-20); toast(`The mercenaries weren't paid, so they helped themselves to the food.`); } },
    lz:`<b>Soldiers for hire.</b> Italian cities of the 1400s hired mercenary captains, the condottieri. Machiavelli warned that soldiers who fight only for money are loyal only to money.`},
   {id:'armourers', age:2, n:`Armourers`, m:`Armourers set up shop beside the barracks. Wounded soldiers are patched up faster.`, per(){ for(const g of G.ents) if(g.kind==='unit'&&g.owner==='p'&&(g.type==='guard'||g.type==='archer')&&g.hp<g.maxhp) g.hp=Math.min(g.maxhp,g.hp+2); }}] ]},
 bake:{src:['ind_bake'], steps:[[{id:'bakeguild', n:`Bakers' Guild`, m:`The bakers formed a guild with rules on loaf weight. A loaf is now a fair loaf.`, per(){ G.trust+=.05; G.res.food+=1; },
    lz:`<b>The baker's dozen.</b> From 1266 English law fixed the weight and price of bread. Bakers caught selling light loaves were punished, so many threw in a 13th loaf to be safe.`}]]},
 music:{src:['ind_music'], steps:[[{id:'troupe', n:`Travelling Troupe`, m:`The musicians formed a troupe and tour the neighbours.`, per(){ G.happy+=.15; G.res.money+=2; }}]]},
 paint:{src:['ind_paint'], steps:[[{id:'patrons', n:`Patrons' Workshop`, m:`Rich villagers now pay painters for portraits. The studio has apprentices.`, per(){ G.res.money+=2; G.elite+=.05; }}]]},
 tinker:{src:['ind_tinker'], steps:[[{id:'inventors', gm:1, n:`Inventors' Workshop`, m:`The tinkerers built a workshop. Their gadgets make everyone a little faster.`}]]},
 weave:{src:['ind_weave'], steps:[[{id:'factory', n:`Cloth Factory`, m:`The weavers built a factory. Lots of cloth, long hours.`, per(){ G.res.money+=5; G.happy-=.1; }, once(){ laterG(240,'strike'); },
    lz:`<b>Factories and strikes.</b> Britain's first cotton mills, in the 1770s, ran 13-hour shifts, and many workers were children. Workers answered with unions and strikes, and won shorter hours step by step.`}]]},
 story:{src:['ind_story'], steps:[[{id:'paper', n:`Newspaper`, m:`The printers started a weekly newspaper. Now everyone reads the news. Is it true?`, per(){ G.trust+=.02; }, once(){ G.newsBoost=1; }}]]},
};
const GOPT={}; for(const [k,c] of Object.entries(GROW)) c.steps.forEach(st=>st.forEach(o=>{ o.key=k; GOPT[o.id]=o; }));
const GCOL=['#e0524d','#f4c542','#4aa0b0','#9a5ad0','#6cc070','#e08a3a','#c9a0f0','#4f9a3a'];
function guildSpot(src,mount){ if(mount){ for(let i=0;i<12;i++){ const f=mountFoot(src.ty); if(!f) break; for(let d=1;d<4;d++){ const x=f[0]-d, y=f[1]; if(canPlace('guild',x,y)&&!nearAnyBld(x,y)) return [x,y]; } } }
  for(let r=1;r<=6;r++){ const c=[]; for(let y=src.ty-r;y<=src.ty+src.h+r-1;y++) for(let x=src.tx-r;x<=src.tx+src.w+r-1;x++) c.push([x,y]); c.sort(()=>Math.random()-.5);
    for(const [x,y] of c) if(canPlace('guild',x,y)&&!nearAnyBld(x,y)) return [x,y]; } return null; }
function growTick(t){ G.grow=G.grow||{};
  for(const [k,c] of Object.entries(GROW)){ const srcs=G.ents.filter(b=>b.kind==='bld'&&b.owner==='p'&&b.built>=1&&c.src.includes(b.type)); if(!srcs.length) continue;
    const g=G.grow[k]||(G.grow[k]={pts:0,lvl:0,picks:[]}); if(g.lvl>=c.steps.length) continue;
    g.pts+=Math.min(3,srcs.length)*(.6+(typeof comfort==='function'?comfort():.5)*.6);
    const need=70*Math.pow(g.lvl+1,1.35); if(g.pts<need) continue;
    const opts=c.steps[g.lvl].filter(o=>(o.age||1)<=G.age); if(!opts.length) continue;
    const o=pick(opts); g.pts=0; g.lvl++; g.picks.push(o.id); const src=pick(srcs);
    if(!o.nob){ const s=guildSpot(src,o.mount); if(s){ const b=addBld('guild',s[0],s[1],'p',1); b.gid=o.id; b.gcol=GCOL[(Object.keys(GOPT).indexOf(o.id))%GCOL.length]; } }
    if(o.once) o.once();
    growCard(`Your village grew something`,o.n,`grew out of your ${BLD[src.type].name}`,o.m); gLog(`New, built by villagers: ${o.n}. ${o.m}`); flashText&&flashText(o.n);
    if(o.lz) setTimeout(()=>{ if(G&&!G.over) lessonOnce('gr_'+o.id,o.lz); },9500);
    lessonOnce('incent',`<b>Incentives.</b> You didn't build that. When you put up a building for a trade, you make that trade pay, and people pile in. Over time they grow it in their own direction: sometimes better than you planned, sometimes worse. Economists call this responding to incentives.`); }
  if(t%10===0) for(const g of Object.values(G.grow)) for(const id of g.picks){ const o=GOPT[id]; if(o&&o.per&&!(G.soldG||{})[id]) o.per(); } }
const GLATER={
  bubble(){ G.res.money=Math.max(0,G.res.money-150); G.happy-=6; G.trust-=5; banner(`The trading company's shares crashed. People who bought at the top lost their savings.`); gLog(`The trading company's share bubble burst.`); },
  templars(){ G.templarsGone=1; G.res.money=Math.max(0,G.res.money-100); G.trust-=8; banner(`The ruler seized the Knights' Bank to pay his debts. The deposits are gone.`); gLog(`The Knights' Bank was seized.`); },
  bankrun(){ if(Math.random()<.5) return; G.bankRun=1; G.res.money=Math.max(0,G.res.money-100); G.trust-=6; banner(`A rumour started a run on the Merchant Bank. It closed its doors.`); gLog(`A run on the Merchant Bank.`);
    lessonOnce('bankrun2',`<b>Bank runs.</b> A bank lends out most of what it holds. If everyone wants their money back at once, it can't pay, even if it's sound. The rumour makes itself true.`); },
  strike(){ const vs=freeV().slice(0,3); for(const u of vs){ u.state='strike'; u.strikeT=40; } if(vs.length){ say(vs[0],`Twelve hours is enough! We want ten.`,5000); banner(`The factory workers went on strike for shorter hours.`); G.res.money=Math.max(0,G.res.money-30); } },
  bridgeRetry(){ if(!G.bridgeJob&&!(G.bridges||[]).length) startBridge(true); },
};
const _gatherRateGr=gatherRate; gatherRate=function(){ let m=1; for(const g of Object.values(G.grow||{})) for(const id of g.picks) if(GOPT[id]&&GOPT[id].gm) m+=.08; return _gatherRateGr()*m; };

/* ---------- 5. tempers: greedy, devout, rebellious ---------- */
const TEMPER={greedy:`Greedy`, orthodox:`Devout`, rebel:`Rebellious`};
function temperOf(u){ if(u.temper===undefined){ const r=Math.random(); u.temper=r<.15?'greedy':r<.29?'orthodox':r<.42?'rebel':null; } return u.temper; }
const _personaGr=persona; persona=function(u){ const r=_personaGr(u); temperOf(u); return r; };
function startSteal(v){ const tc=tcP(); if(!tc) return false; v.prevJob={target:v.target}; v.state='steal'; v.target=null; v.job=null; v.stealT=0; goTo(v,nearRect(tc)); return true; }
const ACTS={
 greedy:[
  {c:()=>G.res.money>40, f(u){ const n=10+Math.floor(Math.random()*20); G.res.money-=n; u.sav=(u.sav||0)+n; G.elite+=1; say(u,pick([`A small fee for my trouble.`,`Nobody counts the small coins.`]),3500); toast(`${u.name} quietly kept ${n} coins from the treasury.`); }},
  {c:()=>myVillagers().length>=5&&(G.bondLaw!=='cancelled'&&G.bondLaw!=='banned'||Math.random()<.3), f(u){ const d=pick(myVillagers().filter(v=>v!==u&&!v.owe&&!v.bonded&&v.temper!=='greedy')); if(!d) return false; const amt=20+Math.floor(Math.random()*20);
    d.owe={to:u.id,amt:Math.round(amt*1.5),due:G.t+150}; say(u,`I'll lend you ${amt}. You'll pay back ${Math.round(amt*1.5)} at harvest.`,4500); toast(`${u.name} lent ${amt} to ${d.name}, to be paid back with interest.`); gLog(`${u.name} lent ${amt} to ${d.name} at 50% interest.`);
    lessonOnce('usury',`<b>Interest.</b> A lender wants back more than they lent: that extra is interest, the price of waiting and of the risk of not being paid. Hammurabi's laws, nearly 4,000 years ago, already capped it. When the borrower can't pay, things can turn ugly.`); }},
  {c:()=>G.res.food>90, f(u){ G.res.food-=30; u.hoard=(u.hoard||0)+30; G.P*=1.03; say(u,`Buy grain cheap now, sell it dear in winter.`,4000); toast(`${u.name} bought up 30 food to sell later at a higher price. Prices rose a little.`); laterG(100,'unhoard'); }},
  {c:()=>G.res.money>25&&!!tcP(), f(u){ if(!startSteal(u)) return false; say(u,`Nobody will miss it.`,3000); }},
  {c:()=>G.age>=2&&!!G.actU&&!G.ents.some(b=>b.gid==='trading'&&b.gname===G.actU.name), f(u){ const tc=tcP(); if(!tc) return false; const s=guildSpot(tc); if(!s) return false; const b=addBld('guild',s[0],s[1],'p',1); b.gid='trading'; b.gname=u.name; b.gcol='#f4c542';
    toast(`${u.name} opened a private trading house without asking anyone.`); say(u,`My shop. My profit.`,4000); gLog(`${u.name} opened a trading house.`); }} ],
 orthodox:[
  {c:()=>true, f(u){ return sendTrek(u,'pray'); }},
  {c:()=>(G.purity??100)<95||(G.notes||0)>0||(G.debt||0)>0, f(u){ G.trust-=3; say(u,pick([`Our grandparents' coins were honest. These are not.`,`Debt is a chain. Mark my words.`]),5000); toast(`${u.name} is preaching against the new money. Trust fell.`); }},
  {c:()=>myVillagers().some(v=>v.owe), f(u){ const d=pick(myVillagers().filter(v=>v.owe)); const l=byId(d.owe.to); d.owe=null; say(u,`Charging interest is a sin. The debt is cancelled.`,5000); toast(`${u.name} shamed ${l?l.name:'a lender'} into cancelling ${d.name}'s debt.`);
    lessonOnce('usuryban',`<b>Banning interest.</b> For centuries the Church called lending at interest "usury" and banned it among Christians. Islamic law forbids interest (riba) to this day, so Islamic banks share profits instead of charging interest.`); }},
  {c:()=>!G.ents.some(b=>b.gid==='shrine'), f(u){ const tc=tcP(); if(!tc) return false; const s=guildSpot(tc); if(!s) return false; const b=addBld('guild',s[0],s[1],'p',1); b.gid='shrine'; b.gcol='#c9a0f0'; G.happy+=2; toast(`${u.name} built a little shrine. Nobody asked.`); }},
  {c:()=>myVillagers().some(v=>v.high), f(u){ G.happy-=2; say(u,`Smoke and giggling! Shameful.`,4000); toast(`${u.name} scolded the villagers who were high. The mood soured.`); }} ],
 rebel:[
  {c:()=>(G.taxRate??10)>=15||G.trust<55||G.happy<55, f(u){ const vs=[u,...freeV().filter(v=>v!==u).slice(0,2)]; for(const v of vs){ v.state='strike'; v.strikeT=30; } G.trust-=2; banner(`${u.name} is leading a protest at the town centre.`); say(u,pick([`We work, you take!`,`No more!`]),5000); }},
  {c:()=>myVillagers().some(v=>v.bonded), f(u){ const b=pick(myVillagers().filter(v=>v.bonded)); freeOne(b); say(u,`Nobody owns a person.`,5000); toast(`${u.name} broke ${b.name}'s chains and set them free.`); }},
  {c:()=>G.happy<55&&myVillagers().length>6, f(u){ makeOutlaw(u,`${u.name} had enough and ran off to live in the hills.`); }},
  {c:()=>G.res.money>20, f(u){ G.res.money-=15; say(u,`Taxes? Never heard of them.`,3500); toast(`${u.name} hid their earnings and paid no tax.`); }},
  {c:()=>true, f(u){ const b=pick(G.ents.filter(e=>e.kind==='bld'&&e.owner==='p'&&e.built>=1&&e.type!=='guild')); if(!b) return false; b.graf=1; G.elite-=1; say(u,`A little paint never hurt anyone.`,3500); toast(`${u.name} painted slogans on the ${BLD[b.type].name}.`); }} ]};
function temperTick(t){ if(G.age<2||t<150||t%28||Math.random()<.3) return; const vs=freeV().filter(u=>temperOf(u)); if(!vs.length) return;
  const u=pick(vs); G.actU=u; const pool=ACTS[u.temper].filter(a=>{ try{ return a.c(); }catch(e){ return false; } }); if(!pool.length) return;
  const a=pick(pool); if(a.f(u)!==false){ lessonOnce('temper',`<b>People have minds of their own.</b> Some villagers are greedy, some devout, some rebellious. You can't see what they'll do next, just like a real ruler. Rules and incentives shape what they do, but never fully control it.`); } gClamp(); }
function freeOne(v){ const l=typeof v.bonded==='number'?byId(v.bonded):null; v.bonded=null; v.owe=null; G.freed=(G.freed||0)+1; if(l) say(l,`That was my worker!`,3000); }
function freeAll(){ let n=0; for(const v of myVillagers()) if(v.bonded){ freeOne(v); n++; } for(const v of myVillagers()) v.owe=null; return n; }

/* ---------- 6. crime: killings, outlaws, jail ---------- */
function makeOutlaw(u,msg){ const f=mountFoot(Math.floor(u.y/T)); u.outlaw=true; u.state='outlaw'; u.olT=0; u.target=null; u.job=null; u.trek=null; if(f) goTo(u,{fn:(x,y)=>Math.abs(x-f[0])<=1&&Math.abs(y-f[1])<=1}); G.sel=G.sel.filter(id=>id!==u.id);
  if(msg) toast(msg); gLog(msg||`${u.name} became an outlaw.`); lessonOnce('outlaw',`<b>Outlaws.</b> "Outlaw" meant just that: someone outside the law's protection. Medieval forests and hills sheltered runaways, debtors and rebels, and stories like Robin Hood's made some of them heroes.`); }
function outlawUpdate(u,dt){ u.olT+=dt; u.anim+=dt*.3; if(u.path.length) moveAlong(u,dt);
  const g=G.ents.find(e=>e.kind==='unit'&&e.owner==='p'&&(e.type==='guard'||e.type==='archer')&&Math.hypot(e.x-u.x,e.y-u.y)<T*2.5);
  if(g){ u.outlaw=false; say(g,`Got you. Back to the village.`,3000); jail(u,60); toast(`Guards caught ${u.name} in the hills.`); return; }
  if(u.olT>300&&G.happy>60&&Math.random()<dt*.02){ u.outlaw=false; u.state='idle'; u.idleT=0; say(u,`Life's better in the village now. I'm coming home.`,4500); toast(`${u.name} came back from the hills.`); } }
function jail(u,sec){ const tc=tcP(); u.state='jail'; u.jailT=sec; u.outlaw=false; u.target=null; u.job=null; if(tc) goTo(u,nearRect(tc)); }
function crimeTick(t){ const outl=myVillagers().filter(u=>u.outlaw);
  if(outl.length&&t%50===0&&isNight()){ const n=Math.min(G.res.food,10*outl.length); G.res.food-=n; if(n) toast(`Outlaws came down from the hills at night and took ${Math.round(n)} food.`); }
  if(G.age<2||t<420||t%40||(G.killT&&G.t-G.killT<360)) return; const vs=myVillagers(); if(vs.length<6) return;
  const p=clamp((48-G.happy)/110,0,.3)+(vs.some(v=>v.owe&&G.t>v.owe.due-20)?.05:0); if(Math.random()>p) return;
  const ms=freeV().filter(u=>u.temper==='greedy'||u.temper==='rebel'); if(!ms.length) return; const m=pick(ms);
  const v=vs.filter(x=>x!==m&&!x.outlaw).sort((a,b)=>Math.hypot(a.x-m.x,a.y-m.y)-Math.hypot(b.x-m.x,b.y-m.y))[0]; if(!v) return;
  G.killT=G.t; m.state='murder'; m.victim=v.id; m.mT=0; m.why=m.temper==='greedy'?`over money`:`over an old grudge`; m.target=null; m.job=null; say(m,pick([`You'll pay for what you did.`,`This ends today.`]),3000); }
function murderUpdate(u,dt){ const v=byId(u.victim); u.mT+=dt; if(!v||v.hp<=0||u.mT>25){ u.state='idle'; u.idleT=0; return; }
  if(Math.hypot(v.x-u.x,v.y-u.y)<T*1.1){ doKill(u,v); return; }
  u.rp=(u.rp||0)+dt; if(!u.path.length||u.rp>2.5){ u.rp=0; const vx=Math.floor(v.x/T), vy=Math.floor(v.y/T); goTo(u,{fn:(x,y)=>Math.abs(x-vx)<=1&&Math.abs(y-vy)<=1}); } moveAlong(u,dt); }
function doKill(m,v){ const vn=v.name||`a villager`; v.hp=0; killUnit(v); G.crimes=(G.crimes||0)+1; G.kills=(G.kills||0)+1; G.trust-=6; G.happy-=6; gClamp();
  G.lastKill={m:m.name,v:vn,why:m.why}; banner(`${m.name} killed ${vn} ${m.why}.`); gLog(`${m.name} killed ${vn} ${m.why}.`);
  const guard=G.ents.find(e=>e.kind==='unit'&&e.owner==='p'&&(e.type==='guard'||e.type==='archer')&&Math.hypot(e.x-m.x,e.y-m.y)<T*8);
  const law=G.lawKill;
  if(!law){ if(guard){ jail(m,120); toast(`Guards seized ${m.name}.`); } else makeOutlaw(m,`${m.name} fled to the mountains.`); queueStory('killing'); return; }
  if(law==='wergild'){ m.state='idle'; m.idleT=0; G.happy+=3; toast(`${m.name}'s family paid blood money to ${vn}'s family. The feud is settled.`); }
  else if(law==='court'){ jail(m,150); G.res.money=Math.max(0,G.res.money-20); toast(`${m.name} was tried by the judges and jailed.`); }
  else makeOutlaw(m,`${m.name} was exiled to the mountains.`); }
const STORY_KILL={ id:'killing', age:[1,2,3,4,5,6], need:()=>false, title:`A killing in the village`, watch:['happy','trust','coins'],
  scene:()=>`${(G.lastKill||{}).m||V(0)} killed ${(G.lastKill||{}).v||V(1)} ${(G.lastKill||{}).why||''}. The family wants justice, and the village has no law for this yet. What will the law be from now on?`,
  choices:[ {l:`Blood money: the killer's family pays the victim's`, s:`A price on a life.`, fx(){ G.lawKill='wergild'; G.happy+=2; }, out:()=>`From now on, killers' families pay. Feuds end quickly, but people whisper that the rich can buy their way out.`},
   {l:`Judges and a trial`, s:`Judges must be paid.`, fx(){ G.lawKill='court'; G.trust+=6; const tc=tcP(); if(tc){ const s=guildSpot(tc); if(s){ const b=addBld('guild',s[0],s[1],'p',1); b.gid='court'; b.gcol='#8a8fa3'; } } }, out:()=>`Elders will hear every case, and killers will be jailed. It costs money, but people feel safer.`},
   {l:`Exile them to the mountains`, s:`Cheap. The hills fill with outlaws.`, fx(){ G.lawKill='exile'; G.happy+=1; }, out:()=>`Killers are sent up the mountain. The village is calmer, but the hills shelter outlaws who come down at night.`} ],
  plain:`Before police and prisons, many societies settled killings with money. Anglo-Saxon England set a "wergild", a man-price, paid by the killer's family to the victim's. A noble's wergild was six times a farmer's. Courts and judges came later, so that justice wouldn't depend on how rich you were.`,
  like:`Like a fine for breaking something, except the thing was a person, and the price depended on who they were.`,
  q:`What was a wergild?`, opts:[`A tax on weapons`,`A price paid to a victim's family for a killing`,`A prison for killers`], a:1,
  why:[`No: it was paid after a killing, to the family.`,`Right. Money settled the feud instead of more killing.`,`Prisons came much later. Wergild was a payment.`],
  idea:`Money once settled feuds`, remember:`A wergild put a price on a life, and the price was higher for the rich.` };

/* ---------- 7. slavery: through debt and war ---------- */
function enslave(v,by,how){ v.bonded=by?by.id:'village'; v.bondT=G.t; v.owe=null; G.bondN=(G.bondN||0)+1;
  G.lastBond={v:v.name,l:by?by.name:`the village`,how}; say(v,pick([`I can't pay. So now I'm theirs.`,`Chains. For a debt.`]),4500);
  toast(how==='war'?`A captured raider was put to work as a slave.`:`${v.name} couldn't repay ${by?by.name:'the debt'} and is now enslaved for debt.`); gLog(how==='war'?`A captured raider was enslaved.`:`${v.name} was enslaved for an unpaid debt to ${by?by.name:'a lender'}.`);
  if(!G.bondLaw) queueStory('bondage'); }
function bondTick(t){ if(t%5) return; const vs=myVillagers();
  for(const d of vs) if(d.owe&&G.t>=d.owe.due){ const l=byId(d.owe.to); if(!l||l.hp<=0){ d.owe=null; continue; }
    const pchance=.4+Math.min(.3,(d.sav||0)/120)+(G.happy-50)/200;
    if(Math.random()<pchance){ say(d,`Paid back every coin. Never again.`,3500); l.sav=(l.sav||0)+d.owe.amt; G.elite+=.5; d.owe=null; }
    else if(G.bondLaw==='cancelled'||G.bondLaw==='banned'){ say(l,`The law says I can't take them for a debt. Robbery!`,4000); d.owe=null; }
    else enslave(d,l,'debt'); }
  const bonded=vs.filter(v=>v.bonded); if(!bonded.length) return;
  G.happy-=.12*bonded.length; G.elite+=.04*bonded.length; for(const b of bonded){ const l=typeof b.bonded==='number'?byId(b.bonded):null; if(l) l.sav=(l.sav||0)+2; else if(b.bonded==='village') G.res.food+=1; }
  if(t%30===0) for(const b of bonded) if(Math.random()<.05&&b.state!=='trek'){ b.bonded=null; makeOutlaw(b,`${b.name} escaped from slavery and fled to the hills.`); break; }
  if(t%60===0&&G.bondLaw==='allowed'&&bonded.length>=3&&Math.random()<.2){ const rs=[...bonded,...vs.filter(v=>v.temper==='rebel')]; for(const r of rs){ if(!GBUSY.has(r.state)){ r.state='strike'; r.strikeT=45; } }
    const bl=pick(G.ents.filter(e=>e.kind==='bld'&&e.owner==='p'&&e.built>=1)); if(bl) bl.hp=Math.max(1,bl.hp-bl.maxhp*.3); G.trust-=5; banner(`The enslaved have risen up! They've stopped work and set a fire.`);
    lessonOnce('spartacus',`<b>Revolts.</b> In 73 BC an enslaved gladiator named Spartacus led a revolt that grew to tens of thousands of people and beat Roman armies for two years. In 1791 the enslaved people of Haiti rose up and won their country's independence. People never accepted being owned.`); }
  gClamp(); }
const _killGr=killUnit; killUnit=function(e){
  if(e.kind==='unit'&&e.type==='raider'&&e.owner==='enemy'&&e.hp<=0&&G.ents.some(b=>b.type==='barracks'&&b.owner==='p'&&b.built>=1)&&G.bondLaw!=='cancelled'&&G.bondLaw!=='banned'&&popUsed()<popCap()&&Math.random()<.15){
    const v=addUnit('villager',e.x,e.y,'p'); persona(v); v.born=G.t-200; enslave(v,null,'war');
    lessonOnce('captives',`<b>War captives.</b> In the ancient world the biggest source of slaves was war: armies took captives and sold them. Rome's markets were filled after every conquest.`); }
  return _killGr(e); };
const STORY_BOND={ id:'bondage', age:[1,2,3,4,5,6], need:()=>false, title:`Slavery comes to the village`, watch:['happy','trust','coins'],
  scene:()=>(G.lastBond||{}).how==='war'?`Your soldiers captured a raider. Instead of letting them go, the village has put them to work in chains, for nothing. Some say captives always worked for the winners. Others are ashamed.`:`${(G.lastBond||{}).v||V(0)} borrowed from ${(G.lastBond||{}).l||V(1)} and couldn't pay it back. Now ${(G.lastBond||{}).v||V(0)} must work for ${(G.lastBond||{}).l||V(1)} for nothing until the debt is paid, which may be never. "A debt is a debt," says the lender.`,
  choices:[ {l:`A debt is a debt. Allow it.`, s:`The lenders get richer.`, fx(){ G.bondLaw='allowed'; G.elite+=8; G.trust-=4; }, out:()=>`Lending goes on, and more people who can't pay end up enslaved. The lenders grow rich. The enslaved don't forget.`},
   {l:`Cancel all debts and free them, like Solon`, s:`Lenders lose their money.`, fx(){ G.bondLaw='cancelled'; freeAll(); G.elite-=10; G.happy+=8; G.trust+=4; }, out:()=>`Every debt is wiped out, and nobody can be enslaved for debt again. The poor cheer. The lenders are furious, and lend more carefully now.`},
   {l:`Ban it and pay the owners`, s:`Costs 30 for each person freed.`, fx(){ G.bondLaw='banned'; const n=freeAll(); G.res.money=Math.max(0,G.res.money-30*Math.max(1,n)); G.happy+=5; G.trust+=5; }, out:()=>`Everyone is freed. The treasury paid the owners, and gave nothing to the people who had been enslaved.`} ],
  plain:`For most of history slavery was common, and two of its biggest sources were war and debt. In 594 BC Solon, ruling Athens, cancelled debts and banned enslaving people for debt. When Britain abolished slavery in 1833, it paid £20 million to the slave owners and nothing to the people who had been enslaved. The loan raised to pay for it was only paid off in 2015.`,
  like:`Like a loan where, if you can't pay, the lender owns you instead of your house.`,
  q:`Why did debt so often lead to slavery in the ancient world?`, opts:[`Enslaved people were paid well`,`Someone who couldn't pay could be forced to work off the debt, often forever`,`Debts were illegal`], a:1,
  why:[`Enslaved people weren't paid. That's what made it slavery.`,`Right. That's why debt cancellations like Solon's mattered so much.`,`Debts were legal and common, and that was the danger.`],
  idea:`Debt and freedom`, remember:`Debt that can't be repaid has cost people their freedom. Laws like Solon's protected them.` };
STORIES.push(STORY_KILL,STORY_BOND);
function storyQTick(){ if(!G.storyQ||!G.storyQ.length||!$('#modal').hidden||G.over) return; const id=G.storyQ.shift(); const s=STORIES.find(x=>x.id===id); if(s&&!(G.storyDone||{})[id]) playStory(s); }

/* ---------- 8. a bigger map ---------- */
function mmResize(){ try{ mm.width=MW*2; mm.height=MH*2; mm.style.aspectRatio=`${MW}/${MH}`; }catch(e){} }
function landNoise(x,y){ const n=Math.sin(x*.3)+Math.cos(y*.27)+Math.sin((x+y)*.15); return n>1.4?4:0; }
function blob(cx0,cy0,rx,ry,tile,rim){ for(let y=cy0-ry-1;y<=cy0+ry+1;y++) for(let x=cx0-rx-1;x<=cx0+rx+1;x++){ if(x<1||y<5||x>=MW-1||y>=MH-1) continue; const d=((x-cx0)/rx)**2+((y-cy0)/ry)**2; if(d<=1) G.tiles[y*MW+x]=tile; else if(rim!=null&&d<=1.6&&G.tiles[y*MW+x]!==tile) G.tiles[y*MW+x]=rim; } }
function seedLand(x0,y0,x1,y1){ const ok=(x,y)=>x>x0&&y>y0&&x<x1&&y<y1&&passable(x,y)&&!G.ents.some(e=>(e.kind==='res'||e.kind==='bld')&&Math.abs(e.tx-x)<=1&&Math.abs(e.ty-y)<=1);
  let trees=0; const forest=(cx0,cy0,n)=>{ for(let i=0;i<n;i++){ const x=cx0+Math.round((Math.random()-.5)*9), y=cy0+Math.round((Math.random()-.5)*6); if(ok(x,y)){ addRes('wood',x,y,100); trees++; } } };
  return {forest,ok,trees:()=>trees}; }
function expandSouth(){ const oH=MH, nH=MH+16; const nt=new Uint8Array(MW*nH); nt.set(G.tiles); for(let y=oH;y<nH;y++) for(let x=0;x<MW;x++) nt[y*MW+x]=landNoise(x,y); MH=nH; G.tiles=nt;
  let rx=-1; for(let x=36;x<56;x++) if(G.tiles[(oH-1)*MW+x]===1){ rx=x; break; } if(rx<0) rx=44;
  for(let y=oH;y<MH;y++){ rx+=Math.random()<.35?(Math.random()<.5?-1:1):0; rx=clamp(rx,40,50); for(let k=0;k<3;k++) G.tiles[y*MW+rx+k]=1; G.tiles[y*MW+rx-1]=2; G.tiles[y*MW+rx+3]=2; if(y===oH+7) for(let k=0;k<3;k++) G.tiles[y*MW+rx+k]=2; }
  const end=G.mapE?69:MW; for(let y=oH;y<MH;y++) for(let x=ridgeEdge(y);x<end;x++) if(G.tiles[y*MW+x]!==1) G.tiles[y*MW+x]=MT;
  if(G.mapE) for(let y=oH;y<MH;y++) for(let x=69;x<MW;x++) G.tiles[y*MW+x]=landNoise(x,y);
  blob(14,oH+9,5,3,1,2); rebuildOcc();
  const cy=oH+10; let x=50; while(x<MW-1&&!isMount(x,cy)) x++; if(x<MW-1){ G.tiles[cy*MW+x]=CAVE; G.caves=G.caves||[]; G.caves.push([x,cy]); } rebuildOcc();
  const S=seedLand(0,oH-1,MW,MH); S.forest(28,oH+6,18); S.forest(6,oH+12,16); S.forest(34,oH+13,14); S.forest(53,oH+4,10);
  for(const [a,b] of [[22,oH+4],[23,oH+5],[22,oH+6],[24,oH+4]]) if(S.ok(a,b)) addRes('food',a,b,80);
  for(const [a,b] of [[30,oH+10],[31,oH+10],[30,oH+11]]) if(S.ok(a,b)) addRes('metal',a,b,300);
  let fs=0; for(let y=oH;y<MH-1;y++) for(let x=1;x<MW-1;x++) if(G.tiles[y*MW+x]===1&&(y%3===0)&&!occ[y*MW+x]&&(passable(x-1,y)||passable(x+1,y))&&fs<6){ const f=addRes('food',x,y,60); f.fish=true; f.max=60; fs++; }
  G.fish0=(G.fish0||0)+fs; G.forest0=(G.forest0||0)+S.trees(); G.mapS=1; }
function expandEast(){ const oW=MW, nW=MW+24; const nt=new Uint8Array(nW*MH);
  for(let y=0;y<MH;y++){ for(let x=0;x<oW;x++) nt[y*nW+x]=G.tiles[y*oW+x]; for(let x=oW;x<nW;x++) nt[y*nW+x]= y<2?1: y<4?2: x<69?MT: landNoise(x,y); }
  MW=nW; G.tiles=nt; G.passes=[];
  for(const py of [18,19,32,33]) if(py<MH-2) for(let x=ridgeEdge(py)-1;x<70;x++){ if(G.tiles[py*MW+x]===CAVE) continue; if(G.tiles[py*MW+x]===MT){ G.tiles[py*MW+x]=5; G.passes.push(py*MW+x); } }
  blob(80,25,4,3,1,2); if(MH>50) blob(76,MH-9,3,2,1,2); rebuildOcc();
  const S=seedLand(69,4,MW,MH); S.forest(74,12,20); S.forest(83,36,18); S.forest(77,31,14); S.forest(84,10,12); if(MH>50) S.forest(80,MH-5,14);
  for(const [a,b] of [[84,17],[85,17],[84,18],[85,18]]) if(S.ok(a,b)){ const m=addRes('metal',a,b,400); m.rich=true; }
  for(const [a,b] of [[73,22],[74,23],[73,24]]) if(S.ok(a,b)) addRes('food',a,b,80);
  G.forest0=(G.forest0||0)+S.trees(); G.mapE=1; }
function afterExpand(){ G.mw=MW; G.mh=MH; rebuildOcc(); tileCache=null; if(typeof WX!=='undefined'&&WX) WX.dmap=null; mmResize(); }
function mapTick(){ const n=popUsed();
  if(!G.mapS&&n>=18){ expandSouth(); afterExpand(); banner(`Scouts found new land to the south: a lake, forests and a new cave.`); toast(`The map grew. Right-drag the map down to see the new land.`); gLog(`Scouts found new land to the south.`);
    lessonOnce('frontier',`<b>Room to grow.</b> When a village outgrows its land, people push out to the frontier. New land means new farms, forests and ore, and often trouble with whoever was there first. Cheap land on the American frontier kept wages high: workers could always leave and farm for themselves.`); }
  else if(G.mapS&&!G.mapE&&n>=30){ expandEast(); afterExpand(); banner(`Scouts found passes through the mountains, and a far valley beyond.`); toast(`The map grew east. A rich gold seam lies in the far valley.`); gLog(`Scouts found a valley beyond the mountains.`); } }
const _newGameGr=newGame; newGame=function(...a){ MW=64; MH=48; const r=_newGameGr(...a); mmResize(); return r; };
const _loadGr=load; load=function(...a){ try{ const s=JSON.parse(localStorage.getItem('openledger-save')); MW=(s&&s.mw)||64; MH=(s&&s.mh)||48; }catch(e){ MW=64; MH=48; } const r=_loadGr(...a); mmResize(); tileCache=null; return r; };
if(typeof backToPortal==='function'){ const _btpGr=backToPortal; backToPortal=function(...a){ try{ const s=JSON.parse(G.portalSave); MW=s.mw||64; MH=s.mh||48; }catch(e){} const r=_btpGr(...a); mmResize(); tileCache=null; return r; }; }

/* ---------- 9. hooks: ticks, units, orders, panel, drawing ---------- */
const _econGr=econTick; econTick=function(){ _econGr(); if(!G||G.over) return; const t=G.t|0;
  forestTick(t); boatsTick(t); bridgeTick(); growTick(t); temperTick(t); crimeTick(t); bondTick(t); mapTick(); storyQTick();
  if(t%70===0&&t>200){ const tk=myVillagers().filter(u=>u.state==='trek').length; if(tk<2&&myVillagers().length>=6){ const u=pick(freeV()); if(u){ const why=u.temper==='orthodox'||(G.monks&&Math.random()<.4)?'pray':pick(['prospect','herd','prospect']); sendTrek(u,why); } } }
  if(G.glater&&G.glater.length){ const due=G.glater.filter(l=>l.t<=G.t); G.glater=G.glater.filter(l=>l.t>G.t); for(const l of due){ if(l.k==='unhoard'){ const h=myVillagers().find(v=>v.hoard>0); if(h){ G.res.food+=h.hoard; h.sav=(h.sav||0)+h.hoard*.6; h.hoard=0; say(h,`Grain for sale! Prices have gone up, sorry.`,3500); } continue; } GLATER[l.k]&&GLATER[l.k](); } }
  gClamp(); };
const _updGr=updateUnit; updateUnit=function(u,dt){ if(u.kind==='unit'&&u.owner==='p'&&u.type==='villager'){
    if(u.state==='trek') return trekUpdate(u,dt);
    if(u.state==='bridge') return bridgeUpdate(u,dt);
    if(u.state==='outlaw') return outlawUpdate(u,dt);
    if(u.state==='murder') return murderUpdate(u,dt);
    if(u.state==='jail'){ u.jailT-=dt; if(u.path.length) moveAlong(u,dt); if(u.jailT<=0){ u.state='idle'; u.idleT=0; } return; }
    if(u.state==='strike'){ u.strikeT-=dt; u.anim+=dt*2; if(u.strikeT<=0){ u.state='idle'; u.idleT=0; } return; } }
  return _updGr(u,dt); };
const _cmdGr=command; command=function(units,target,tx,ty){ const ok=[];
  for(const u of units){ if(u.outlaw){ say(u,`I'm not coming back. Send guards if you dare.`,3000); continue; } if(u.state==='jail'){ say(u,`I'm locked up.`,2000); continue; }
    if(u.state==='strike'){ say(u,`We're on strike!`,2000); continue; } if(u.state==='murder') continue;
    if(u.state==='trek'||u.state==='bridge'){ u.trek=null; if(u.state==='bridge') u.bAt=false; u.state='idle'; }
    if(u.type==='villager'&&temperOf(u)==='rebel'&&Math.random()<.12){ say(u,pick([`Make me.`,`Do it yourself.`,`Why should I?`]),2500); continue; }
    ok.push(u); }
  if(!ok.length) return; return _cmdGr(ok,target,tx,ty); };
const _rpGr=refreshPanel; refreshPanel=function(force){ _rpGr(force); try{ grPanel(); }catch(e){} };
function grPanel(){ if(!G) return; const s=G.sel.map(byId).filter(Boolean); const pi=$('#panel .pi'); if(!pi||!s.length) return; const u=s[0];
  const add=(t,cls='gr-i')=>{ const p=document.createElement('p'); p.className=cls; p.textContent=t; pi.appendChild(p); };
  if(u.kind==='unit'&&u.type==='villager'&&s.length===1&&!pi.querySelector('.gr-i')){ const tm=temperOf(u);
    if(tm) add(`Temper: ${TEMPER[tm]}. You can't tell what they'll do.`);
    if(u.bonded){ const l=typeof u.bonded==='number'?byId(u.bonded):null; add(l?`Enslaved for debt to ${l.name}. Works for nothing.`:`A war captive, enslaved by the village.`); }
    else if(u.owe){ const l=byId(u.owe.to); add(`Owes ${u.owe.amt} to ${l?l.name:'a lender'}.`); }
    if(u.outlaw) add(`An outlaw, living in the hills. Send guards to bring them back.`); if(u.state==='jail') add(`In jail.`); if(u.state==='strike') add(`On strike.`); if(u.state==='trek') add(`Up the mountain.`); }
  if(u.kind==='bld'&&u.type==='guild'&&!pi.querySelector('.gr-i')){ const o=GOPT[u.gid]; const nm=u.gid==='trading'?`${u.gname}'s Trading House`:u.gid==='shrine'?`Wayside Shrine`:u.gid==='court'?`Court of Judges`:o?o.n:`Workshop`;
    const ds=u.gid==='trading'?`Opened by a greedy villager. Profits go to the owner.`:u.gid==='shrine'?`Built by a devout villager. Nobody asked them to.`:u.gid==='court'?`Elders try those accused of killing.`:o?o.m:``;
    pi.innerHTML=''; const b=document.createElement('b'); b.textContent=nm; pi.appendChild(b); add(ds); add(`Built by your villagers, not by you.`,'gr-i'); }
  const acts=$('#panel .acts'); if(acts&&u.kind==='unit'&&s.some(x=>x.type==='villager'&&x.owner==='p')&&!acts.querySelector('[data-gr]')){
    const mk=(k,l,sub)=>{ const bt=document.createElement('button'); bt.className='act'; bt.dataset.gr=k; bt.innerHTML=`<b>${l}</b><small>${sub}</small>`; acts.prepend(bt); return bt; };
    mk('mount',`Send to the mountain`,`Prospect for ore. Risky.`).onclick=()=>{ let n=0; for(const v of selUnits().filter(x=>x.type==='villager').slice(0,4)) if(sendTrek(v,'expedition')) n++; if(!n) toast(`They can't find a way up.`); refreshPanel(true); };
    mk('plant',`Plant trees`,`Free. Saplings grow in a minute.`).onclick=()=>{ plantOrder(selUnits().filter(x=>x.type==='villager')); refreshPanel(true); }; } }
const _bldSpriteGr=bldSprite; bldSprite=function(b){ if(b.type!=='canoe'&&b.type!=='guild') return _bldSpriteGr(b); if(b.built<1&&b.type==='canoe') return _bldSpriteGr(b);
  const lvl=G.boatLvl||0, k=b.type==='canoe'?'canoe|'+lvl:'guild|'+(b.gcol||'#e0a050')+'|'+(b.gid==='shrine'?1:b.gid==='court'?2:0); if(bldCache[k]) return bldCache[k];
  const W=BLD[b.type].w*T, H=BLD[b.type].h*T+12, c=document.createElement('canvas'); c.width=W; c.height=H; const x=c.getContext('2d'); const R=(a,b2,w,h,col)=>{ x.fillStyle=col; x.fillRect(a,b2,w,h); };
  if(b.type==='canoe'){ R(1,H-4,W-2,4,'rgba(0,0,0,.25)'); for(const px of [3,W-5]) R(px,H-22,2,19,'#5a3a22'); for(let i=0;i<7;i++) R(1+i,H-28+i,W-2-i*2,1,i%2?'#c9a24a':'#a8822e'); R(1,H-22,W-2,2,'#7a5a2a');
    R(6,H-10,2,6,'#6a4a2a'); R(W-8,H-10,2,6,'#6a4a2a'); R(4,H-12,W-8,3,'#5a3a22'); R(5,H-12,W-10,1,'#a8683e'); R(8,H-6,3,1,'#d8c49a'); R(14,H-5,2,1,'#d8c49a'); R(20,H-6,2,1,'#d8c49a');
    if(lvl>=1){ for(let i=0;i<4;i++) R(18+i*3,H-19,1,6,'#8a5a3a'); R(17,H-14,12,1,'#8a5a3a'); }
    if(lvl>=2){ R(W-4,H-40,2,38,'#3a2414'); R(W-16,H-40,13,2,'#3a2414'); R(W-15,H-38,1,8,'#c9b47a'); R(W-16,H-30,3,3,'#6a4a2a'); R(8,H-34,1,14,'#3a2414'); R(4,H-32,9,5,'#f0e7cd'); } }
  else { const col=b.gcol||'#e0a050'; R(1,H-3,W-2,3,'rgba(0,0,0,.25)'); R(2,H-14,W-4,11,'#7a4a2a'); R(3,H-13,W-6,9,'#c48a5a'); for(let i=0;i<6;i++) R(1+i,H-20+i,W-2-i*2,1,i===5?'#3a2414':col); R(6,H-9,3,6,'#2a1408');
    R(W-4,H-12,1,4,'#3a2414'); R(W-7,H-9,4,3,col); R(W-6,H-8,2,1,'#f4c542');
    if(b.gid==='shrine'){ R(7,H-25,2,6,'#f4c542'); R(5,H-23,6,2,'#f4c542'); } if(b.gid==='court'){ R(3,H-14,1,11,'#e0e0e0'); R(W-4,H-14,1,11,'#e0e0e0'); R(7,H-24,2,2,'#e0e0e0'); } }
  bldCache[k]=c; return c; };
const _buildTilesGr=buildTiles; buildTiles=function(){ _buildTilesGr(); if(!G||!tileCache) return; const x=tileCache.getContext('2d'); const pass=new Set(G.passes||[]);
  for(let i=0;i<G.tiles.length;i++){ const t=G.tiles[i]; if(t!==BRIDGE&&!pass.has(i)) continue; const X=(i%MW)*T, Y=Math.floor(i/MW)*T;
    if(t===BRIDGE){ x.fillStyle='#2b5f8f'; x.fillRect(X,Y,T,T); x.fillStyle='#8a5a32'; x.fillRect(X,Y+2,T,12); for(let k=0;k<T;k+=4){ x.fillStyle=k%8?'#a8703e':'#9a6236'; x.fillRect(X+k,Y+3,3,10); } x.fillStyle='#4a2c16'; x.fillRect(X,Y+1,T,2); x.fillRect(X,Y+13,T,2); x.fillRect(X+1,Y,2,3); x.fillRect(X+1,Y+12,2,3); }
    else { x.fillStyle='#9a8466'; x.fillRect(X,Y,T,T); x.fillStyle='#857055'; x.fillRect(X+((i*5)%11),Y+((i*7)%11),3,2); x.fillStyle='#6a5a48'; x.fillRect(X+((i*3)%13),Y+((i*11)%13),2,2); } } };
const _drawUnitGr=drawUnit; drawUnit=function(u){ _drawUnitGr(u); if(u.kind!=='unit'||u.owner!=='p') return; const X=Math.round(u.x), Y=Math.round(u.y); const R=(a,b,w,h,col)=>{ cx.fillStyle=col; cx.fillRect(a,b,w,h); };
  if(u.bonded){ R(X-3,Y+4,7,1,'#9aa3b4'); R(X-3,Y+3,1,2,'#cfd3da'); R(X+3,Y+3,1,2,'#cfd3da'); }
  if(u.state==='jail'){ for(const d of [-5,-2,1,4]) R(X+d,Y-10,1,15,'#3a3f48'); R(X-6,Y-10,12,1,'#3a3f48'); }
  if(u.outlaw){ R(X-2,Y-8,5,2,'#1a1424'); }
  if(u.state==='strike'){ R(X+4,Y-16,1,10,'#5a3a22'); R(X+2,Y-19,8,5,'#f0e7cd'); R(X+3,Y-17,6,1,'#e0524d'); }
  if(u.state==='bridge'&&u.bAt){ const p=Math.floor(G.t*6)%2; R(X+3,Y-6+p*2,3,2,'#8a8fa3'); R(X+4,Y-4+p*2,1,4,'#6a4a2a'); }
  if(u.state==='murder'){ R(X+3,Y-3,4,1,'#cfd3da'); } };
const _renderGr=render; render=function(){ _renderGr(); if(!G||!G.boats||!G.boats.length) return; boatsMove(); const cam=G.cam;
  for(const b of G.boats){ const X=Math.round(b.x-(cam.x|0)), Y=Math.round(b.y-(cam.y|0)); if(X<-20||Y<-20||X>VW+20||Y>VH+20) continue; drawBoat(b,X,Y); } };
