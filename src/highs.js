/* ===================== THE SHAMAN'S HUT & THE GREEN SMOKE =====================
   1) The Shaman's Hut gets an exotic look: a round painted hut with layered thatch, a carved totem,
      a dreamcatcher, hanging herbs, prayer flags and a glowing door, plus a flickering fire pit,
      coloured smoke and drifting spores drawn live.
   2) Once a Hemp & Medicine Garden stands, now and then a villager lights up and gets high for a
      while. High villagers misunderstand orders and wander off to do something silly: swim in the
      river, hug a tree, raid the food store, stare at clouds, dance, or go dance with the bear by
      the cave (the bear, charmed, dances too). It wears off, and they forget what they were doing. */

/* ---------- 1. the exotic hut ---------- */
const _bldSpriteHi=bldSprite; bldSprite=function(b){ if(b.type!=='hut'||b.built<1) return _bldSpriteHi(b);
  const k='hut|exotic'; if(bldCache[k]) return bldCache[k];
  const W=BLD.hut.w*T, H=BLD.hut.h*T+12, c=document.createElement('canvas'); c.width=W; c.height=H; const x=c.getContext('2d');
  const r=(a,b2,w,h,col)=>{ x.fillStyle=col; x.fillRect(a,b2,w,h); };
  const cx0=Math.floor(W/2)+2, base=H-3;
  // ground circle of stones and moss
  r(2,base-3,W-4,4,'#3a5a30'); for(let i=0;i<7;i++) r(3+i*((W-8)/6|0),base-2,2,2,'#8a857c');
  // round mud wall with painted band
  for(let yy=0;yy<12;yy++){ const half=Math.round(11-Math.abs(yy-6)*.35); r(cx0-half,base-4-yy,half*2,1,yy%5===0?'#7a4a2a':'#a8683e'); }
  for(let i=-9;i<=9;i+=3){ r(cx0+i,base-10,2,2,['#e0524d','#f4c542','#4aa0b0','#9a5ad0'][((i+9)/3)%4]); }
  // layered thatch dome (three tiers, alternating straw tones) with a spiral top
  for(let t=0;t<3;t++){ const w=24-t*7, y0=base-16-t*6; for(let yy=0;yy<6;yy++){ const ww=Math.max(2,w-yy*2); r(cx0-ww/2|0,y0-yy,ww,1,(yy+t)%2?'#c9a24a':'#a8822e'); } }
  r(cx0-1,base-36,2,4,'#5a3a22'); r(cx0-3,base-38,6,2,'#e0524d'); r(cx0-1,base-40,2,2,'#f4c542');
  // glowing doorway
  r(cx0-3,base-10,6,7,'#2a1408'); r(cx0-2,base-9,4,6,'#f7931a'); r(cx0-1,base-8,2,4,'#ffd66a');
  // hanging herbs under the eaves
  for(const hx of [cx0-9,cx0-6,cx0+5,cx0+8]){ r(hx,base-16,1,3,'#3a2414'); r(hx-1,base-13,3,2,'#4f9a3a'); }
  // carved totem pole on the left: stacked painted faces, wings on top
  const tx=3; r(tx,base-30,5,28,'#6a3a1e'); r(tx,base-30,5,1,'#3a2414');
  r(tx+1,base-27,1,1,'#f4c542'); r(tx+3,base-27,1,1,'#f4c542'); r(tx+1,base-24,3,1,'#e0524d');
  r(tx+1,base-19,1,1,'#4aa0b0'); r(tx+3,base-19,1,1,'#4aa0b0'); r(tx+2,base-17,1,2,'#f0e7cd');
  r(tx+1,base-11,3,1,'#9a5ad0'); r(tx+1,base-9,1,1,'#f4c542'); r(tx+3,base-9,1,1,'#f4c542');
  r(tx-2,base-31,9,2,'#4aa0b0'); r(tx-3,base-30,2,1,'#e0524d'); r(tx+6,base-30,2,1,'#e0524d');
  // dreamcatcher on the right
  const dx=W-6, dy=base-26; x.strokeStyle='#c48a5a'; x.lineWidth=1; x.beginPath(); x.arc(dx,dy,3.5,0,Math.PI*2); x.stroke();
  r(dx,dy,1,1,'#4aa0b0'); r(dx-3,dy+4,1,4,'#c48a5a'); r(dx,dy+4,1,5,'#c48a5a'); r(dx+3,dy+4,1,4,'#c48a5a'); r(dx-3,dy+8,1,2,'#f0e7cd'); r(dx,dy+9,1,2,'#e0524d'); r(dx+3,dy+8,1,2,'#f0e7cd');
  // prayer flags strung from totem to roof
  for(let i=0;i<6;i++){ const fx=tx+6+i*3, fy=base-29+i*1.6|0; r(fx,fy,2,2,['#e0524d','#f4c542','#4f9a3a','#4aa0b0','#9a5ad0','#f0e7cd'][i]); }
  // animal skull above the door
  r(cx0-2,base-13,4,2,'#f0e7cd'); r(cx0-3,base-14,1,1,'#f0e7cd'); r(cx0+2,base-14,1,1,'#f0e7cd'); r(cx0-1,base-12,1,1,'#1a1424'); r(cx0+1,base-12,1,1,'#1a1424');
  bldCache[k]=c; return c; };
if(BLD.hut){ BLD.hut.desc=`A painted healer's lodge of mud, thatch and carved wood. Shamans train here to heal the hurt and the poisoned.`; }

/* ---------- 2. the green smoke ---------- */
const hempPlanted=()=>!!G&&G.ents.some(e=>e.type==='garden'&&e.owner==='p'&&e.built>=1);
const highNow=()=>G.ents.filter(u=>u.kind==='unit'&&u.owner==='p'&&u.high);
const HI_LIGHT=[`Anyone want to share? It's from the garden.`,`Long day. Time to relax a little.`,`Just a little, to unwind.`,`The garden smells amazing today.`];
const HI_IGNORE=[`Wood? Oh. Oh, sure. ...wait, look at that cloud.`,`Yeah, yeah, on it. In a minute. Or ten.`,`Sorry, what did you say? I was listening to the trees.`,`Totally. But first, a little adventure.`,`I'll do it. I'll do... something.`,`Hmm? Oh! I had a much better idea.`];
const HI_DONE=[`Wait. What was I doing?`,`I'm so hungry. Anyway, back to work.`,`That was a lot. Water, please.`,`Okay. I'm back. I think.`];
const SILLY={
  swim:{say:[`The river is calling me. I'm going in!`,`I'm a fish now. Goodbye.`,`Last one in is a rotten egg!`]},
  bear:{say:[`I bet the bear just wants a friend.`,`I'm going to teach the bear to dance.`,`The cave is humming. I have to go.`]},
  snack:{say:[`I need bread. All the bread.`,`Has food always tasted this good?`]},
  cloud:{say:[`That cloud looks like a coin. A fluffy coin.`,`What if the sky is a ledger?`,`I'll just lie here and think about money.`]},
  tree:{say:[`This tree gets me.`,`Shh. The tree is telling me a secret.`]},
  dance:{say:[`I can hear music. Can't you?`,`Everybody dance!`]},
  wrong:{say:[`You said berries, right? Or rocks? Rocks it is.`,`Pretty sure that's what you meant.`]}
};
function hiSay(u,arr,ms){ if(typeof say==='function') say(u,pick(arr),ms||3800); }
const riverW=(x,y)=>y>=7&&isWater(x,y);
function waterEdgeGoal(){ return {fn:(x,y)=>y>=7&&passable(x,y)&&(riverW(x+1,y)||riverW(x-1,y)||riverW(x,y+1)||riverW(x,y-1))}; }
function startSilly(u,kind){
  const opts=['swim','tree','cloud','dance','snack','wrong']; if((G.caves||[]).length) opts.push('bear','bear');
  kind=kind||pick(opts); u.silly={k:kind,t:0,ph:0}; u.job=null; u.target=null; u.path=[]; u.state='silly';
  hiSay(u,SILLY[kind].say);
  if(kind==='swim'){ u.silly.goal=waterEdgeGoal(); if(!goTo(u,u.silly.goal)) return startSilly(u,'cloud'); }
  else if(kind==='bear'){ const c=G.caves.slice().sort((a,b)=>Math.hypot(a[0]*T-u.x,a[1]*T-u.y)-Math.hypot(b[0]*T-u.x,b[1]*T-u.y))[0]; u.silly.cave=c; u.silly.goal={fn:(x,y)=>Math.abs(x-(c[0]-2))<=1&&Math.abs(y-c[1])<=1};
    if(!goTo(u,u.silly.goal)) return startSilly(u,'dance'); }
  else if(kind==='tree'){ const t=nearestRes(u,'wood'); if(!t||!goTo(u,nearRect(t))) return startSilly(u,'cloud'); u.silly.tree=t.id; }
  else if(kind==='snack'){ const s=G.ents.find(e=>e.type==='tc'&&e.owner==='p'); if(!s||!goTo(u,nearRect(s))) return startSilly(u,'dance'); }
  else if(kind==='wrong'){ const k=pick(['food','metal','wood']); const t=nearestRes(u,k)||G.ents.find(e=>e.kind==='res'&&e.k===k);
    if(t&&G.ents.includes(t)){ _cmdHi([u],t,t.tx,t.ty); u.silly=null; return; } return startSilly(u,'dance'); }
}
function endHigh(u){ u.high=null; u.silly=null; u.swimming=false; u.dancing=false; u.lying=false; u.path=[]; u.state='idle'; hiSay(u,HI_DONE,3200); }

// orders: a high villager often hears something else
const _cmdHi=command; command=function(units,target,tx,ty){
  const obey=[]; for(const u of units){ if(u.high&&u.type==='villager'&&Math.random()<.65){ hiSay(u,HI_IGNORE,3600); startSilly(u); } else obey.push(u); }
  if(obey.length) return _cmdHi(obey,target,tx,ty); };

// per-second: someone lights up; high villagers drift into silliness on their own
const _econHi=econTick; econTick=function(){ _econHi(); if(!G||!hempPlanted()) return;
  const t=G.t|0; const hs=highNow();
  if(!G.hiFirst&&t%15===0){ const v=myVillagers().filter(u=>!u.high&&!u.swept&&u.hp>u.maxhp*.6); if(v.length>3){ G.hiFirst=1; lightUp(pick(v)); } }
  else if(t%35===0 && hs.length<Math.min(3,Math.ceil(myVillagers().length/10)) && Math.random()<(G.herbLaw==='banned'?.35:.6)){
    const v=myVillagers().filter(u=>!u.high&&!u.swept&&u.job!=='attack'&&u.hp>u.maxhp*.6); if(v.length>4) lightUp(pick(v)); }
  for(const u of hs){ if(!u.silly&&Math.random()<.12) startSilly(u); } };
function lightUp(u){ u.high={t:0,dur:45+Math.random()*30}; if(G.res.herbs>=2) G.res.herbs-=2;
  hiSay(u,G.herbLaw==='banned'?[`Shh. Don't tell the guards.`,`Banned? The garden doesn't know that.`]:HI_LIGHT,4000);
  if(typeof logEvt==='function') logEvt(`${u.name||'A villager'} smoked some hemp from the garden and is feeling very relaxed.`);
  lessonOnce('cannabis',`<b>Getting high.</b> Cannabis has been smoked for relaxation and ritual for thousands of years; burned seeds were found in a 2,500-year-old tomb in western China. It changes attention, memory and coordination for a few hours, which is why high people misunderstand instructions, and why swimming, climbing or driving high is risky. Laws differ widely: Uruguay (2013) and Canada (2018) legalised it nationally, while many countries still ban it.`); }

// movement for the silly acts
const _updHi=updateUnit; updateUnit=function(u,dt){
  if(!u.high||u.owner!=='p'||u.swept) return _updHi(u,dt);
  u.high.t+=dt; if(u.high.t>u.high.dur&&(!u.silly||u.silly.ph!==2||u.silly.k!=='swim')) { endHigh(u); return; }
  const s=u.silly; if(!s) return _updHi(u,dt);
  s.t+=dt; u.anim+=dt*3;
  if(u.state!=='silly'){ u.state='silly'; if(s.ph===0&&s.goal){ goTo(u,s.goal); } }
  switch(s.k){
    case 'swim':
      if(s.ph===0){ if(moveAlong(u,dt)){ const [tx,ty]=tileOf(u); const d=[[1,0],[-1,0],[0,1],[0,-1]].find(([a,b])=>riverW(tx+a,ty+b)); if(!d){ u.silly=null; startSilly(u,'cloud'); return; } s.ph=1; s.bx=u.x; s.by=u.y; s.dx=d[0]; s.dy=d[1]; s.t=0; } }
      else if(s.ph===1){ s.ph=2; s.t=0; u.swimming=true; hiSay(u,[`Wheee!`,`The water is so... wet.`,`I'm a river otter!`],3000); }
      else { const out=Math.min(1,s.t/2.5)*(s.t<9?1:Math.max(0,1-(s.t-9)/2.5)); const wob=Math.sin(s.t*2.2)*.6;
        u.x=s.bx+(s.dx*out*1.8+(s.dy?wob:0))*T; u.y=s.by+(s.dy*out*1.8+(s.dx?wob:0))*T; u.face=Math.sin(s.t*1.3)>0?1:-1;
        if(s.t>11.5){ u.x=s.bx; u.y=s.by; u.swimming=false; u.silly=null; u.state='idle'; hiSay(u,[`Refreshing. I'm soaked.`,`I saw a fish. It saw me.`],3000); } }
      return;
    case 'bear': {
      if(s.ph===0){ if(!s.calm&&Math.hypot(u.x/T-s.cave[0],u.y/T-s.cave[1])<9){ const near=G.ents.find(e=>e.type==='bear'&&e.cave&&e.cave[0]===s.cave[0]&&e.cave[1]===s.cave[1]); if(near){ near.danceWith=u.id; near.target=null; s.calm=1; } }
        if(moveAlong(u,dt)){ s.ph=1; s.t=0; const bear=G.ents.find(e=>e.type==='bear'&&e.cave&&e.cave[0]===s.cave[0]&&e.cave[1]===s.cave[1]);
          if(bear){ bear.danceWith=u.id; bear.target=null; s.bear=bear.id; hiSay(u,[`Hello, big friend. Dance with me?`,`Bear! My bear! Let's dance!`],3500); }
          else hiSay(u,[`Echo! Echo! ...echo.`,`Nobody home. I'll dance anyway.`],3000); } return; }
      u.dancing=true; u.face=Math.sin(s.t*4)>0?1:-1; const bear=s.bear?byId(s.bear):null;
      if(bear){ const tx=u.x+12, ty=u.y; bear.x+=clamp(tx-bear.x,-20*dt,20*dt); bear.y+=clamp(ty-bear.y,-20*dt,20*dt); bear.face=-u.face; bear.anim+=dt*6; }
      if(s.t>10){ u.dancing=false; if(bear){ bear.danceWith=null; } if(!G.bearDanced){ G.bearDanced=1; if(typeof toast==='function') toast(`${u.name||'A villager'} danced with the bear by the cave, and the bear danced back.`); }
        if(typeof logEvt==='function') logEvt(`${u.name||'A villager'} danced with a bear by the cave and came home unhurt.`);
        u.silly=null; u.state='idle'; u.calmUntil=G.t+90; hiSay(u,[`The bear and I understand each other now.`,`Best. Dance. Ever.`],3500); const home=G.ents.find(e=>e.type==='tc'&&e.owner==='p'); if(home) goTo(u,nearRect(home)), u.state='move'; }
      return; }
    case 'tree': if(s.ph===0){ if(moveAlong(u,dt)){ s.ph=1; s.t=0; } return; } u.face=Math.sin(s.t*.8)>0?1:-1; if(s.t>8){ u.silly=null; u.state='idle'; } return;
    case 'cloud': u.lying=true; if(s.t>10){ u.lying=false; u.silly=null; u.state='idle'; } return;
    case 'dance': u.dancing=true; u.face=Math.sin(s.t*5)>0?1:-1; if(s.t>8){ u.dancing=false; u.silly=null; u.state='idle'; } return;
    case 'snack': if(s.ph===0){ if(moveAlong(u,dt)){ s.ph=1; s.t=0; const ate=Math.min(G.res.food,15); G.res.food-=ate; if(typeof floatText==='function') floatText(u.x,u.y-12,`-${Math.round(ate)}`); hiSay(u,[`Mmm. Everything tastes amazing.`,`I ate the emergency bread. It felt like an emergency.`],3500); } return; }
      if(s.t>3){ u.silly=null; u.state='idle'; } return;
  }
  return _updHi(u,dt); };

// bears charmed by a dancer don't attack them (or anyone while dancing)
const _updEnemyHi0=updateEnemy; const _updEnemyHi=function(u,dt){ if(typeof BEAST==='undefined'||!BEAST[u.type]) return _updEnemyHi0(u,dt);
  const calm=G.ents.filter(v=>v.kind==='unit'&&v.owner==='p'&&((v.high&&v.silly&&v.silly.k==='bear')||(v.calmUntil||0)>G.t)); if(!calm.length) return _updEnemyHi0(u,dt);
  if(u.target&&calm.some(v=>v.id===u.target)) u.target=null; for(const v of calm) v.kind='calm'; try{ return _updEnemyHi0(u,dt); } finally { for(const v of calm) v.kind='unit'; } };
updateEnemy=function(u,dt){ if(u.type==='bear'&&u.danceWith){ const d=byId(u.danceWith); if(d&&d.high&&d.silly&&d.silly.k==='bear'){ u.target=null; u.cool=1; return; } u.danceWith=null; } return _updEnemyHi(u,dt); };

// drawing: swimmers show only head and ripples; lying villagers lie down; dancers bounce
const _drawUnitHi=drawUnit; drawUnit=function(u){
  if(u.swimming){ const tk=performance.now()/300; cx.save(); cx.beginPath(); cx.rect(u.x-12,u.y-30,24,26); cx.clip(); _drawUnitHi(u); cx.restore();
    cx.strokeStyle='rgba(220,240,255,.75)'; cx.lineWidth=1; cx.beginPath(); cx.ellipse(u.x,u.y-4,6+Math.sin(tk)*1.5,2,0,0,Math.PI*2); cx.stroke();
    cx.strokeStyle='rgba(220,240,255,.35)'; cx.beginPath(); cx.ellipse(u.x,u.y-4,10+Math.sin(tk+1)*2,3,0,0,Math.PI*2); cx.stroke(); return; }
  if(u.lying){ cx.save(); cx.translate(u.x,u.y); cx.rotate(-Math.PI/2); cx.translate(-u.x,-u.y-2); _drawUnitHi(u); cx.restore(); return; }
  if(u.dancing){ const hop=Math.abs(Math.sin(performance.now()/140))*3; cx.save(); cx.translate(0,-hop); _drawUnitHi(u); cx.restore(); return; }
  if(u.type==='bear'&&u.danceWith){ const hop=Math.abs(Math.sin(performance.now()/160+1))*3; cx.save(); cx.translate(0,-hop); _drawUnitHi(u); cx.restore(); return; }
  _drawUnitHi(u); };

// overlay: smoke over high heads, notes over dancers, fire and spores at the hut
const _renderHi=render; render=function(){ _renderHi(); if(!G) return; const cam=G.cam, tk=performance.now()/1000;
  for(const u of G.ents){ if(u.kind!=='unit') continue; const X=Math.round(u.x-cam.x), Y=Math.round(u.y-cam.y); if(X<-20||Y<-30||X>VW+20||Y>VH+20) continue;
    if(u.high&&!u.swimming){ for(let i=0;i<4;i++){ const ph=(tk*.7+i/4)%1; cx.fillStyle=`rgba(${170+i*15},${220-i*10},${170+i*20},${.55*(1-ph)})`; cx.fillRect(X+3+Math.round(Math.sin(tk*2+i)*2+ph*4),Y-14-Math.round(ph*14),2+Math.round(ph*2),2); } }
    if(u.dancing||(u.type==='bear'&&u.danceWith)){ const ph=(tk*.8)%1; cx.fillStyle=`rgba(244,197,66,${1-ph})`; const nx=X-6+Math.round(Math.sin(tk*3)*5), ny=Y-20-Math.round(ph*10); cx.fillRect(nx,ny,1,4); cx.fillRect(nx-2,ny+3,3,2); cx.fillRect(nx+1,ny,2,1); }
    if(u.lying){ cx.fillStyle='rgba(240,231,205,.8)'; const ph=(tk*.5)%1; cx.fillRect(X+6,Y-10-Math.round(ph*8),1,1); cx.fillRect(X+8,Y-12-Math.round(ph*8),2,1); } }
  for(const b of G.ents){ if(b.type!=='hut'||b.built<1) continue; const bx=b.tx*T-cam.x, by=b.ty*T-cam.y; if(bx<-40||by<-60||bx>VW+10||by>VH+10) continue;
    const fx=Math.round(bx+b.w*T+2), fy=Math.round(by+b.h*T-2); cx.fillStyle='#5a3a22'; cx.fillRect(fx-3,fy+1,7,2);
    const fl=Math.sin(tk*13)*1.2; cx.fillStyle='#e0524d'; cx.fillRect(fx-2,fy-3,5,4); cx.fillStyle='#f7931a'; cx.fillRect(fx-1,Math.round(fy-5-fl),3,5); cx.fillStyle='#ffd66a'; cx.fillRect(fx,Math.round(fy-6-fl),1,3);
    for(let i=0;i<5;i++){ const ph=(tk*.35+i/5)%1, col=i%2?'154,90,208':'74,160,176'; cx.fillStyle=`rgba(${col},${.5*(1-ph)})`; cx.fillRect(Math.round(bx+b.w*T/2+2+Math.sin(tk+i*1.3)*4*ph),Math.round(by-12-ph*22),2+Math.round(ph*3),2); }
    for(let i=0;i<6;i++){ const X=Math.round(bx+b.w*T/2+Math.sin(tk*.9+i*2.1)*20), Y=Math.round(by+b.h*T/2+Math.cos(tk*.7+i*1.7)*14); cx.fillStyle=`rgba(${i%2?'190,255,170':'255,220,120'},${.5+.5*Math.sin(tk*3+i)})`; cx.fillRect(X,Y,1,1); } } };
