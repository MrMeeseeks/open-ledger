/* ===================== VIVID · upgrades you can see, a living village, visitors from legend =====================
   1) Upgraded buildings look upgraded: level 2 gets a stone footing, planters and a banner; level 3 adds gold
      trim, a corner turret and lanterns. Soldiers show their training: a shield and plume at level 2, a cape and
      gold trim at level 3, and their weapons follow the village's power (muskets from power 8, a drone from 18).
   2) Buildings move: chimney smoke, forge sparks, waving banners, blinking machines, warm doorways at night.
   3) Village children play outside by day: tag, chasing frogs, skipping stones, kites. Frogs sit by the water.
   4) Visitors from legend appear now and then, stay a while and leave: Bigfoot, a white stag, a river serpent,
      a griffin, a thunderbird, a crystal golem. They never attack. The first sighting of each opens a story.
   Everything here is drawn, not simulated, so it costs almost nothing and changes no balance. */

/* ---------- 1) upgrade looks ---------- */
const _bldSpriteV=bldSprite;
bldSprite=function(b){ const lv=b.lvl||1; if(lv<2||b.built<1) return _bldSpriteV(b);
  const key=b.type+'|'+G.age+'|'+b.owner+'|L'+lv; if(bldCache[key]) return bldCache[key];
  const base=_bldSpriteV(b); const W=base.width, H=base.height; const c=document.createElement('canvas'); c.width=W; c.height=H; const x=c.getContext('2d'); x.drawImage(base,0,0);
  const r=(X,Y,w,h,col)=>{ x.fillStyle=col; x.fillRect(X,Y,w,h); };
  let topY=H; const tops=[]; try{ const d=x.getImageData(0,0,W,H).data; for(let col=0;col<W;col++){ let t=-1; for(let y=0;y<H-6;y++){ if(d[(y*W+col)*4+3]>200){ t=y; break; } } tops.push(t); if(t>=0&&t<topY) topY=t; } }catch(e){}
  // level 2: stone footing, planters, banner pole
  r(1,H-8,W-2,1,'#4a4640'); for(let i=1;i<W-2;i+=4) r(i,H-7,4,3,(i>>2)%2?'#8a857c':'#a8a29a');
  for(const px of [3,W-9]){ r(px,H-10,6,3,'#6a4428'); r(px+1,H-12,1,2,'#e0524d'); r(px+3,H-12,1,2,'#f4c542'); r(px+2,H-11,3,1,'#5fa35a'); }
  r(W-3,Math.max(0,topY-6),1,10,'#1a1424');
  if(lv>=3){ // gold trim along the roofline, a corner turret, lanterns
    tops.forEach((t,col)=>{ if(t>=0&&t<H-10) r(col,t,1,1,'#f4c542'); });
    const tx=1, tw=7, ty=Math.max(0,topY-4); r(tx,ty,tw,H-8-ty,'#4a4640'); r(tx+1,ty+1,tw-2,H-10-ty,'#b8b2a8'); for(let i=0;i<tw;i+=2) r(tx+i,ty-2,1,2,'#4a4640'); r(tx+2,ty+4,3,3,'#1a1424'); r(tx+3,ty+5,1,1,'#ffd27a'); r(tx+3,ty-4,1,2,'#f4c542');
    for(const lx of [10,W-6]){ r(lx,H-17,1,3,'#1a1424'); r(lx-1,H-15,3,3,'#ffd27a'); }
  }
  bldCache[key]=c; return c; };

const _drawUnitV=drawUnit; drawUnit=function(u){ _drawUnitV(u); if(u.kind!=='unit'||u.owner!=='p'||(u.type!=='guard'&&u.type!=='archer')) return;
  const X=Math.round(u.x), Y=Math.round(u.y), f=u.face<0?-1:1, r=(a,b,w,h,c)=>{ cx.fillStyle=c; cx.fillRect(a,b,w,h); };
  const lv=u.tlv||1;
  if(lv>=3){ r(X-(f>0?5:-2),Y-5,3,7,'#5a1a2a'); r(X-3,Y-5,6,1,'#f4c542'); r(X-1,Y-4,2,1,'#f4c542'); }
  if(lv>=2){ const sx=f>0?X-5:X+3; r(sx,Y-5,3,5,'#4a4f63'); r(sx,Y-5,3,1,'#cfd3da'); r(sx+1,Y-3,1,1,'#f4c542'); r(X,Y-13,2,3,'#e0524d'); }
  const pw=G.pow||0;
  if(pw>=8&&u.type==='guard'){ const gx=f>0?X+2:X-9; r(gx,Y-4,7,1,'#3a3f48'); r(f>0?gx:gx+5,Y-3,2,2,'#6a4428'); }
  if(pw>=18){ const hx=X-2, hy=Y-20+Math.round(Math.sin(performance.now()/180+u.id)*1.5); r(hx-2,hy,9,1,'#8a8fa3'); r(hx+1,hy+1,3,2,'#2c323c'); r(hx+2,hy+2,1,1,(performance.now()>>8)%2?'#e0524d':'#6cc070'); }
};

/* ---------- 2) moving buildings ---------- */
const SMOKE=new Set(['house','tc','mint','barracks','store','tradepost','temple','company','factory','hq','guild','canoe','learning','apothecary','miner']);
const SPARK=new Set(['barracks','mint','factory','miner','guild','mine','company']);
const BLINK=new Set(['node','datacenter','miner','cbdcledger','smartgrid','automation','fab']);
let vPrev=performance.now();
function vDrawBuildings(){ const cam=G.cam, now=performance.now()/1000, night=typeof isNight==='function'&&isNight();
  for(const b of G.ents){ if(b.kind!=='bld'||b.built<1) continue; const X=b.tx*T-(cam.x|0), Y=b.ty*T-12-(cam.y|0), W=b.w*T, H=b.h*T+12; if(X<-W-10||Y<-H-20||X>VW+10||Y>VH+20) continue;
    const seed=(b.id*37)%100/100;
    if(SMOKE.has(b.type)&&!(b.type==='house'&&b.owner==='index'&&Math.sin(now*.2+b.id)<0)){ const heavy=b.type==='factory'||b.type==='company'||b.type==='miner'; const sx=X+Math.round(W*(b.type==='tc'?.5:.72)), sy=Y+(b.type==='tc'?-2:8);
      for(let k=0;k<3;k++){ const p=(now*(heavy?.55:.35)+k/3+seed)%1; const px=sx+Math.round(Math.sin(p*6+seed*9)*2+p*5), py=Math.round(sy-p*18); const s=p<.4?2:3;
        cx.fillStyle=heavy?`rgba(70,70,80,${(1-p)*.6})`:`rgba(220,220,225,${(1-p)*.45})`; cx.fillRect(px,py,s,s); } }
    if(SPARK.has(b.type)&&(Math.floor(now*7+b.id)%4===0)){ for(let k=0;k<3;k++){ const a=Math.random(); cx.fillStyle=a<.5?'#f7931a':'#ffd27a'; cx.fillRect(X+W/2-4+Math.round(Math.random()*8),Y+H-10-Math.round(Math.random()*7),1,1); } }
    if(BLINK.has(b.type)){ for(let k=0;k<3;k++){ if(Math.floor(now*3+k*1.7+b.id)%3) continue; cx.fillStyle=['#6cc070','#f7931a','#4fd1e8'][k]; cx.fillRect(X+5+k*6,Y+H-14,2,1); } }
    if((b.lvl||1)>=2){ const px=X+W-3, py=Y+Math.max(0,4)-4; const wv=Math.sin(now*4+b.id); cx.fillStyle=b.lvl>=3?'#f4c542':'#e0524d'; for(let i=0;i<6;i++){ const o=Math.round(Math.sin(now*5+i*.9+b.id)*1); cx.fillRect(px+1+i,py+o,1,4-(i>>1)); } }
    if(night){ cx.fillStyle='rgba(255,200,110,.22)'; cx.fillRect(X+W/2-4,Y+H-12,8,8); cx.fillStyle='rgba(255,210,120,.5)'; cx.fillRect(X+W/2-1,Y+H-9,2,4); }
    if(b.type==='market'){ for(let k=0;k<3;k++){ const o=Math.round(Math.sin(now*2+k)*1); cx.fillStyle=k%2?'#e0524d':'#f4c542'; cx.fillRect(X+3+k*15,Y+18+o,11,1); } }
    if(b.type==='farm'&&!night){ const o=Math.round(Math.sin(now*1.5+b.id)); cx.fillStyle='#d8c45a'; for(let i=4;i<W-4;i+=6) cx.fillRect(X+i+o,Y+16,1,2); }
  } }

/* ---------- 3) children at play, frogs by the water ---------- */
let AMB=[], lifeT=0, shoreCache=null, shoreAt=-99;
function shoreTiles(){ if(shoreCache&&G.t-shoreAt<20) return shoreCache; shoreAt=G.t; const tc=tcP(); const out=[]; if(!tc){ shoreCache=out; return out; }
  for(let y=Math.max(5,tc.ty-16);y<Math.min(MH-1,tc.ty+18);y++) for(let x=Math.max(1,tc.tx-18);x<Math.min(MW-1,tc.tx+20);x++){ if(G.tiles[y*MW+x]===1||!passable(x,y)) continue; let w=null; for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]) if(G.tiles[(y+dy)*MW+x+dx]===1){ w=[x+dx,y+dy]; break; } if(w) out.push([x,y,w[0],w[1]]); }
  shoreCache=out; return out; }
const kidCount=()=>G.ents.reduce((n,v)=>n+(v.kind==='unit'&&v.owner==='p'&&v.kids?v.kids.length:0),0);
function lifePlan(){ const night=typeof isNight==='function'&&isNight(); const raid=G.ents.some(e=>e.type==='raider'); AMB=AMB.filter(l=>l.kind==='frog'&&l.end>G.t);
  const sh=shoreTiles(); while(AMB.filter(l=>l.kind==='frog').length<3&&sh.length){ const s=pick(sh); AMB.push({kind:'frog',x:s[0]*T+8,y:s[1]*T+10,hx:s[0]*T+8,hy:s[1]*T+10,end:G.t+120,next:0}); }
  if(night||raid||G.riot) return; const k=Math.min(5,kidCount()); if(!k) return; const tc=tcP(); if(!tc) return;
  const spot=()=>{ for(let i=0;i<30;i++){ const x=tc.tx+Math.round((Math.random()-.5)*14), y=tc.ty+Math.round((Math.random()-.5)*12); if(passable(x,y)&&passable(x+1,y)) return [x*T+8,y*T+8]; } return null; };
  const acts=[]; if(k>=2) acts.push('tag'); if(sh.length) acts.push('frogs','stones'); if(G.age>=2) acts.push('kite'); acts.push('hop');
  let left=k; for(let g=0;g<2&&left>0;g++){ const a=pick(acts); const look=()=>({skin:pick(['#c99a6a','#a87a5a','#e0b48a','#7a5038']),hair:pick(['#2a1a10','#5a3a22','#c48a3a','#1a1424']),shirt:pick(['#e0524d','#4a7fd6','#f4c542','#6cc070','#d9668f'])});
    if(a==='tag'&&left>=2){ const s=spot(); if(s){ AMB.push({kind:'tag',x:s[0],y:s[1],kids:[look(),look()],t0:G.t}); left-=2; } }
    else if((a==='frogs'||a==='stones')&&sh.length){ const s=pick(sh); AMB.push({kind:a,x:s[0]*T+8,y:s[1]*T+8,wx:s[2]*T+8,wy:s[3]*T+8,kids:[look()],t0:G.t,fx:s[0]*T+8,fy:s[1]*T+12}); left--; }
    else { const s=spot(); if(s){ AMB.push({kind:a==='kite'?'kite':'hop',x:s[0],y:s[1],kids:[look()],t0:G.t}); left--; } } } }
function drawKid(X,Y,k,step,face){ const r=(a,b,w,h,c)=>{ cx.fillStyle=c; cx.fillRect(a,b,w,h); }; r(X-2,Y+3,5,1,'rgba(0,0,0,.25)'); r(X-1,Y+1,1,2-step,'#2a1a10'); r(X+1,Y+1,1,1+step,'#2a1a10'); r(X-2,Y-3,4,4,k.shirt); r(X-1,Y-6,3,3,k.skin); r(X-1,Y-7,3,1,k.hair); r(X+(face<0?-1:1),Y-5,1,1,'#1a1424'); }
function drawFrog(X,Y,hop){ const r=(a,b,w,h,c)=>{ cx.fillStyle=c; cx.fillRect(a,b,w,h); }; const h=hop?-2:0; r(X-2,Y+h,4,2,'#3f9a4f'); r(X-2,Y-1+h,1,1,'#ffe08a'); r(X+1,Y-1+h,1,1,'#ffe08a'); r(X-3,Y+1+h,1,1,'#2f7a3f'); r(X+2,Y+1+h,1,1,'#2f7a3f'); }
function vDrawLife(){ const cam=G.cam, now=performance.now()/1000;
  if(G.t-lifeT>25||(!AMB.length&&G.t-lifeT>5)){ lifeT=G.t; try{ lifePlan(); }catch(e){} }
  for(const l of AMB){ const X=Math.round(l.x-cam.x), Y=Math.round(l.y-cam.y); if(X<-40||Y<-40||X>VW+40||Y>VH+40) continue; const st=Math.floor(now*6)%2;
    if(l.kind==='frog'){ if(now>l.next){ l.next=now+1.5+Math.random()*3; l.hop=now; l.tx=l.hx+(Math.random()-.5)*14; l.ty=l.hy+(Math.random()-.5)*8; } const hp=now-(l.hop||0)<.35; if(hp){ l.x+=(l.tx-l.x)*.2; l.y+=(l.ty-l.y)*.2; } drawFrog(X,Y,hp); if(Math.floor(now*.4+l.hx)%17===0&&Math.floor(now*3)%2) { cx.fillStyle='#f1ead2'; cx.font='6px monospace'; cx.fillText('♪',X+3,Y-5); } }
    else if(l.kind==='tag'){ const a=now*2.2; for(let i=0;i<2;i++){ const p=a+i*1.3; drawKid(X+Math.round(Math.cos(p)*12),Y+Math.round(Math.sin(p)*7),l.kids[i],st,Math.sin(p)>0?-1:1); } }
    else if(l.kind==='frogs'){ const p=now*.9; const fx=l.x+Math.cos(p)*10, fy=l.y+Math.sin(p*1.3)*5+4; const hop=Math.floor(now*2)%2===0; drawFrog(Math.round(fx-cam.x),Math.round(fy-cam.y),hop); drawKid(Math.round(fx-cam.x-9*Math.cos(p+.4)),Math.round(fy-cam.y-3),l.kids[0],st,Math.cos(p)>0?1:-1); }
    else if(l.kind==='stones'){ drawKid(X,Y,l.kids[0],0,l.wx>l.x?1:-1); const p=(now*.45+l.x)%1; const ex=l.wx+(l.wx-l.x)*2, ey=l.wy+(l.wy-l.y)*2; if(p<.6){ const q=p/.6; const sx=l.x+(ex-l.x)*q, sy=l.y-6+(ey-l.y)*q-Math.sin(q*Math.PI*3)*Math.abs(Math.sin(q*Math.PI*3))*4; cx.fillStyle='#8a8fa3'; cx.fillRect(Math.round(sx-cam.x),Math.round(sy-cam.y),2,1); }
      for(const q of [.2,.4,.6]){ const age=p-q; if(age>0&&age<.25){ const rx=l.x+(ex-l.x)*(q/.6), ry=l.y-6+(ey-l.y)*(q/.6); cx.strokeStyle=`rgba(220,240,255,${1-age*4})`; cx.beginPath(); cx.ellipse(Math.round(rx-cam.x),Math.round(ry-cam.y)+6,2+age*12,1+age*5,0,0,Math.PI*2); cx.stroke(); } } }
    else if(l.kind==='kite'){ drawKid(X,Y,l.kids[0],0,1); const kx=X+18+Math.round(Math.sin(now*1.3)*5), ky=Y-30+Math.round(Math.cos(now*1.7)*4); cx.strokeStyle='rgba(240,230,210,.6)'; cx.beginPath(); cx.moveTo(X+2,Y-4); cx.quadraticCurveTo(X+12,ky+18,kx,ky+4); cx.stroke(); cx.fillStyle=l.kids[0].shirt; cx.fillRect(kx-2,ky,5,5); cx.fillStyle='#f1ead2'; cx.fillRect(kx,ky+1,1,3); for(let i=0;i<3;i++){ cx.fillStyle=['#e0524d','#f4c542','#4a7fd6'][i]; cx.fillRect(kx+Math.round(Math.sin(now*4+i)*1),ky+6+i*2,1,1); } }
    else if(l.kind==='hop'){ for(let i=0;i<4;i++){ cx.strokeStyle='rgba(240,230,210,.45)'; cx.strokeRect(X-6+i*5+.5,Y+2.5,4,3); } const i=Math.floor(now*2)%4; drawKid(X-4+i*5,Y+2-(Math.floor(now*4)%2?2:0),l.kids[0],0,1); } } }

/* ---------- 4) visitors from legend ---------- */
const CRIT={
  bigfoot:{age:1, n:`Bigfoot`, where:`at the edge of the forest`},
  stag:{age:2, n:`the white stag`, where:`among the trees`},
  serpent:{age:3, n:`a river serpent`, where:`in the river`},
  griffin:{age:4, n:`a griffin`, where:`over the mountains`},
  thunder:{age:5, n:`a thunderbird`, where:`in the storm clouds`},
  golem:{age:6, n:`a crystal golem`, where:`by the mountain caves`} };
let VISIT=null;
function critStart(k){ const tc=tcP(); if(!tc) return false; let x0,y0,x1,y1,fly=false;
  if(k==='bigfoot'||k==='stag'){ const trees=G.ents.filter(e=>e.kind==='res'&&e.k==='wood'&&Math.hypot(e.tx-tc.tx,e.ty-tc.ty)>8&&Math.hypot(e.tx-tc.tx,e.ty-tc.ty)<26); if(!trees.length) return false; const t=pick(trees); x0=t.tx*T+8; y0=t.ty*T+8; x1=x0+(Math.random()<.5?-1:1)*T*5; y1=y0+(Math.random()-.5)*T*3; }
  else if(k==='serpent'){ const w=[]; for(let y=8;y<MH-3;y+=2) for(let x=30;x<MW-6;x++) if(G.tiles[y*MW+x]===1&&G.tiles[(y+3)*MW+x]===1){ w.push([x,y]); break; } if(!w.length) return false; const s=pick(w); x0=s[0]*T+8; y0=s[1]*T; x1=x0; y1=y0+T*6; }
  else if(k==='golem'){ const c=(G.caves||[])[0]; if(!c) return false; x0=c[0]*T; y0=c[1]*T+8; x1=x0-T*4; y1=y0+T; }
  else { fly=true; y0=y1=(tc.ty+(Math.random()-.5)*10)*T; x0=(MW-2)*T; x1=T*2; }
  VISIT={k,x:x0,y:y0,x0,y0,x1,y1,t0:G.t,dur:fly?40:45,fly}; G.critLast=G.t; G.critSeen=G.critSeen||{}; const first=!G.critSeen[k]; G.critSeen[k]=(G.critSeen[k]||0)+1;
  const touch=document.body.classList.contains('touch')||document.body.classList.contains('phone'); if(touch) toast(`Someone spotted ${CRIT[k].n} ${CRIT[k].where}! Tap here to look.`); else toast(`Someone spotted ${CRIT[k].n} ${CRIT[k].where}! Press V to look.`); const te=document.getElementById('toast'); if(te){ te.style.cursor='pointer'; te.onclick=()=>{ if(VISIT) centerOn(VISIT.x,VISIT.y); te.hidden=true; }; } if(typeof logEvt==='function') logEvt(`A sighting: ${CRIT[k].n} ${CRIT[k].where}.`);
  if(first&&typeof TALE_STORY!=='undefined'&&TALE_STORY[k]) (G.taleQ=G.taleQ||[]).push(k);
  return true; }
function critTick(){ if(!G||G.over) return; if(VISIT&&G.t-VISIT.t0>VISIT.dur) VISIT=null; if(VISIT) return;
  if(G.t<150||G.t-(G.critLast||0)<260||Math.random()>.03) return; if(G.ents.some(e=>e.type==='raider')||G.riot) return;
  const pool=Object.keys(CRIT).filter(k=>CRIT[k].age<=G.age); const fresh=pool.filter(k=>!(G.critSeen||{})[k]); critStart(fresh.length&&Math.random()<.7?pick(fresh):pick(pool)); }
function drawCrit(){ if(!VISIT) return; const v=VISIT, cam=G.cam, now=performance.now()/1000; const p=Math.min(1,(G.t-v.t0)/v.dur); const r=(a,b,w,h,c)=>{ cx.fillStyle=c; cx.fillRect(a,b,w,h); };
  let q; if(v.fly) q=p; else q=p<.5?p*2:(1-p)*2; v.x=v.x0+(v.x1-v.x0)*q; v.y=v.y0+(v.y1-v.y0)*q; const X=Math.round(v.x-cam.x), Y=Math.round(v.y-cam.y); if(X<-60||Y<-80||X>VW+60||Y>VH+60) return;
  const fade=Math.min(1,(G.t-v.t0)/3,(v.dur-(G.t-v.t0))/3); cx.globalAlpha=Math.max(0,fade); const face=(v.x1>v.x0)===(p<.5||v.fly)?1:-1, st=Math.floor(now*4)%2;
  if(v.k==='bigfoot'){ r(X-5,Y+6,11,2,'rgba(0,0,0,.3)'); r(X-3,Y+1,3,6-st,'#3a2414'); r(X+1,Y+1,3,5+st,'#3a2414'); r(X-5,Y-12,11,14,'#5a3a22'); r(X-4,Y-11,9,12,'#6a4428'); r(X-3,Y-18,7,7,'#5a3a22'); r(X-2,Y-16,5,4,'#8a6a4a'); r(X+(face>0?1:-2),Y-15,1,1,'#1a1424'); r(X-7,Y-10+st,2,9,'#5a3a22'); r(X+6,Y-10-st,2,9,'#5a3a22'); }
  else if(v.k==='stag'){ r(X-6,Y+5,13,2,'rgba(0,0,0,.25)'); for(const lx of [-5,-2,2,5]) r(X+lx,Y,1,5+((lx>0)===!!st?0:-1),'#e8e4dc'); r(X-6,Y-5,13,6,'#f6f3ea'); const hx=face>0?X+5:X-9; r(hx,Y-10,4,6,'#f6f3ea'); r(hx+(face>0?3:0),Y-9,1,1,'#1a1424'); for(const ax of [0,3]){ r(hx+ax,Y-15,1,5,'#d8c28a'); r(hx+ax-1,Y-14,1,1,'#d8c28a'); r(hx+ax+1,Y-13,1,1,'#d8c28a'); }
    for(let i=0;i<4;i++){ const a=now*2+i*1.6; r(X+Math.round(Math.cos(a)*10),Y-6+Math.round(Math.sin(a*1.3)*6),1,1,'#fff6c8'); } }
  else if(v.k==='serpent'){ for(let i=0;i<4;i++){ const hx=X+i*7*face*-1, hy=Y+Math.round(Math.sin(now*3+i)*2); r(hx-3,hy,6,3,'#2f7a6f'); r(hx-2,hy-1,4,1,'#4fa89a'); cx.strokeStyle='rgba(220,240,255,.5)'; cx.beginPath(); cx.ellipse(hx,hy+3,5,1.5,0,0,Math.PI*2); cx.stroke(); } const hx=X+(face>0?5:-9); r(hx,Y-6,5,5,'#2f7a6f'); r(hx+(face>0?3:1),Y-5,1,1,'#f4c542'); r(hx-1,Y-8,1,3,'#4fa89a'); }
  else if(v.k==='griffin'||v.k==='thunder'){ const gy=Y+40; r(X-6,gy,12,2,'rgba(0,0,0,.2)'); const wing=Math.round(Math.sin(now*8)*4); const body=v.k==='griffin'?'#c48a3a':'#3a4f8a', wcol=v.k==='griffin'?'#f1ead2':'#6a8fd8';
    r(X-5,Y-3,11,5,body); r(X-10,Y-4-wing,7,2,wcol); r(X+4,Y-4-wing,7,2,wcol); r(X-9,Y-3-wing,5,1,wcol); const hx=face>0?X-9:X+5; r(hx,Y-5,4,4,v.k==='griffin'?'#f1ead2':'#2a3a6a'); r(hx+(face>0?-1:4),Y-3,1,1,'#f4c542'); r(X+(face>0?6:-8),Y-1,3,1,body);
    if(v.k==='thunder'&&Math.floor(now*5)%7===0){ cx.strokeStyle='#fff6a8'; cx.beginPath(); cx.moveTo(X,Y+3); cx.lineTo(X-3,Y+12); cx.lineTo(X+1,Y+12); cx.lineTo(X-2,Y+22); cx.stroke(); } }
  else if(v.k==='golem'){ r(X-6,Y+6,13,2,'rgba(0,0,0,.3)'); r(X-4,Y+1,3,6-st,'#6a7a9a'); r(X+2,Y+1,3,5+st,'#6a7a9a'); r(X-6,Y-12,13,14,'#8aa0c8'); r(X-5,Y-11,4,5,'#bfe0ff'); r(X+1,Y-8,4,6,'#a9c8f2'); r(X-3,Y-18,7,6,'#8aa0c8'); r(X-1,Y-16,1,1,'#4fd1e8'); r(X+2,Y-16,1,1,'#4fd1e8'); if(Math.floor(now*3)%2){ r(X-8,Y-14,1,1,'#ffffff'); r(X+8,Y-4,1,1,'#ffffff'); } }
  cx.globalAlpha=1; }
document.addEventListener('keydown',e=>{ if((e.key==='v'||e.key==='V')&&VISIT&&G&&$('#modal').hidden&&!/INPUT|TEXTAREA/.test((document.activeElement||{}).tagName||'')) centerOn(VISIT.x,VISIT.y); });

/* ---------- hooks ---------- */
const _renderV=render; render=function(){ _renderV(); if(!G) return; try{ vDrawBuildings(); vDrawLife(); drawCrit(); }catch(e){} };
const _econV=econTick; econTick=function(){ _econV(); if(!G) return; try{ critTick(); }catch(e){} };
