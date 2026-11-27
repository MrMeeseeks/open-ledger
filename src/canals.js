/* ===================== CANALS, LEVEES, AND HOUSES THAT FALL IN FLOODS =====================
   Canal Works is a new industry: engineers dig canals (they drain floodwater and irrigate fields)
   and raise levees (they hold the river back). A flood that reaches a house brings it down. */
BLD.canalworks={name:`Canal Works`, age:2, w:2, h:2, hp:300, time:20, cost:{wood:150, metal:30}, icon:'store', desc:`Engineers who dig canals and raise levees. Unlocks Canals and Levees.`,
  lesson:`<b>Canals and the first states.</b> Some 6,000 years ago farmers in Sumer dug canals from the Tigris and Euphrates to water their fields and tame floods. Big canals need many hands and someone to organise them, one reason the first kings and tax collectors appeared there. In the Netherlands, local water boards have run the dikes since the 1200s, among the oldest elected bodies in the world.`};
BLD.canal={name:`Canal`, age:99, w:1, h:1, hp:200, time:4, cost:{wood:8}, farm:true, icon:'store', desc:`Drag a line from the river. Drains floodwater and irrigates fields within 2 tiles (+25% food, holds up in droughts).`};
BLD.levee={name:`Levee`, age:99, w:1, h:1, hp:500, time:5, cost:{wood:10, metal:2}, farm:true, icon:'store', desc:`Drag along the riverbank. Floodwater can't pass a levee, and new river channels turn away from it.`};
{ const i=BUILD_ORDER.indexOf('barracks'); BUILD_ORDER.splice(i+1,0,'canalworks','canal','levee'); }
if(typeof buildTabOf==='function'){ const _bt=buildTabOf; buildTabOf=function(t){ return ['canalworks','canal','levee'].includes(t)?'defense':_bt(t); }; }
const hasCanalWorks=()=>G.ents.some(e=>e.type==='canalworks'&&e.owner==='p'&&e.built>=1);
const isWet=(x,y)=>x>=0&&y>=0&&x<MW&&y<MH&&G.tiles[y*MW+x]===1;
const canalAt=(x,y)=>G.ents.some(e=>e.type==='canal'&&e.tx===x&&e.ty===y);
const leveeAt=(x,y)=>G.ents.some(e=>e.type==='levee'&&e.built>=1&&e.tx===x&&e.ty===y);
// canals must join the river or another canal; levees must sit near the water
const _canPlaceC=canPlace; canPlace=function(type,gx,gy){ if(!_canPlaceC(type,gx,gy)) return false;
  if(type==='canal'){ for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]) if(isWet(gx+dx,gy+dy)||canalAt(gx+dx,gy+dy)) return true; return (G._pendingCanal||[]).some(([x,y])=>Math.abs(x-gx)+Math.abs(y-gy)===1); }
  if(type==='levee'){ for(let dy=-2;dy<=2;dy++) for(let dx=-2;dx<=2;dx++) if(isWet(gx+dx,gy+dy)) return true; return false; } return true; };
// drag-to-build for canals and levees (same as walls): canal pieces are placed in order, so a line can grow from the river
placeWalls=(function(orig){ return function(tiles,keep,type){ type=type||G.place||'wall'; if(type==='wall') return orig(tiles,keep);
  let first=null,n=0,short=false; G._pendingCanal=[];
  for(const [x,y] of tiles){ if(!canPlace(type,x,y)) continue; if(!pay(costOf(type))){ short=true; break; } const b=addBld(type,x,y,'p',0); n++; first=first||b; if(type==='canal') G._pendingCanal.push([x,y]); }
  G._pendingCanal=[]; if(!n){ toast(type==='canal'?`Canals must start at the river or an existing canal.`:`Levees must be built close to the river.`); return; } if(short) toast(`Ran out of resources after ${n} pieces.`);
  const vs=selUnits().filter(u=>u.type==='villager'); _command(vs.length?vs:[nearestIdleVillager(first)].filter(Boolean),first,first.tx,first.ty); if(!keep){ G.place=null; $('#hint').hidden=true; } }; })(placeWalls);
// a finished canal or levee isn't a field: clicking one just walks there
const _cmdC=command; command=function(units,target,tx,ty){ if(target&&target.kind==='bld'&&['canal','levee'].includes(target.type)&&target.built>=1) target=null; return _cmdC(units,target,tx,ty); };
const _econC=econTick; econTick=function(){ _econC(); if(!G) return; const on=hasCanalWorks(); BLD.canal.age=on?2:99; BLD.levee.age=on?2:99; };

// ---------- floods: levees block the water, canals drain it, houses fall ----------
floodTiles=function(){ const dist=new Int16Array(MW*MH).fill(99), q=[];
  for(let y=5;y<MH;y++) for(let x=0;x<MW;x++) if(G.tiles[y*MW+x]===1){ dist[y*MW+x]=0; q.push(y*MW+x); }
  const lev=new Uint8Array(MW*MH); for(const e of G.ents) if(e.type==='levee'&&e.built>=1) lev[e.ty*MW+e.tx]=1;
  for(let i=0;i<q.length;i++){ const c=q[i], x=c%MW, y=(c/MW)|0, d=dist[c]; if(d>=5) continue; for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){ const a=x+dx,b=y+dy; if(a<0||b<5||a>=MW||b>=MH) continue; const n=b*MW+a; if(lev[n]) continue; if(dist[n]>d+1){ dist[n]=d+1; q.push(n); } } }
  const out=[]; for(let i=0;i<dist.length;i++) if(dist[i]>0&&dist[i]<=5) out.push([i%MW,(i/MW)|0,dist[i]]); return out; };
const _startWeatherC=startWeather; startWeather=function(ev){ _startWeatherC(ev); if(!WX||WX.ev!=='flood') return;
  const canals=G.ents.filter(e=>e.type==='canal'&&e.built>=1).length; if(canals){ WX.maxLevel=Math.max(1,WX.maxLevel-Math.floor(canals/6)); WX.sev*=1-Math.min(.6,canals*.03); WX.canals=canals; } WX.dmap=null; };
const _wxPeakC=wxPeak; wxPeak=function(){ if(!WX||WX.ev!=='flood') return _wxPeakC(); const W=WX, sev=W.sev;
  const flooded=new Set(W.tiles.filter(([x,y,d])=>d<=W.maxLevel).map(([x,y])=>y*MW+x)); const rc=clamp((riverTrees()+3)/8,0,1);
  if(sev<.15||W.maxLevel<=1&&!G.ents.some(b=>b.kind==='bld'&&b.owner!=='enemy'&&[...Array(b.w*b.h)].some((_,i)=>flooded.has((b.ty+Math.floor(i/b.w))*MW+b.tx+i%b.w)))){
    banner(W.canals?`The canals carried the floodwater away. No damage.`:`The river flooded, but the trees along its banks held. No damage.`); const u=speakerFor(); if(u) say(u,W.canals?`The canals did their job. Dry feet!`:pick(NLINES.floodSafe),5000); return; }
  let hit=0, fell=0; for(const b of G.ents.filter(e=>e.kind==='bld'&&e.owner!=='enemy'&&!['canal','levee'].includes(e.type))){ let wet=false; for(let y=b.ty;y<b.ty+b.h&&!wet;y++) for(let x=b.tx;x<b.tx+b.w;x++) if(flooded.has(y*MW+x)){ wet=true; break; } if(!wet) continue;
    if(['house','earthship','habitat'].includes(b.type)){ fell++; G.debris=(G.debris||[]).concat([{x:(b.tx+b.w/2)*T,y:(b.ty+b.h/2)*T,t:0}]); for(const v of G.ents) if(v.home===b.id) v.home=null; if(typeof logEvt==='function') logEvt(b.family?`${b.family}'s house collapsed in the flood.`:`A house collapsed in the flood.`); destroyBld(b); continue; }
    hit++; b.hp=Math.max(b.type==='tc'?1:0,b.hp-b.maxhp*.45*sev); if(b.type==='farm') b.soil=Math.max(5,(b.soil||100)-35*sev); if(b.hp<=0) destroyBld(b); }
  const lost=Math.round(G.res.food*.15*sev); G.res.food-=lost; G.floodHouses=(G.floodHouses||0)+fell;
  W.result=`Flood! ${fell?`${fell} house${fell>1?'s':''} collapsed, `:''}${hit?`${hit} building${hit>1?'s':''} damaged, `:''}${lost} food washed away.`; banner(W.result);
  const u=speakerFor(); if(u) say(u,fell?pick([`Our house just... folded into the water.`,`We built too close to the river.`]):pick(rc<.6?NLINES.floodHit:NLINES.floodHeavy),5500);
  if(fell) lessonOnce('floodhouse',`<b>Living on the floodplain.</b> Riverside land is flat, fertile and close to water, so people build there, and floods take those homes first. Levees hold the water back, canals drain it away, and building further from the river keeps homes standing.`);
  lessonOnce('flood',`<b>Floods and forests.</b> Tree roots hold riverbanks and soak up rain. Cut them and floods hit harder and faster. A warmer climate also brings heavier rain.`); };
// irrigation: fields near a canal grow more and shrug off droughts
{ const _fyC=farmYield; farmYield=function(f){ const near=G.ents.some(c=>c.type==='canal'&&c.built>=1&&c.tx>=f.tx-2&&c.tx<f.tx+f.w+2&&c.ty>=f.ty-2&&c.ty<f.ty+f.h+2);
    if(!near) return _fyC(f); const was=G.drought; if(G.drought>G.t) G.drought=0; const y=_fyC(f)*1.25; G.drought=was; return y; }; }
// villagers ask for engineers once the river has taken a house
if(typeof villageNeed==='function'){ const _vn=villageNeed; villageNeed=function(u){ if((G.floodHouses||0)>0 && !G.ents.some(e=>e.type==='canalworks') && allowed('canalworks') && spare(costOf('canalworks'))) return {t:'canalworks', why:`The river took a house. We need engineers: canals and levees.`}; return _vn(u); }; }

// ---------- drawing ----------
const _bldSpriteC=bldSprite; bldSprite=function(b){ if((b.type==='canal'||b.type==='levee')&&b.built>=1){ const k=b.type+'|'+G.age; if(bldCache[k]) return bldCache[k]; const c=document.createElement('canvas'); c.width=T; c.height=T+12; const x=c.getContext('2d');
    if(b.type==='canal'){ x.fillStyle='#8a857c'; x.fillRect(0,12,T,T); x.fillStyle='#2b5f8f'; x.fillRect(2,14,T-4,T-4); x.fillStyle='#3a76a8'; x.fillRect(3,17,T-6,2); x.fillRect(5,22,T-9,1); }
    else { x.fillStyle='#6a5a3a'; x.fillRect(0,9,T,T+3); x.fillStyle='#8a7a52'; x.fillRect(1,10,T-2,4); x.fillStyle='#5a9a4a'; x.fillRect(0,8,T,2); x.fillStyle='#4a3a22'; x.fillRect(0,22,T,2); }
    bldCache[k]=c; return c; } return _bldSpriteC(b); };
const _renderC=render; render=function(){ _renderC(); if(!G||!G.debris||!G.debris.length) return; const cam=G.cam; for(const d of G.debris){ d.t+=1/60; const X=d.x-cam.x, Y=d.y-cam.y;
    for(let i=0;i<10;i++){ const a=i*.63, r=d.t*28; cx.fillStyle=i%2?'#8a5a3a':'#c9a26b'; cx.fillRect(Math.round(X+Math.cos(a)*r),Math.round(Y+Math.sin(a)*r*.6+d.t*d.t*20),3,2); }
    cx.fillStyle=`rgba(200,200,190,${Math.max(0,.5-d.t*.25)})`; cx.fillRect(Math.round(X-10-d.t*6),Math.round(Y-8-d.t*10),20+d.t*12,10); }
  G.debris=G.debris.filter(d=>d.t<2.2); };
