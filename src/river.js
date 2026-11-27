/* ===================== THE LIVING RIVER =====================
   Floods sweep up anyone on flooded ground; the river can carve new branches; riverside plantations
   are rich but exposed; alligators wait at the banks. */
function waterXNear(x,y,r=14){ let best=null,bd=1e9; for(let dx=-r;dx<=r;dx++){ const a=x+dx; if(a<0||a>=MW) continue; if(G.tiles[y*MW+a]===1&&Math.abs(dx)<bd){ bd=Math.abs(dx); best=a; } } return best; }
function floodLevel(){ if(!WX||WX.ev!=='flood') return 0; const p=WX.t/WX.dur; const rise=p<.25?0:p<.55?(p-.25)/.3:p<.75?1:Math.max(0,1-(p-.75)/.25); return rise*WX.maxLevel; }
function floodDist(){ if(!WX.dmap){ WX.dmap=new Int16Array(MW*MH).fill(99); for(const [x,y,d] of WX.tiles) WX.dmap[y*MW+x]=d; } return WX.dmap; }

// ---------- swept away ----------
const _updR=updateUnit; updateUnit=function(u,dt){
  if(u.swept){ const s=u.swept; s.t+=dt; u.anim+=dt*4; const [tx,ty]=tileOf(u); const wx=waterXNear(tx,Math.min(MH-1,ty));
    if(wx!=null){ const target=(wx+.5)*T; u.x+=clamp(target-u.x,-30*dt,30*dt); }
    if(s.t>1.2) u.y+=30*dt; // the current carries them downstream (south)
    if(u.y>MH*T+12){ u.hp=0; killUnit(u); } return; }
  // a rising flood catches anyone standing on flooded ground (not inside the water already)
  if(WX&&WX.ev==='flood'&&WX.maxLevel>1&&u.kind==='unit'&&u.type!=='gator'){ const lvl=floodLevel(); if(lvl>=1){ const [tx,ty]=tileOf(u); const d=floodDist()[ty*MW+tx];
      if(d<=lvl && !u.floodChecked){ u.floodChecked=WX; WX.swept=WX.swept||0; if(WX.swept<2 && d<=Math.max(1,lvl-1) && Math.random()<(u.hero?.1:.2)){ WX.swept++; u.swept={t:0}; u.path=[]; u.job=null; u.target=null; G.sel=G.sel.filter(id=>id!==u.id);
          if(u.owner==='p'&&u.type==='villager'){ say(u,pick([`Help! The current!`,`I can't hold on!`]),3000); const w=speakerFor(v=>v!==u); if(w) setTimeout(()=>say(w,pick([`Grab a rope!`,`${u.name}! No!`]),3000),600); } } } } }
  _updR(u,dt); };
const _drawUnitR=drawUnit; drawUnit=function(u){ if(!u.swept) return _drawUnitR(u); const X=Math.round(u.x), Y=Math.round(u.y), b=Math.floor(u.anim)%2;
  cx.fillStyle='rgba(220,235,255,.7)'; cx.fillRect(X-6,Y+1,12,1); cx.fillRect(X-4+b*2,Y-1,3,1);
  if(u.type==='villager'||u.type==='archer'||u.type==='guard'||u.type==='shaman'){ cx.fillStyle=u.skin||'#c99a6a'; cx.fillRect(X-2,Y-4+b,5,4); cx.fillStyle=u.hair||'#5a3a22'; cx.fillRect(X-2,Y-5+b,5,1); cx.fillStyle=u.skin||'#c99a6a'; cx.fillRect(X+(b?3:-4),Y-8,1,4); }
  else { cx.fillStyle={deer:'#9a6a3a',wrabbit:'#9a8a7a',boar:'#4a3424',dog:'#c48a4a',wolf:'#7a7a82',bear:'#5a3a22',lion:'#c49a5a',raider:'#b34d4d'}[u.type]||'#8a8a8a'; cx.fillRect(X-3,Y-2+b,6,3); cx.fillRect(X+2,Y-4+b,2,2); } };
// floods are long enough to see the drift; make sure every animation cleans up its marks
const _wxEndR=wxEnd; wxEnd=function(){ _wxEndR(); for(const e of G.ents) if(e.floodChecked) e.floodChecked=null; };

// ---------- the river carves a new branch ----------
let BR=null;
function planBranch(){ const tc=tcOf(); if(!tc) return null; const tries=12;
  for(let k=0;k<tries;k++){ const y0=8+Math.floor(Math.random()*(MH-16)); let x=null; for(let a=30;a<MW;a++) if(G.tiles[y0*MW+a]===1){ x=a; break; } if(x==null) continue;
    const cross=Math.random()<.35, stopX=cross?2:tc.tx+5+Math.floor(Math.random()*3); let y=y0; const path=[];
    while(x>stopX && path.length<70){ x--; const want=cross?0:Math.sign((tc.ty+1)-y); if(Math.random()<.35) y=clamp(y+(Math.random()<.6?want||1:-(want||1)),6,MH-2);
      let ok=!G.ents.some(e=>e.kind==='bld'&&x>=e.tx&&x<e.tx+e.w&&y>=e.ty&&y<e.ty+e.h); if(!ok){ for(const dy of [1,-1,2,-2]){ const y2=clamp(y+dy,6,MH-2); if(!G.ents.some(e=>e.kind==='bld'&&x>=e.tx&&x<e.tx+e.w&&y2>=e.ty&&y2<e.ty+e.h)){ y=y2; ok=true; break; } } }
      if(!ok) break; if(G.tiles[y*MW+x]===6||G.tiles[y*MW+x]===7) break; path.push([x,y]); }
    if(path.length>8) return {path, cross, i:0, t:0}; }
  return null; }
function startBranch(){ if(BR||WX) return false; const b=planBranch(); if(!b) return false; BR=b; BR.prev=G.speed; if(G.speed!==1) wxSetSpeed(1);
  banner(`The river is breaking its banks and cutting a new channel!`); const [mx,my]=b.path[Math.floor(b.path.length/2)]; centerOn(mx*T,my*T); return true; }
function carveTile(x,y,ford){ G.tiles[y*MW+x]=ford?2:1; for(const [dx,dy] of [[0,1],[0,-1],[1,0],[-1,0]]){ const a=x+dx,b=y+dy; if(a<0||b<5||a>=MW||b>=MH) continue; if(G.tiles[b*MW+a]===0||G.tiles[b*MW+a]===4) G.tiles[b*MW+a]=2; }
  G.ents=G.ents.filter(e=>!(e.kind==='res'&&!e.fish&&e.tx===x&&e.ty===y));
  for(const u of G.ents) if(u.kind==='unit'&&!u.swept&&Math.floor(u.x/T)===x&&Math.floor(u.y/T)===y){ if(Math.random()<.5){ u.swept={t:0}; u.path=[]; } else { const [fx,fy]=freeTileNear(x,y); u.x=(fx+.5)*T; u.y=(fy+.5)*T; } } }
const _renderR=render; render=function(){ _renderR(); if(!G) return;
  if(BR&&!paused&&$('#modal').hidden){ BR.t+=1/60; if(BR.t>.18){ BR.t=0; if(BR.i<BR.path.length){ const [x,y]=BR.path[BR.i]; carveTile(x,y, BR.cross && BR.i%9===4); BR.i++; rebuildOcc(); tileCache=null; }
      else { const B=BR; BR=null; G.branches=(G.branches||0)+1; if(G.speed===1&&B.prev!==1) wxSetSpeed(B.prev);
        const mid=B.path[Math.floor(B.path.length/2)]; const f=addRes('food',mid[0],mid[1],40); f.fish=true; f.max=60; rebuildOcc();
        banner(B.cross?`The new channel cuts right across the land. Look for the shallow fords to cross.`:`The river has a new branch, close to the village now.`);
        const u=speakerFor(); if(u) say(u,pick(B.cross?[`The river split the valley in two.`,`Our fields are on the other side now!`]:[`The river's at our doorstep now. Good fishing, bad floods.`,`Water close by. That changes everything.`]),5500);
        lessonOnce('riverMoves',`<b>Rivers move.</b> China's Yellow River has changed its course more than two dozen times in recorded history, swallowing towns and making new farmland. Living by a river means rich soil, fish and trade, and the risk that the river moves.`); } }
    // the new channel's front: a bit of foam
    if(BR&&BR.i<BR.path.length){ const [x,y]=BR.path[BR.i]; cx.fillStyle='rgba(230,240,255,.8)'; const X=x*T-G.cam.x, Y=y*T-G.cam.y; cx.fillRect(X+2,Y+4,12,2); cx.fillRect(X+5,Y+9,8,1); } } };
// a rare event: more likely with heavy warming and with few trees on the banks
const _wxEventR=weatherEvent; weatherEvent=function(){ if((G.branches||0)<2 && G.t>400 && Math.random()<.07+(G.warm||0)*.05+(1-clamp((riverTrees()+3)/8,0,1))*.05){ if(startBranch()) return; } _wxEventR(); };

// ---------- riverside plantations ----------
BLD.plantation={name:`Riverside Plantation`, age:1, w:3, h:3, hp:140, time:14, cost:{wood:80}, farm:true, icon:'grain', desc:`Must touch the riverbank. Floods leave rich silt: 1.5× food, no soil wear. But floods can wreck it.`,
  lesson:`<b>Floodplain farming.</b> Every summer the Nile flooded and left fresh silt on the fields, which is why ancient Egypt could feed so many people. Riverside fields are the richest, and the first to drown.`};
{ const i=BUILD_ORDER.indexOf('farm'); BUILD_ORDER.splice(i+1,0,'plantation'); }
const _canPlaceR=canPlace; canPlace=function(type,gx,gy){ if(!_canPlaceR(type,gx,gy)) return false; if(type==='plantation'){ for(let y=gy-1;y<=gy+3;y++) for(let x=gx-1;x<=gx+3;x++) if(x>=0&&y>=0&&x<MW&&y<MH&&G.tiles[y*MW+x]===1) return true; return false; } return true; };
const _bldSpriteR=bldSprite; bldSprite=function(b){ if(b.type==='plantation'&&b.built>=1){ const k='plant|'+G.age; if(bldCache[k]) return bldCache[k]; const W=3*T,H=3*T+12, c=document.createElement('canvas'); c.width=W; c.height=H; const x=c.getContext('2d');
    x.fillStyle='#5a4a2a'; x.fillRect(1,13,W-2,H-15); x.fillStyle='#3a76a8'; x.fillRect(1,13+20,W-2,2);
    for(let r=0;r<5;r++) for(let i=0;i<9;i++){ const px=3+i*5, py=16+r*7; x.fillStyle=r%2?'#4fa04a':'#6cc070'; x.fillRect(px,py,3,4); x.fillStyle='#8ad070'; x.fillRect(px+1,py-1,1,2); }
    for(const [px,py] of [[6,12],[38,14]]){ x.fillStyle='#7a5a32'; x.fillRect(px,py,2,10); x.fillStyle='#3f9a4f'; x.fillRect(px-4,py-3,10,3); x.fillRect(px-2,py-5,6,2); x.fillStyle='#e0d050'; x.fillRect(px+2,py,2,3); }
    bldCache[k]=c; return c; } return _bldSpriteR(b); };
{ const _fy=farmYield; farmYield=function(f){ if(f.type==='plantation') return (G.drought>G.t?.7:1)*1.5; return _fy(f); }; }

// ---------- alligators ----------
UNIT.gator={name:`Alligator`, hp:80, speed:18, atk:10};
function shoreWater(){ const out=[]; for(let y=8;y<MH-2;y++) for(let x=20;x<MW-2;x++){ if(G.tiles[y*MW+x]!==1) continue; if([[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>G.tiles[(y+dy)*MW+x+dx]!==1&&!occ[(y+dy)*MW+x+dx])) out.push([x,y]); } return out; }
function spawnGator(){ const s=shoreWater(); if(!s.length) return; const [x,y]=pick(s); const u=addUnit('gator',x*T+8,y*T+8,'wild'); u.wild=true; u.hostile=true; u.hx=x; u.hy=y; }
const _updEnemyR=updateEnemy; updateEnemy=function(u,dt){ if(u.type!=='gator') return _updEnemyR(u,dt); u.anim+=dt; u.cool=Math.max(0,(u.cool||0)-dt);
  const prey=G.ents.filter(p=>p.kind==='unit'&&!p.swept&&(p.owner==='p'||p.type==='deer'||p.type==='wrabbit')&&Math.hypot(p.x-u.x,p.y-u.y)<T*1.9).sort((a,b)=>Math.hypot(a.x-u.x,a.y-u.y)-Math.hypot(b.x-u.x,b.y-u.y))[0];
  if(prey){ const d=Math.hypot(prey.x-u.x,prey.y-u.y); u.face=prey.x<u.x?-1:1; u.out=true;
    if(d>T*.9){ u.x+=(prey.x-u.x)/d*40*dt; u.y+=(prey.y-u.y)/d*40*dt; }
    else if(u.cool<=0){ u.cool=1.8; prey.hp-=UNIT.gator.atk; prey.hit=.15; if(!u.warned&&prey.type==='villager'){ u.warned=1; say(prey,`Something grabbed me from the water!`,2500);
        lessonOnce('gator',`<b>River predators.</b> Rivers give fish, water and fertile soil, and they hide predators. Fishing by the bank is rich and risky. Guards, heroes and dogs can clear the banks.`); }
      if(prey.hp<=0) killUnit(prey); } return; }
  // slide back into the water and drift near home
  const hx=(u.hx+.5)*T, hy=(u.hy+.5)*T, d=Math.hypot(hx-u.x,hy-u.y); u.out=d>T*.6;
  if(d>2){ u.x+=(hx-u.x)/d*Math.min(d,22*dt); u.y+=(hy-u.y)/d*Math.min(d,22*dt); } else if(Math.random()<dt*.15){ const s=shoreWater().filter(([x,y])=>Math.abs(x-u.hx)<=3&&Math.abs(y-u.hy)<=3); if(s.length){ const [x,y]=pick(s); u.hx=x; u.hy=y; } } };
const _killR=killUnit; killUnit=function(e){ if(e.type==='gator'&&e.hp<=0){ const [tx,ty]=tileOf(e); const s=freeTileNear(tx,ty); const r=addRes('food',s[0],s[1],120); r.meat=true; rebuildOcc(); } _killR(e); };
const _drawUnitR2=drawUnit; drawUnit=function(u){ if(u.type!=='gator') return _drawUnitR2(u); const X=Math.round(u.x), Y=Math.round(u.y), f=u.face<0?-1:1, r=(x,y,w,h,c)=>{ cx.fillStyle=c; cx.fillRect(f<0?X-x-w:X+x,Y+y,w,h); };
  if(!u.out){ r(-6,-1,12,2,'#3f5a2a'); r(-4,-2,1,1,'#5a7a3a'); r(-1,-2,1,1,'#5a7a3a'); r(2,-2,1,1,'#5a7a3a'); r(5,-3,2,2,'#4a6a32'); r(6,-3,1,1,'#f4c542'); cx.fillStyle='rgba(220,235,255,.5)'; cx.fillRect(X-7,Y+1,14,1); return; }
  cx.fillStyle='rgba(0,0,0,.25)'; cx.fillRect(X-8,Y+3,16,2); r(-8,-3,14,4,'#4a6a32'); r(6,-3,4,3,'#4a6a32'); r(9,-1,2,1,'#f0e7cd'); r(7,-4,1,1,'#f4c542'); r(-10,-2,3,2,'#3f5a2a'); for(let i=-6;i<5;i+=3) r(i,-4,1,1,'#5a7a3a'); r(-5,1,2,2,'#3f5a2a'); r(3,1,2,2,'#3f5a2a'); };
const _econR=econTick; econTick=function(){ _econR(); if(!G||!G.wildsInit) return; if(!G.gatorInit){ G.gatorInit=1; for(let i=0;i<3;i++) spawnGator(); }
  if((G.t|0)%120===0 && G.ents.filter(e=>e.type==='gator').length<3) spawnGator(); };
const _rpR=refreshPanel; refreshPanel=function(force){ _rpR(force); const s=G.sel.map(byId)[0]; if(!s) return; const pi=$('#panel .pi'); if(!pi||pi.querySelector('.riv')) return;
  if(s.type==='gator'){ pi.innerHTML=`<b>Alligator</b><p class="riv">Waits at the riverbank and grabs anyone close to the water. Its meat feeds the village.</p>`; }
  if(s.type==='plantation'){ const el=document.createElement('p'); el.className='riv'; el.textContent=`Rich riverside soil: 1.5× food and no soil wear. First to suffer in a flood.`; pi.appendChild(el); } };
