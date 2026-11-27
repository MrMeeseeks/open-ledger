/* ===================== WEATHER, PLAYED OUT =====================
   A disaster is shown as it happens: the game drops to normal speed, the event plays (rain, rising
   river, lightning, heat), its damage lands at the peak, then the game returns to the player's speed. */
let WX=null; // current animation (not saved; an event in progress simply finishes instantly on reload)
const WXDUR={flood:15, storm:13, drought:11, heat:10};
function wxSetSpeed(v){ if(!G) return; G.speed=v; const b=$('#speed'); if(b) b.textContent=`×${v}`; }
function floodTiles(){ const dist=new Int16Array(MW*MH).fill(99), q=[];
  for(let y=5;y<MH;y++) for(let x=0;x<MW;x++) if(G.tiles[y*MW+x]===1){ dist[y*MW+x]=0; q.push(y*MW+x); }
  for(let i=0;i<q.length;i++){ const c=q[i], x=c%MW, y=(c/MW)|0, d=dist[c]; if(d>=5) continue; for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){ const a=x+dx,b=y+dy; if(a<0||b<5||a>=MW||b>=MH) continue; const n=b*MW+a; if(dist[n]>d+1){ dist[n]=d+1; q.push(n); } } }
  const out=[]; for(let i=0;i<dist.length;i++) if(dist[i]>0&&dist[i]<=5) out.push([i%MW,(i/MW)|0,dist[i]]); return out; }
weatherEvent=function(){ const rc=clamp((riverTrees()+3)/8,0,1), cover=G.cover||1, w=G.warm||0;
  const opts=[['flood',.22+(1-rc)*.5+w*.25],['drought',.08+w*.3+(1-cover)*.12],['heat',G.age>=4?w*.35:0],['storm',.1+w*.1],['calm',.45]];
  let r=Math.random()*opts.reduce((s,o)=>s+o[1],0), ev='calm'; for(const [k,p] of opts){ r-=p; if(r<=0){ ev=k; break; } }
  if(ev!=='calm') startWeather(ev); };
function startWeather(ev){ if(WX) return; const rc=clamp((riverTrees()+3)/8,0,1), w=G.warm||0;
  WX={ev, t:0, dur:WXDUR[ev], prev:G.speed, peakDone:false, drops:[], strikes:[]};
  if(G.speed!==1) wxSetSpeed(1);
  if(ev==='flood'){ WX.sev=clamp((1-rc)*.9+w*.25+Math.random()*.35-.35,0,1); WX.tiles=floodTiles(); WX.maxLevel=WX.sev<.15?1:1+Math.round(WX.sev*4); banner(`Heavy rain upriver. The river is rising...`); }
  if(ev==='storm'){ const bs=G.ents.filter(e=>e.kind==='bld'&&e.owner==='p'&&e.type!=='tc'); WX.target=bs.length?pick(bs).id:null; banner(`A storm is rolling in.`); }
  if(ev==='drought'){ banner(`No rain for weeks. The ground is cracking.`); G.drought=G.t+60; }
  if(ev==='heat'){ banner(`A heatwave settles over the village.`); }
  // keep the action on screen: move the camera to where it matters
  if(ev==='flood'){ const tc=tcOf(); const near=G.ents.filter(b=>b.kind==='bld'&&b.owner==='p').find(b=>nearWater(b.tx,b.ty,4)); if(near) centerOn((near.tx+1)*T,(near.ty+1)*T); else if(tc) centerOn(Math.min(MW*T,(tc.tx+18)*T),(tc.ty+1)*T); }
  if(ev==='storm'&&WX.target){ const b=byId(WX.target); if(b) centerOn((b.tx+b.w/2)*T,(b.ty+b.h/2)*T); } }
function wxPeak(){ const sp=()=>speakerFor(); const W=WX;
  if(W.ev==='flood'){ const rc=clamp((riverTrees()+3)/8,0,1), sev=W.sev;
    if(sev<.15){ banner(`The river flooded, but the trees along its banks held. No damage.`); const u=sp(); if(u) say(u,pick(NLINES.floodSafe),5000); return; }
    let hit=0; const reach=W.maxLevel; for(const b of G.ents.filter(e=>e.kind==='bld'&&e.owner!=='enemy')){ let wet=false; for(let y=b.ty;y<b.ty+b.h&&!wet;y++) for(let x=b.tx;x<b.tx+b.w;x++) if(nearWater(x,y,reach)){ wet=true; break; } if(!wet) continue; hit++;
      b.hp=Math.max(b.type==='tc'?1:0,b.hp-b.maxhp*.45*sev); if(b.type==='farm') b.soil=Math.max(5,(b.soil||100)-35*sev); if(b.hp<=0) destroyBld(b); }
    const lost=Math.round(G.res.food*.15*sev); G.res.food-=lost; W.result=`Flood! ${hit?`${hit} building${hit>1?'s':''} near the river damaged, `:''}${lost} food washed away.`; banner(W.result);
    const u=sp(); if(u) say(u,pick(rc<.6?NLINES.floodHit:NLINES.floodHeavy),5500);
    lessonOnce('flood',`<b>Floods and forests.</b> Tree roots hold riverbanks and soak up rain. Cut them and floods hit harder and faster. A warmer climate also brings heavier rain.`); }
  if(W.ev==='storm'){ const b=W.target?byId(W.target):null; if(b){ b.hp=Math.max(1,b.hp-b.maxhp*.25); b.burn=G.t+6; banner(`Lightning struck the ${BLD[b.type].name}!`); } }
  if(W.ev==='drought'){ const u=sp(); if(u) say(u,pick(NLINES.drought),5000); }
  if(W.ev==='heat'){ G.happy=clamp(G.happy-8*(1-(G.cover||1)*.5),0,100); const u=sp(); if(u) say(u,pick(NLINES.heat),5000);
    lessonOnce('warm',`<b>A warming climate.</b> Burning coal, oil and forests adds CO₂ to the air and warms the planet. That makes heatwaves, droughts and heavy floods more common.`); } }
function wxEnd(){ const W=WX; WX=null; if(G && G.speed===1 && W.prev!==1) wxSetSpeed(W.prev);
  const msg={flood:W.sev<.15?null:`The water is going down. Time to clean up.`, storm:`The storm has passed.`, drought:`Farms and pens will make less food for a while.`, heat:`The heat breaks at last.`}[W.ev]; if(msg) toast(msg); }

// ---------- animation ----------
let wxLast=performance.now();
const _renderW2=render; render=function(){ _renderW2(); const now=performance.now(), dt=Math.min(.05,(now-wxLast)/1000); wxLast=now; if(!G||!WX) return;
  const W=WX; if(!paused && $('#modal').hidden) W.t+=dt; const p=W.t/W.dur, cam=G.cam, tk=now/1000;
  if(!W.peakDone && p>=.5){ W.peakDone=true; wxPeak(); }
  if(p>=1){ wxEnd(); return; }
  const ramp=Math.min(1,p*4,(1-p)*4); // fade in / out
  if(W.ev==='flood'||W.ev==='storm'){ // dark sky
    cx.fillStyle=`rgba(20,30,50,${(W.ev==='storm'?.42:.3)*ramp})`; cx.fillRect(0,0,VW,VH); }
  if(W.ev==='flood'){ // river rises over the land, then falls back
    const rise=p<.25?0:p<.55?(p-.25)/.3:p<.75?1:Math.max(0,1-(p-.75)/.25); const lvl=rise*W.maxLevel;
    for(const [x,y,d] of W.tiles){ if(d>lvl+.001) continue; const X=x*T-cam.x, Y=y*T-cam.y; if(X<-T||Y<-T||X>VW||Y>VH) continue; const edge=d>lvl-1; cx.fillStyle=edge?'rgba(90,140,200,.45)':'rgba(70,120,190,.62)'; cx.fillRect(X,Y,T,T);
      if((x*7+y*3+Math.floor(tk*4))%9===0){ cx.fillStyle='rgba(220,235,255,.6)'; cx.fillRect(X+3,Y+6,6,1); } } }
  if(W.ev==='flood'||W.ev==='storm'){ // rain
    const n=Math.floor((W.ev==='storm'?260:170)*ramp), slant=W.ev==='storm'?5:2;
    cx.fillStyle='rgba(190,210,240,.55)'; for(let i=0;i<n;i++){ const x=((i*97.3+tk*(W.ev==='storm'?260:180)*(slant/3))%(VW+40))-20, y=((i*53.7+tk*420)%(VH+20))-10; cx.fillRect(x,y,1,5); cx.fillRect(x-1,y+5,1,2); } }
  if(W.ev==='storm'){ // lightning: flashes now and then, the big strike at the peak
    const strikeAt=[.22,.38,.5,.66]; for(const s of strikeAt){ const age=p-s; if(age>=0&&age<.025){ cx.fillStyle=`rgba(255,255,240,${.55*(1-age/.025)})`; cx.fillRect(0,0,VW,VH);
        const b=s===.5&&W.target?byId(W.target):null; const tx=b?(b.tx+b.w/2)*T-cam.x:((s*977)%1)*VW, ty=b?b.ty*T-cam.y:VH*.6; let x=tx+((s*331)%40)-20, y=0; cx.fillStyle='#fffbe0';
        while(y<ty){ const ny=y+8, nx=x+((Math.floor(ny*7+s*100))%9)-4; for(let k=0;k<8;k++) cx.fillRect(Math.round(x+(nx-x)*k/8),y+k,2,1); x=nx; y=ny; } } }
    // wind: streaks
    cx.fillStyle='rgba(230,240,255,.18)'; for(let i=0;i<12;i++){ const x=((i*131+tk*300)%(VW+80))-40, y=(i*37)%VH; cx.fillRect(x,y,18,1); } }
  if(W.ev==='drought'||W.ev==='heat'){ // glare, shimmer, cracked fields
    cx.fillStyle=`rgba(255,${W.ev==='heat'?150:190},90,${(W.ev==='heat'?.2:.14)*ramp})`; cx.fillRect(0,0,VW,VH);
    const sx=VW-30, sy=22; cx.fillStyle=`rgba(255,230,140,${.8*ramp})`; cx.fillRect(sx-6,sy-6,12,12); cx.fillStyle=`rgba(255,220,120,${.35*ramp})`; cx.fillRect(sx-11,sy-1,22,2); cx.fillRect(sx-1,sy-11,2,22);
    cx.fillStyle=`rgba(255,255,255,${.12*ramp})`; for(let i=0;i<20;i++){ const x=(i*61)%VW, y=(i*43+Math.sin(tk*3+i)*3)%VH; cx.fillRect(x,y,10,1); }
    if(W.ev==='drought') for(const f of G.ents){ if(f.type!=='farm'||f.built<1) continue; const X=f.tx*T-cam.x, Y=f.ty*T-cam.y; cx.fillStyle=`rgba(90,60,30,${.55*ramp})`; for(let i=0;i<10;i++){ const a=(i*29)%(f.w*T-6), b=(i*17)%(f.h*T-6); cx.fillRect(X+3+a,Y+3+b,5,1); cx.fillRect(X+5+a,Y+4+b,1,3); } } } };
// burning building after a lightning strike: small flames and smoke
const _renderW3=render; render=function(){ _renderW3(); if(!G) return; const cam=G.cam, tk=performance.now()/1000;
  for(const b of G.ents){ if(!b.burn||b.burn<G.t||b.kind!=='bld') continue; const X=(b.tx+b.w/2)*T-cam.x, Y=b.ty*T-cam.y; for(let i=0;i<4;i++){ const f=Math.floor(tk*8+i)%3; cx.fillStyle=['#f7931a','#e0524d','#f4c542'][f]; cx.fillRect(X-6+i*4,Y-2-f*2,3,3+f); }
    cx.fillStyle='rgba(60,60,70,.45)'; for(let i=0;i<3;i++) cx.fillRect(X-4+i*3+Math.sin(tk*2+i)*2,Y-10-((tk*10+i*5)%14),4,3); } };
