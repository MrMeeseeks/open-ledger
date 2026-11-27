/* ===================== OPEN LEDGER · art, render, input, UI ===================== */
const cv=$('#game'), cx=cv.getContext('2d'); cv.width=VW; cv.height=VH; cx.imageSmoothingEnabled=false;
function fitView(){ const st=cv.parentElement; const w=st.clientWidth-6, h=st.clientHeight-6; if(w<60||h<60) return;
  const vw=clamp(Math.round(VH*w/h),200,MW*T); if(vw!==VW||cv.height!==VH){ VW=vw; cv.width=VW; cv.height=VH; cx.imageSmoothingEnabled=false; if(G){ G.cam.x=clamp(G.cam.x,0,Math.max(0,MW*T-VW)); G.cam.y=clamp(G.cam.y,0,Math.max(0,MH*T-VH)); } }
  const s=Math.min(w/VW,h/VH); cv.style.width=Math.floor(VW*s)+'px'; cv.style.height=Math.floor(VH*s)+'px'; }
new ResizeObserver(fitView).observe(cv.parentElement); window.addEventListener('resize',fitView);
const mm=$('#mini'), mmx=mm.getContext('2d'); mm.width=MW*2; mm.height=MH*2;
const PAL={k:'#1a1424',y:'#f4c542',Y:'#fff1a8',o:'#f7931a',r:'#e0524d',g:'#6cc070',G:'#2f7a3f',b:'#4a7fd6',B:'#a9c8f2',w:'#f1ead2',s:'#8a8fa3',d:'#4a4f63',n:'#8a5a3a',N:'#c48a5a',p:'#d9668f',c:'#2fae9e'};
const ICON={
  coin:["..yyyy..",".yYYYYy.","yYyyyyYy","yYyYYyYy","yYyyyyYy","yYyYYyYy",".yYYYYy.","..yyyy.."],
  house:["...kk...","..knnk..",".knnnnk.","knnnnnnk",".wwwwww.",".wkwwkw.",".wkwwkw.",".wwwkkw."],
  grain:["..y..y..",".yYy.yY.","..yYyY..","...yy...","...gg...","..g.g...","...g....","...g...."],
  store:[".nnnnnn.","nNNNNNNn","nNnNNnNn","nnnnnnnn","NNNNNNNN","NnNNNNnN","NNNNNNNN","nnnnnnnn"],
  temple:["...yy...","..kkkk..","..kwwk..",".kkkkkk.",".kwwwwk.","kkkkkkkk","kwwwwwwk","kkkkkkkk"],
  market:["rwrwrwrw","rwrwrwrw","k......k","k.yy.g.k","k.yy.g.k","kkkkkkkk","n......n","n......n"],
  force:["......ws",".....ws.","....ws..","n..ws...",".nws....","..n.....",".n.n....","n...n..."],
  bank:["...kk...","..kwwk..",".kwwwwk.","kkkkkkkk",".w.ww.w.",".w.ww.w.",".w.ww.w.","kkkkkkkk"],
  ship:["...w....","..www...",".wwwww..","...n....","nnnnnnnn","nnnnnnnn",".nnnnnn.","bbbbbbbb"],
  people:[".rr..rr.","rrrrrrrr","rrrrrrrr","rrrrrrrr",".rrrrrr.","..rrrr..","...rr...","........"],
  btc:[".oooooo.","oowwwooo","oowoowoo","oowwwooo","oowoowoo","oowwwooo","oooooooo",".oooooo."],
  up:["bbbbbbbb","bBbBbBbB","bbbbbbbb","bBbBbBbB","bbbbbbbb","...ss...","...ss...","..ssss.."],
  mine:["....k...","...kkk..","..kdddk.","..ksssk.",".kswwsk.",".ksssssk","kddddddk","kkkkkkkk"],
  factory:[".s....s.",".s....s.",".kk..kk.","kkkkkkkk","kdkdkdkk","kddddddk","kdydydyk","kkkkkkkk"],
  canal:["..gggg..",".g....g.","g..gg..g","g.g..g.g","g.g..g.g","g..gg..g",".g....g.","..gggg.."],
  globe:["..BBBB..",".BwwwwB.","BwwBBwwB","BwBwwBwB","BwwwwwwB","BBwwwwBB",".BBBBBB.","..BBBB.."],
  wood:["...gg...","..gGGg..",".gGGGGg.","gGGgGGGg",".gGGGGg.","...nn...","...nn...","..nnnn.."],
  food:["........","..g..g..",".rrg.rr.","rrrrrrrr",".rrrrrr.","..rrrr..","........","........"],
  metal:["........","...ww...","..wBBw..",".wBwwBw.","wBwwwwBw","wwBBBBww","dwwwwwwd","dddddddd"],
  money:["..yyyy..",".yYYYYy.","yYyyyyYy","yYyYYyYy","yYyyyyYy","yYyYYyYy",".yYYYYy.","..yyyy.."],
};
function iconCanvas(name){ const c=document.createElement('canvas'); c.width=8; c.height=8; const x=c.getContext('2d'); (ICON[name]||ICON.coin).forEach((r,j)=>[...r].forEach((ch,i)=>{ if(PAL[ch]){ x.fillStyle=PAL[ch]; x.fillRect(i,j,1,1);} })); return c; }
const ICONC={}; for(const k in ICON) ICONC[k]=iconCanvas(k);
const PORTRAIT={
  obol:{name:`Obol, the talking coin`, draw(x){ x.fillStyle='#1a1424'; x.fillRect(0,0,16,16); x.fillStyle='#7a5a12'; x.fillRect(3,2,10,12); x.fillRect(2,3,12,10); x.fillStyle='#f4c542'; x.fillRect(4,3,8,10); x.fillRect(3,4,10,8); x.fillStyle='#fff1a8'; x.fillRect(4,4,3,1); x.fillStyle='#1a1424'; x.fillRect(5,6,2,2); x.fillRect(9,6,2,2); x.fillRect(6,10,4,1); }},
  index:{name:`THE INDEX`, draw(x){ x.fillStyle='#0b0d12'; x.fillRect(0,0,16,16); x.fillStyle='#2c323c'; x.fillRect(1,1,14,14); for(let i=0;i<6;i++){ const h=2+((i*5)%9); x.fillStyle='#cfd3da'; x.fillRect(2+i*2,13-h,1,h);} x.fillStyle='#e0524d'; x.fillRect(7,3,2,2); }},
  node:{name:`Sol, node runner`, draw(x){ x.fillStyle='#0a0f1c'; x.fillRect(0,0,16,16); x.fillStyle='#f7931a'; x.fillRect(2,1,12,5); x.fillRect(2,4,2,8); x.fillRect(12,4,2,8); x.fillStyle='#c08a62'; x.fillRect(4,5,8,8); x.fillStyle='#1a1424'; x.fillRect(5,7,2,2); x.fillRect(9,7,2,2); x.fillRect(6,11,4,1); x.fillStyle='#f7931a'; x.fillRect(2,13,12,3); }},
};

/* ---------- tiles ---------- */
let tileCache=null, tileEarth=-1;
function grassCol(age){ return age===5?['#6a7a5a','#5f6f52','#74846a']: age===6?['#5fae4a','#55a043','#6cbc54']: age===1?['#8a9a4a','#7f8f44','#96a652']:['#6fa04a','#649444','#79ac52']; }
function buildTiles(){
  const c=document.createElement('canvas'); c.width=MW*T; c.height=MH*T; const x=c.getContext('2d');
  const gc=grassCol(G.age); const iceRows = 2 + Math.round(G.earth/100*5);
  for(let ty=0;ty<MH;ty++) for(let tx=0;tx<MW;tx++){ const t=G.tiles[ty*MW+tx]; const X=tx*T, Y=ty*T;
    const ice = ty<iceRows && (t===1||t===2||ty<2);
    if(ice){ x.fillStyle= ty===iceRows-1? '#cfe6f7':'#eef7ff'; x.fillRect(X,Y,T,T); x.fillStyle='#bfe0ff'; if((tx+ty)%3===0) x.fillRect(X+3,Y+5,6,1); continue; }
    if(t===1){ x.fillStyle='#2b5f8f'; x.fillRect(X,Y,T,T); x.fillStyle='#3a76a8'; x.fillRect(X,Y+((tx*7+ty*3)%12),T,2); continue; }
    if(t===2){ x.fillStyle='#d8c48a'; x.fillRect(X,Y,T,T); x.fillStyle='#c9b47a'; x.fillRect(X+((tx*5)%10),Y+((ty*7)%12),3,2); continue; }
    x.fillStyle=gc[(tx*3+ty*5)%3]; x.fillRect(X,Y,T,T);
    if(t===4){ x.fillStyle='rgba(0,40,0,.12)'; x.fillRect(X,Y,T,T); }
    // grass detail
    const h=(tx*73856093^ty*19349663)>>>0; x.fillStyle='rgba(255,255,255,.07)'; x.fillRect(X+(h%13),Y+((h>>4)%13),1,2); x.fillStyle='rgba(0,0,0,.08)'; x.fillRect(X+((h>>8)%14),Y+((h>>12)%14),2,1);
    if(h%23===0){ x.fillStyle= G.age===5?'#9a9a8a':['#f1ead2','#f4c542','#d9668f'][h%3]; x.fillRect(X+6,Y+7,2,2); }
  }
  tileCache=c; tileEarth=G.earth;
}

/* ---------- sprites ---------- */
let bldCache={};
function bldSprite(b){
  const key=b.type+'|'+G.age+'|'+b.owner+'|'+(b.built>=1?1:0);
  if(bldCache[key]) return bldCache[key];
  const d=BLD[b.type], W=d.w*T, H=d.h*T+12, c=document.createElement('canvas'); c.width=W; c.height=H; const x=c.getContext('2d');
  let st={...AGES[G.age].style}; if(b.owner==='index'){ st={wall:'#9aa3b4',roof:'#6a7080',trim:'#cfd3da',dark:'#3a3f48'}; }
  const r=(X,Y,w,h,col)=>{ x.fillStyle=col; x.fillRect(X,Y,w,h); };
  r(2,H-4,W-2,4,'rgba(0,0,0,.25)');
  const top=12, gh=d.h*T; // ground rect from top..H
  const walls=(y0,hh,w0=2,w1=W-2)=>{ r(w0,y0,w1-w0,hh,st.dark); r(w0+1,y0+1,w1-w0-2,hh-2,st.wall); };
  const roof=(y0,hh,w0=0,w1=W)=>{ for(let i=0;i<hh;i++){ const inset=Math.round(i*(1-0)); r(w0+(hh-i)*.6|0,y0+i,(w1-w0)-((hh-i)*1.2|0),1,i===0?st.dark:st.roof); } r(w0,y0+hh,w1-w0,2,st.dark); };
  const door=(X,Y)=>{ r(X,Y,5,7,st.dark); r(X+1,Y+1,3,6,'#2a1a10'); };
  const win=(X,Y)=>{ r(X,Y,4,4,st.dark); r(X+1,Y+1,2,2, G.age>=4?'#ffd27a':'#3a2a1a'); };
  const emblem=(n,X,Y)=>{ x.drawImage(ICONC[n]||ICONC.coin,X,Y); };
  if(b.built<1){ // scaffold
    r(2,top+6,W-4,gh-6,'rgba(120,90,60,.35)'); x.strokeStyle='#8a5a3a'; x.lineWidth=1; for(let i=0;i<W;i+=6){ x.beginPath(); x.moveTo(i+.5,top+6); x.lineTo(i+.5,H-2); x.stroke(); } r(2,top+6,W-4,2,'#8a5a3a'); r(2,H-6,W-4,2,'#8a5a3a');
    bldCache[key]=c; return c; }
  switch(b.type){
    case 'tower': { const s1='#4a4640', s2=G.age>=3?'#b8b2a8':'#9a7a52'; r(2,0,12,H-3,s1); r(3,1,10,H-5,s2); for(let i=0;i<4;i++) r(2+i*3,0,2,2,s1); r(6,7,3,4,'#1a1424'); r(6,17,3,3,'#1a1424'); if(G.age<3) for(let y=4;y<H-4;y+=4) r(3,y,10,1,'#7a5a32'); else for(let y=5;y<H-4;y+=5) r(3,y,10,1,'#8a857c'); r(7,-0,1,1,'#e0524d'); break; }
    case 'wall': case 'gate': { const stone=G.age>=3; const s1=stone?'#4a4640':'#3a2414', s2=stone?'#a8a29a':'#8a5a3a';
      r(0,top-6,W,gh+3,s1); r(1,top-5,W-2,gh+1,s2);
      if(stone){ r(0,top+1,W,1,'#7a756c'); r(0,top+7,W,1,'#7a756c'); r(5,top-5,1,6,'#7a756c'); r(11,top+1,1,6,'#7a756c'); }
      else { for(let i=1;i<W;i+=4){ r(i,top-5,1,gh+1,'#5a3a22'); r(i+1,top-7,2,2,s2); } }
      if(b.type==='gate'){ r(3,top-3,10,gh-1,'#2a1a10'); r(4,top-2,8,gh-3,'#6a4428'); r(4,top+3,8,1,'#3a2414'); r(7,top-2,1,gh-3,'#3a2414'); }
      break; }
    case 'farm': case 'regen': { const soil=b.type==='regen'?'#5a3a22':'#7a5a32'; r(1,top+2,W-2,gh-4,soil); for(let i=0;i<d.h*T-6;i+=4){ r(2,top+4+i,W-4,1,b.type==='regen'?'#2f7a3f':'#9a7a42'); for(let k=3;k<W-4;k+=4) r(k,top+3+i,2,2, b.type==='regen'?(k%8?'#6cc070':'#d9668f'):'#c9b24a'); } r(0,top+1,W,1,'#5a3a22'); r(0,H-3,W,1,'#5a3a22'); if(b.type==='regen'){ r(W-10,top-6,8,2,'#1a1424'); r(W-7,top-4,2,2,'#4fd1e8'); } break; }
    case 'tc': walls(top+10,gh-10); roof(top-2,12,4,W-4); r(W/2-6,top-10,12,24,st.dark); r(W/2-5,top-9,10,22,st.wall); r(W/2-6,top-12,12,3,st.roof); door(W/2-2,H-11); win(8,top+16); win(W-12,top+16); r(W/2,top-12-10,1,10,'#1a1424'); r(W/2+1,top-22,8,5, G.age===6?'#f7931a':'#e0524d'); break;
    case 'house': case 'earthship':
      if(b.type==='earthship'){ r(2,top+8,W-4,gh-8,'#8a5a3a'); x.fillStyle='#c48a5a'; x.beginPath(); x.ellipse(W/2,top+12,W/2-2,10,0,Math.PI,0); x.fill(); r(4,top+10,W-8,3,'#9fe0ff'); for(let i=4;i<W-4;i+=3) r(i,top+16,2,2,['#2fae9e','#f4c542','#e0524d','#6cc070'][(i/3|0)%4]); door(W/2-2,H-11); r(2,top+2,W-4,3,'#5fa35a'); break; }
      walls(top+10,gh-10); roof(top,12); door(W/2-2,H-11); win(5,top+15); if(b.owner==='index'){ r(W-10,top+14,8,5,'#1a1424'); x.fillStyle='#cfd3da'; x.font='5px monospace'; x.fillText('IX',W-9,top+18); } break;
    case 'store': walls(top+8,gh-8); r(0,top+4,W,4,st.roof); r(4,H-12,8,8,'#8a5a3a'); r(14,H-10,8,6,'#c48a5a'); r(6,H-14,4,2,'#c48a5a'); break;
    case 'temple': if(G.age===1){ r(2,top+gh-14,W-4,14,st.dark); r(3,top+gh-13,W-6,12,st.wall); r(8,top+gh-24,W-16,11,st.dark); r(9,top+gh-23,W-18,9,st.wall); r(14,top+gh-32,W-28,9,st.dark); r(15,top+gh-31,W-30,7,st.wall); r(W/2-2,top+gh-38,4,6,'#f4c542'); door(W/2-2,H-9);} else { walls(top+12,gh-12); roof(top+2,10); for(let i=6;i<W-4;i+=7) r(i,top+14,2,gh-16,'#f1ead2'); } break;
    case 'mint': walls(top+8,gh-8); roof(top,10); r(W-8,top-8,5,14,st.dark); emblem('coin',W/2-4,top+12); door(4,H-10); break;
    case 'market': for(let k=0;k<3;k++){ const X=2+k*15; r(X,top+12,13,gh-14,st.wall); for(let i=0;i<13;i+=3) r(X+i,top+6,2,6, k%2?'#e0524d':'#f4c542'); r(X,top+11,13,1,st.dark); r(X+2,top+gh-8,4,3,['#e0524d','#6cc070','#f4c542'][k]); } break;
    case 'barracks': walls(top+8,gh-8); roof(top,10); for(let i=6;i<W-6;i+=10){ r(i,top+16,6,7,'#b34d4d'); r(i+2,top+18,2,3,'#f4c542'); } door(W/2-2,H-11); break;
    case 'bank': case 'centralbank': walls(top+12,gh-12); x.fillStyle=st.dark; x.beginPath(); x.moveTo(1,top+12); x.lineTo(W/2,top-2); x.lineTo(W-1,top+12); x.fill(); x.fillStyle=st.wall; x.beginPath(); x.moveTo(5,top+11); x.lineTo(W/2,top+1); x.lineTo(W-5,top+11); x.fill(); for(let i=5;i<W-4;i+=7) r(i,top+14,3,gh-18,'#f1ead2'); if(b.type==='centralbank'){ r(W/2-6,top-6,12,6,st.roof); } emblem(b.type==='bank'?'coin':'bank',W/2-4,top+2); break;
    case 'tradepost': walls(top+10,gh-10); roof(top+2,10); r(W-6,top-6,1,16,'#1a1424'); r(W-5,top-6,6,4,'#2fae9e'); r(3,H-9,6,5,'#8a5a3a'); r(10,H-8,5,4,'#c48a5a'); break;
    case 'commons': x.fillStyle=st.dark; x.beginPath(); x.ellipse(W/2,top+gh/2+4,W/2-1,gh/2-2,0,0,Math.PI*2); x.fill(); x.fillStyle=st.wall; x.beginPath(); x.ellipse(W/2,top+gh/2+4,W/2-3,gh/2-4,0,0,Math.PI*2); x.fill(); x.fillStyle='#5fa35a'; x.beginPath(); x.ellipse(W/2,top+gh/2-2,W/2-6,gh/3,0,Math.PI,0); x.fill(); r(W/2-1,top-6,1,10,'#1a1424'); r(W/2,top-6,7,4,'#f7931a'); door(W/2-2,H-12); break;
    case 'node': r(2,top+2,W-4,gh-4,'#1a1424'); r(3,top+3,W-6,gh-6,'#2c323c'); r(5,top+5,2,1,'#f7931a'); r(5,top+8,6,1,'#6cc070'); break;
    case 'solar': for(let k=0;k<2;k++) for(let j=0;j<2;j++){ r(2+k*15,top+4+j*13,13,10,'#1a1424'); r(3+k*15,top+5+j*13,11,8,'#2b5f8f'); r(3+k*15,top+8+j*13,11,1,'#a9c8f2'); } break;
    case 'miner': walls(top+8,gh-8,2,W-2); r(2,top+6,W-4,3,'#4a4f63'); for(let i=5;i<W-5;i+=8){ r(i,top+14,6,6,'#1a1424'); r(i+2,top+16,2,2,'#8a8fa3'); } r(W-8,top+10,3,2,'#f7931a'); break;
    case 'fab': walls(top+8,gh-8); r(4,top+2,W-8,2,'#1a1424'); r(4,top+2,2,14,'#1a1424'); r(W-6,top+2,2,14,'#1a1424'); r(W/2-2,top+4,4,6,'#f7931a'); r(8,H-12,W-16,6,'#b9a3e0'); break;
    case 'recycler': for(let k=0;k<3;k++){ r(3+k*9,top+12,8,gh-14,['#2fae9e','#4a7fd6','#6cc070'][k]); r(3+k*9,top+10,8,2,'#1a1424'); } emblem('canal',W/2-4,top+1); break;
    case 'icelab': x.fillStyle='#bfe0ff'; x.beginPath(); x.ellipse(W/2,top+gh-6,W/2-2,gh-12,0,Math.PI,0); x.fill(); x.fillStyle='#eef7ff'; x.beginPath(); x.ellipse(W/2-3,top+gh-8,W/2-8,gh-18,0,Math.PI,0); x.fill(); r(2,H-8,W-4,4,'#8a8fa3'); r(W/2,top-4,1,12,'#1a1424'); r(W/2-3,top-5,7,2,'#e0524d'); door(W/2-2,H-12); break;
    case 'survey': walls(top+14,gh-14); x.fillStyle=st.roof; x.beginPath(); x.ellipse(W/2,top+14,W/2-4,12,0,Math.PI,0); x.fill(); r(W/2,top-6,1,8,'#1a1424'); r(W/2-3,top-8,7,2,'#4fd1e8'); for(let i=6;i<W-6;i+=8) r(i,top+20,5,4,'#4fd1e8'); door(W/2-2,H-11); break;
    case 'automation': walls(top+8,gh-8); r(2,top+4,W-4,4,st.roof); for(let i=6;i<W-8;i+=12){ r(i,top+14,2,10,'#1a1424'); r(i,top+14,8,2,'#1a1424'); r(i+7,top+16,2,3,'#f4c542'); } r(4,H-10,W-8,4,'#8a8fa3'); break;
    case 'habitat': x.fillStyle=st.dark; x.beginPath(); x.ellipse(W/2,top+gh/2+3,W/2-1,gh/2-1,0,0,Math.PI*2); x.fill(); x.fillStyle=st.wall; x.beginPath(); x.ellipse(W/2,top+gh/2+3,W/2-3,gh/2-3,0,0,Math.PI*2); x.fill(); x.fillStyle='#5fae4a'; x.beginPath(); x.ellipse(W/2,top+gh/2+3,W/4,gh/4,0,0,Math.PI*2); x.fill(); for(let a=0;a<8;a++){ r(W/2+Math.cos(a*.785)*(W/2-7)-1,top+gh/2+3+Math.sin(a*.785)*(gh/2-7)-1,3,3,'#4fd1e8'); } break;
    case 'vfarm': r(4,top-4,W-8,gh+2,st.dark); r(5,top-3,W-10,gh,'#bfe0ff'); for(let i=0;i<gh;i+=5) r(6,top-1+i,W-12,2,'#6cc070'); break;
    case 'learning': walls(top+10,gh-10); roof(top+2,10); emblem('temple',W/2-4,top+14); break;
    case 'cbdcledger': r(6,top-8,W-12,gh+6,'#0b0d12'); r(8,top-6,W-16,gh+2,'#1e2430'); for(let i=0;i<6;i++) r(10+(i%3)*9,top+i*5,6,1,'#4a7fd6'); r(W/2-1,top-6,2,2,'#e0524d'); break;
    case 'smartgrid': for(const xx of [6,20]){ r(xx,top,2,gh,'#8a8fa3'); r(xx-4,top+2,10,1,'#8a8fa3'); r(xx-3,top+6,8,1,'#8a8fa3'); } r(2,top+3,W-4,1,'#1a1424'); r(W-8,H-10,5,4,'#e0524d'); break;
    case 'camera': r(7,top-2,2,gh,'#4a4f63'); r(4,top-4,8,4,'#1e2430'); r(10,top-3,2,2,'#e0524d'); break;
    default: walls(top+8,gh-8); roof(top,10); door(W/2-2,H-11);
  }
  bldCache[key]=c; return c;
}
function drawRes(e){ const X=e.tx*T, Y=e.ty*T; const age=G.age;
  if(e.k==='wood'){ const dull=age===5; cx.fillStyle='rgba(0,0,0,.2)'; cx.fillRect(X+2,Y+12,12,3); cx.fillStyle='#5a3a22'; cx.fillRect(X+7,Y+8,3,7); const g1=dull?'#4f6a3f':'#2f7a3f', g2=dull?'#5f7a4a':'#3f9a4f'; cx.fillStyle=g1; cx.fillRect(X+2,Y-4,13,12); cx.fillRect(X+4,Y-7,9,3); cx.fillStyle=g2; cx.fillRect(X+4,Y-5,7,6); cx.fillStyle='rgba(255,255,255,.15)'; cx.fillRect(X+5,Y-5,2,2); }
  else if(e.k==='food'){ cx.fillStyle='#2f7a3f'; cx.fillRect(X+2,Y+4,12,10); cx.fillStyle='#3f9a4f'; cx.fillRect(X+4,Y+3,8,4); cx.fillStyle='#e0524d'; for(const [a,b2] of [[4,6],[9,5],[6,10],[11,9]]) cx.fillRect(X+a,Y+b2,2,2); }
  else if(e.k==='metal'){ cx.fillStyle='#4a4f63'; cx.fillRect(X+1,Y+5,14,10); cx.fillStyle='#8a8fa3'; cx.fillRect(X+3,Y+3,10,8); cx.fillStyle= age===4?'#f4c542':'#eef2ff'; cx.fillRect(X+5,Y+5,2,2); cx.fillRect(X+9,Y+8,2,1); }
  else if(e.k==='junk'){ cx.fillStyle='#4a4f63'; cx.fillRect(X+1,Y+8,14,7); for(const [a,b2,c2] of [[2,6,'#e0524d'],[6,4,'#4a7fd6'],[10,7,'#c9b24a'],[4,9,'#8a8fa3'],[11,10,'#f1ead2']]){ cx.fillStyle=c2; cx.fillRect(X+a,Y+b2,4,3); } }
}
function drawUnit(u){ const X=Math.round(u.x), Y=Math.round(u.y); const step=Math.floor(u.anim)%2; const bob=(u.path.length||u.state==='build'||u.state==='gather'||u.state==='farm')?step:0;
  cx.fillStyle='rgba(0,0,0,.25)'; cx.fillRect(X-4,Y+4,8,2);
  let body=AGES[G.age].cloth, head='#c99a6a', hat=null;
  if(u.type==='guard'){ body='#7a2a3a'; hat='#8a8fa3'; } if(u.type==='archer'){ body='#3f6a3a'; hat='#2f4a2a'; } if(u.type==='raider'){ body='#b34d4d'; head='#a87a5a'; hat='#5a3a22'; } if(u.type==='agent'){ body='#4a4f63'; head='#d9b48a'; }
  if(u.type==='caravan'){ cx.fillStyle='#8a5a3a'; cx.fillRect(X-6,Y-4,12,6); cx.fillStyle='#c48a5a'; cx.fillRect(X-4,Y-8,8,4); cx.fillStyle='#5a3a22'; cx.fillRect(X-5,Y+2,2,3-bob); cx.fillRect(X+3,Y+2,2,2+bob); cx.fillRect(X+5,Y-6,3,3); return; }
  if(u.hit>0){ u.hit-=1/30; body='#ffffff'; }
  cx.fillStyle='#2a1a10'; cx.fillRect(X-3,Y+1,2,3-bob); cx.fillRect(X+1,Y+1,2,2+bob);
  cx.fillStyle=body; cx.fillRect(X-3,Y-5,6,7); if(u.type==='agent'){ cx.fillStyle='#f1ead2'; cx.fillRect(X-1,Y-5,2,4); cx.fillStyle='#1a1424'; cx.fillRect(X+3,Y-1,3,3); }
  if(u.skin&&u.type==='villager') head=u.skin; cx.fillStyle=head; cx.fillRect(X-2,Y-9,5,4); if(u.hair&&u.type==='villager'&&!hat){ cx.fillStyle=u.hair; cx.fillRect(X-2,Y-10,5,2); cx.fillRect(X+(u.face<0?2:-2),Y-9,1,2); } cx.fillStyle='#1a1424'; cx.fillRect(X+(u.face<0?-1:1),Y-8,1,1);
  if(hat){ cx.fillStyle=hat; cx.fillRect(X-3,Y-10,7,2); }
  if(u.type==='guard'){ cx.fillStyle='#8a8fa3'; cx.fillRect(X+4,Y-11,1,12); cx.fillStyle='#f1ead2'; cx.fillRect(X+4,Y-12,1,2); }
  if(u.type==='raider'){ cx.fillStyle='#8a8fa3'; cx.fillRect(X+3,Y-7+bob,3,2); }
  if(u.type==='archer'){ const fx=u.face<0?X-5:X+4; cx.fillStyle='#8a5a3a'; cx.fillRect(fx,Y-9,1,1); cx.fillRect(fx+(u.face<0?-1:1),Y-8,1,6); cx.fillRect(fx,Y-2,1,1); cx.fillStyle='#f1ead2'; cx.fillRect(fx,Y-8,1,6); }
  if(u.type==='villager'){ if(u.carry){ cx.fillStyle={wood:'#8a5a3a',food:'#e0524d',metal:'#eef2ff',junk:'#8a8fa3'}[u.carry.k]; cx.fillRect(X-5,Y-7,3,4); }
    if(u.state==='gather'||u.state==='build'){ cx.fillStyle='#8a8fa3'; const sw=step?-2:1; cx.fillRect(X+3,Y-6+sw,3,1); } }
  if(u.owner==='neutral' && u.type==='villager'){ cx.fillStyle='#f7931a'; cx.fillRect(X-1,Y-12,2,2); }
  if(u.type==='agent' && u.target && !u.path.length){ cx.fillStyle='#e0524d'; cx.fillRect(X-1,Y-14,2,3); cx.fillRect(X-1,Y-10,2,1); }
}

/* ---------- render ---------- */
let tick=0;
function render(){
  tick++;
  if(!tileCache || Math.abs(tileEarth-G.earth)>1.5) buildTiles();
  const cam=G.cam; cx.drawImage(tileCache,cam.x|0,cam.y|0,VW,VH,0,0,VW,VH);
  cx.save(); cx.translate(-(cam.x|0),-(cam.y|0));
  // water shimmer
  cx.fillStyle='rgba(255,255,255,.25)'; const x0=Math.floor(cam.x/T), y0=Math.floor(cam.y/T);
  for(let ty=y0;ty<y0+VH/T+1;ty++) for(let tx=x0;tx<x0+VW/T+1;tx++){ if(tx<0||ty<0||tx>=MW||ty>=MH) continue; if(G.tiles[ty*MW+tx]===1 && ty>=2+Math.round(G.earth/100*5)){ const ph=(tick/6+tx*3+ty*5)%16; cx.fillRect(tx*T+ph,ty*T+((tx+ty)%3)*5+3,3,1); } }
  // selection rings under
  const sel=new Set(G.sel);
  // depth sort
  const vis=G.ents.filter(e=>{ const ex=e.kind==='unit'?e.x:(e.tx*T), ey=e.kind==='unit'?e.y:(e.ty*T); return ex>cam.x-60&&ex<cam.x+VW+20&&ey>cam.y-60&&ey<cam.y+VH+40; });
  vis.sort((a,b)=>((a.kind==='unit'?a.y:(a.ty+a.h)*T)-(b.kind==='unit'?b.y:(b.ty+b.h)*T)));
  for(const e of vis){
    if(e.kind==='bld'){ const s=bldSprite(e); const X=e.tx*T, Y=e.ty*T-12; cx.drawImage(s,X,Y);
      if(sel.has(e.id)){ cx.strokeStyle='#fff3b0'; cx.lineWidth=1; cx.strokeRect(X+.5,e.ty*T+.5,e.w*T-1,e.h*T-1); }
      if(e.built<1){ bar(X+2,e.ty*T-14,e.w*T-4,e.built,'#f4c542'); }
      else if(e.hp<e.maxhp) bar(X+2,e.ty*T-14,e.w*T-4,e.hp/e.maxhp,'#6cc070');
      if(e.queue&&e.queue.length){ bar(X+2,e.ty*T+e.h*T-3,e.w*T-4,1-e.queue[0].t/(UNIT[e.queue[0].u].time||8),'#4fd1e8'); }
      if(e.type==='node'&&(tick>>4)%2){ cx.fillStyle='#f7931a'; cx.fillRect(X+5,e.ty*T+5,2,1); }
      if((e.type==='miner'||e.type==='icelab') && energy()<0 && (tick>>4)%2){ cx.fillStyle='#e0524d'; cx.fillRect(X+e.w*T/2-1,e.ty*T-20,2,5); cx.fillRect(X+e.w*T/2-1,e.ty*T-14,2,1); }
    } else if(e.kind==='res'){ drawRes(e); if(sel.has(e.id)){ cx.strokeStyle='#fff3b0'; cx.strokeRect(e.tx*T+.5,e.ty*T+.5,T-1,T-1); } }
    else { if(sel.has(e.id)){ cx.strokeStyle= e.owner==='p'?'#fff3b0':'#e0524d'; cx.beginPath(); cx.ellipse(e.x,e.y+4,6,3,0,0,Math.PI*2); cx.stroke(); } drawUnit(e); if(e.hp<e.maxhp) bar(e.x-5,e.y-15,10,e.hp/e.maxhp, e.owner==='p'?'#6cc070':'#e0524d'); }
  }
  // commons protection radius when placing or selected
  // placement ghost
  if(G.place){ const d=BLD[G.place]; const [gx,gy]=G.ghost||[0,0]; const ok=canPlace(G.place,gx,gy); cx.fillStyle= ok?'rgba(108,192,112,.35)':'rgba(224,82,77,.35)'; cx.fillRect(gx*T,gy*T,d.w*T,d.h*T); cx.strokeStyle= ok?'#6cc070':'#e0524d'; cx.strokeRect(gx*T+.5,gy*T+.5,d.w*T-1,d.h*T-1); }
  for(const a of arrows){ a.life-=1/30; const f=1-a.life/.3; cx.fillStyle='#f1ead2'; cx.fillRect(a.x+(a.tx-a.x)*f,a.y+(a.ty-a.y)*f,2,1); }
  for(let i=arrows.length-1;i>=0;i--) if(arrows[i].life<=0) arrows.splice(i,1);
  // floaters
  for(const f of floaters){ f.life-=1/30; f.y-=.4; cx.fillStyle=`rgba(244,197,66,${Math.max(0,f.life)})`; cx.font='8px Silkscreen, monospace'; cx.fillText(f.t,f.x,f.y); }
  for(let i=floaters.length-1;i>=0;i--) if(floaters[i].life<=0) floaters.splice(i,1);
  cx.restore();
  // drag box
  if(drag && drag.moved && !drag.pan){ cx.strokeStyle='#fff3b0'; cx.strokeRect(Math.min(drag.sx,drag.ex)-cam.x+.5,Math.min(drag.sy,drag.ey)-cam.y+.5,Math.abs(drag.ex-drag.sx),Math.abs(drag.ey-drag.sy)); }
  // day/night + era tint + lights (Eastward-style mood)
  const night = Math.max(0, Math.sin(G.t/120*Math.PI*2 - 1.2))*.32;
  cx.fillStyle=AGES[G.age].tint; cx.fillRect(0,0,VW,VH);
  if(night>.02){ cx.fillStyle=`rgba(10,15,40,${night})`; cx.fillRect(0,0,VW,VH);
    cx.globalCompositeOperation='lighter';
    for(const e of vis){ if(e.kind!=='bld'||e.built<1||e.owner==='enemy') continue; const X=(e.tx+e.w/2)*T-cam.x, Y=(e.ty+e.h/2)*T-cam.y; const g=cx.createRadialGradient(X,Y,0,X,Y,22); g.addColorStop(0,`rgba(255,200,110,${night*.9})`); g.addColorStop(1,'rgba(0,0,0,0)'); cx.fillStyle=g; cx.fillRect(X-22,Y-22,44,44); }
    cx.globalCompositeOperation='source-over'; }
  drawMini();
}
function bar(x,y,w,f,col){ cx.fillStyle='#1a1424'; cx.fillRect(x,y,w,3); cx.fillStyle=col; cx.fillRect(x+1,y+1,Math.max(0,(w-2)*clamp(f,0,1)),1); }
function drawMini(){ if(tick%10) return; mmx.drawImage(tileCache,0,0,MW*T,MH*T,0,0,MW*2,MH*2);
  for(const e of G.ents){ let col=null; if(e.kind==='bld') col= e.owner==='index'?'#9aa3b4':'#fff3b0'; else if(e.kind==='unit') col= e.owner==='p'?'#6cc070':e.owner==='enemy'?'#e0524d':'#f7931a'; else if(e.k==='metal') col='#eef2ff'; else if(e.k==='junk') col='#4a4f63'; else if(e.k==='wood') col='#1f5a2f';
    if(!col) continue; mmx.fillStyle=col; if(e.kind==='unit') mmx.fillRect(e.x/T*2,e.y/T*2,2,2); else mmx.fillRect(e.tx*2,e.ty*2,(e.w||1)*2,(e.h||1)*2); }
  mmx.strokeStyle='#fff'; mmx.strokeRect(G.cam.x/T*2+.5,G.cam.y/T*2+.5,VW/T*2,VH/T*2); }

/* ---------- placement ---------- */
function canPlace(type,gx,gy){ const d=BLD[type]; for(let y=0;y<d.h;y++) for(let x=0;x<d.w;x++){ const tx=gx+x, ty=gy+y; if(tx<0||ty<5||tx>=MW||ty>=MH) return false; if(isWater(tx,ty)||occ[ty*MW+tx]) return false; if(G.ents.some(e=>e.kind==='bld'&&tx>=e.tx&&tx<e.tx+e.w&&ty>=e.ty&&ty<e.ty+e.h)) return false; if(G.ents.some(u=>u.kind==='unit'&&u.owner==='enemy'&&Math.floor(u.x/T)===tx&&Math.floor(u.y/T)===ty)) return false; } return true; }
function startPlace(type){ const d=BLD[type]; if(d.age>G.age) return; if(!canAfford(costOf(type))){ toast(`Not enough resources for a ${d.name}: needs ${costTxt(costOf(type))}.`); return; } G.place=type; $('#hint').hidden=false; $('#hint').textContent= type==='wall'?`Click, or click and drag in a straight line, to build walls. Leave a Gate so villagers can get out. Right-click or Esc to stop.`:`Click open grass to place the ${d.name}. Right-click or Esc to cancel.`; }
function placeAt(gx,gy,keep){ const type=G.place; if(!canPlace(type,gx,gy)){ toast(`Can't build there.`); return; } if(!pay(costOf(type))) { G.place=null; $('#hint').hidden=true; return; } const b=addBld(type,gx,gy,'p',0); for(const u of G.ents){ if(u.kind==='unit'){ const ux=Math.floor(u.x/T), uy=Math.floor(u.y/T); if(ux>=gx&&ux<gx+b.w&&uy>=gy&&uy<gy+b.h){ u.x=(gx-1+.5)*T; u.y=(uy+.5)*T; if(!passable(gx-1,uy)){ u.x=(gx+b.w+.5)*T; } } } } const vs=selUnits().filter(u=>u.type==='villager'); command(vs.length?vs:[nearestIdleVillager(b)].filter(Boolean), b); if(!keep){ G.place=null; $('#hint').hidden=true; } }
function nearestIdleVillager(b){ return G.ents.filter(e=>e.kind==='unit'&&e.type==='villager'&&e.owner==='p').sort((a,c)=>(a.state==='idle'?0:1)-(c.state==='idle'?0:1)||distTo(a,b)-distTo(c,b))[0]; }

/* ---------- input ---------- */
let drag=null, mouse={x:0,y:0,in:false}, keys={};
function toWorld(ev){ const r=cv.getBoundingClientRect(); return [ (ev.clientX-r.left)/r.width*VW + G.cam.x, (ev.clientY-r.top)/r.height*VH + G.cam.y ]; }
function entAt(wx,wy){ // units first
  let best=null,bd=10; for(const e of G.ents){ if(e.kind!=='unit') continue; const d=Math.hypot(e.x-wx,e.y-3-wy); if(d<bd){bd=d;best=e;} } if(best) return best;
  const tx=Math.floor(wx/T), ty=Math.floor(wy/T); for(const e of G.ents){ if(e.kind==='unit') continue; if(tx>=e.tx&&tx<e.tx+e.w&&ty>=e.ty&&ty<e.ty+e.h) return e; }
  // tall sprites: allow clicking the roof
  for(const e of G.ents){ if(e.kind==='bld' && tx>=e.tx&&tx<e.tx+e.w&&wy>=e.ty*T-12&&wy<e.ty*T) return e; }
  return null; }
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('pointerdown',ev=>{ if(!G||paused) return; cv.setPointerCapture(ev.pointerId); const [wx,wy]=toWorld(ev);
  if(ev.button===2&&G.place){ G.place=null; $('#hint').hidden=true; return; }
  if(ev.button===1) ev.preventDefault();
  // mouse: left-drag draws a selection box, right or middle drag moves the map. Touch: a finger drag moves the map (Shift is a keyboard thing).
  const touch=ev.pointerType==='touch';
  drag={sx:wx,sy:wy,ex:wx,ey:wy,moved:false,shift:ev.shiftKey,btn:ev.button,pan:ev.button!==0||(touch&&!G.place&&!SELMODE),lx:ev.clientX,ly:ev.clientY,cx0:ev.clientX,cy0:ev.clientY}; });
cv.addEventListener('pointermove',ev=>{ if(!G) return; const r=cv.getBoundingClientRect(); mouse={x:(ev.clientX-r.left)/r.width*VW, y:(ev.clientY-r.top)/r.height*VH, in:true, type:ev.pointerType};
  const [wx,wy]=toWorld(ev); if(G.place){ const d=BLD[G.place]; G.ghost=[Math.floor(wx/T)-Math.floor(d.w/2), Math.floor(wy/T)-Math.floor(d.h/2)]; }
  if(drag&&drag.pan){ if(!drag.moved && Math.hypot(ev.clientX-drag.cx0,ev.clientY-drag.cy0)>6){ drag.moved=true; cv.style.cursor='grabbing'; }
    if(drag.moved){ G.cam.x=clamp(G.cam.x-(ev.clientX-drag.lx)/r.width*VW,0,Math.max(0,MW*T-VW)); G.cam.y=clamp(G.cam.y-(ev.clientY-drag.ly)/r.height*VH,0,Math.max(0,MH*T-VH)); }
    drag.lx=ev.clientX; drag.ly=ev.clientY; return; }
  if(drag){ drag.ex=wx; drag.ey=wy; if(Math.hypot(drag.ex-drag.sx,drag.ey-drag.sy)>5) drag.moved=true; } });
cv.addEventListener('pointerleave',()=>{ mouse.in=false; });
cv.addEventListener('pointerup',ev=>{ if(!G||!drag) return; const d=drag; drag=null; const [wx,wy]=toWorld(ev);
  if(d.pan){ cv.style.cursor=''; if(d.moved) return; if(d.btn===2) return rightClick(wx,wy); if(d.btn===0) return leftClick(wx,wy,ev.shiftKey); return; }
  if(['wall','canal','levee'].includes(G.place)){ const tiles=wallLine(d); placeWalls(tiles, true, G.place); return; }
  if(G.place){ const b=BLD[G.place]; placeAt(Math.floor(wx/T)-Math.floor(b.w/2), Math.floor(wy/T)-Math.floor(b.h/2), ev.shiftKey); return; }
  if(d.moved){ const x0=Math.min(d.sx,d.ex), x1=Math.max(d.sx,d.ex), y0=Math.min(d.sy,d.ey), y1=Math.max(d.sy,d.ey);
    const pad=6, us=G.ents.filter(e=>e.kind==='unit'&&e.owner==='p'&&e.x>=x0-pad&&e.x<=x1+pad&&e.y>=y0-pad&&e.y<=y1+pad); const bs=us.length?[]:G.ents.filter(e=>e.kind==='bld'&&e.owner==='p'&&e.type!=='tc'&&(e.tx+e.w)*T>=x0&&e.tx*T<=x1&&(e.ty+e.h)*T>=y0&&e.ty*T<=y1); const pk=us.length?us:bs; if(pk.length){ G.sel= d.shift? [...new Set([...G.sel,...pk.map(u=>u.id)])] : pk.map(u=>u.id); } else if(!d.shift) G.sel=[]; refreshPanel(true); return; }
  const now=performance.now(), e0=entAt(wx,wy);
  if(e0&&(e0.kind==='unit'||(e0.kind==='bld'&&e0.type!=='tc'))&&e0.owner==='p'&&LASTCLK.id===e0.id&&now-LASTCLK.t<350){ LASTCLK={}; selectAllOfType(e0,d.shift); return; }
  LASTCLK={id:e0&&e0.id,t:now}; leftClick(wx,wy,d.shift); });
let SELMODE=false, LASTCLK={};
// double-click a unit: select every unit of that kind on screen
function selectAllOfType(e,add){ const c=G.cam, inView=u=>u.x>=c.x&&u.x<=c.x+VW&&u.y>=c.y&&u.y<=c.y+VH; const us=G.ents.filter(u=>(u.kind==='unit'||u.kind==='bld')&&u.owner==='p'&&u.type===e.type&&(u.kind==='bld'?inView({x:(u.tx+u.w/2)*T,y:(u.ty+u.h/2)*T}):inView(u))).map(u=>u.id); G.sel=add?[...new Set([...G.sel,...us])]:us; refreshPanel(true); }
function leftClick(wx,wy,shift){
  const e=entAt(wx,wy); const mine=selUnits();
  if(e && ((e.kind==='unit'&&e.owner==='p') || (e.kind==='bld'&&e.owner!=='enemy'&&!(mine.length&&e.built<1)&&!(mine.length&&BLD[e.type].farm&&e.owner==='p'&&mine.some(u=>u.type==='villager'))))){
    if(e.kind==='unit' && shift){ G.sel=[...new Set([...G.sel,e.id])]; }
    else { G.sel=[e.id]; } refreshPanel(true); return; }
  if(mine.length){ issue(mine,e,wx,wy); return; }
  if(e){ G.sel=[e.id]; refreshPanel(true); return; }
  G.sel=[]; refreshPanel(true);
}
function rightClick(wx,wy){ const mine=selUnits(); const b=G.sel.map(byId).find(x=>x&&x.kind==='bld'&&x.owner==='p'); if(!mine.length && b){ b.rally=[Math.floor(wx/T),Math.floor(wy/T)]; toast(`Rally point set.`); return; } if(mine.length) issue(mine,entAt(wx,wy),wx,wy); }
function issue(units,e,wx,wy){ const tx=clamp(Math.floor(wx/T),0,MW-1), ty=clamp(Math.floor(wy/T),0,MH-1);
  if(e && e.kind==='bld' && e.owner==='index'){ G.sel=[e.id]; refreshPanel(true); return; }
  command(units,e,tx,ty); ping(wx,wy, e&&e.kind==='res'?'#6cc070':e&&e.owner==='enemy'?'#e0524d':'#fff3b0'); }
const pings=[]; function ping(x,y,c){ pings.push({x,y,c,life:.5}); }
document.addEventListener('keydown',e=>{ keys[e.key.toLowerCase()]=true; if(e.key==='Escape'){ G&&(G.place=null); $('#hint').hidden=true; } if(e.key===' '&&G&&$('#modal').hidden){ e.preventDefault(); const tc=G.ents.find(x=>x.type==='tc'); if(tc) centerOn((tc.tx+1.5)*T,(tc.ty+1.5)*T); } });
document.addEventListener('keyup',e=>{ keys[e.key.toLowerCase()]=false; });
mm.addEventListener('pointerdown',ev=>{ const r=mm.getBoundingClientRect(); centerOn((ev.clientX-r.left)/r.width*MW*T,(ev.clientY-r.top)/r.height*MH*T); const mv=e2=>centerOn((e2.clientX-r.left)/r.width*MW*T,(e2.clientY-r.top)/r.height*MH*T); mm.addEventListener('pointermove',mv); const up=()=>{ mm.removeEventListener('pointermove',mv); window.removeEventListener('pointerup',up); }; window.addEventListener('pointerup',up); });
document.querySelectorAll('[data-pan]').forEach(b=>{ let iv; const go=()=>{ const [dx,dy]=b.dataset.pan.split(',').map(Number); G.cam.x=clamp(G.cam.x+dx*40,0,MW*T-VW); G.cam.y=clamp(G.cam.y+dy*40,0,MH*T-VH); }; b.addEventListener('pointerdown',()=>{ go(); iv=setInterval(go,120); }); ['pointerup','pointerleave'].forEach(t=>b.addEventListener(t,()=>clearInterval(iv))); });
function scrollCam(dt){ const sp=260*dt; let dx=0,dy=0; if(keys['arrowleft']||keys['a']) dx-=sp; if(keys['arrowright']||keys['d']) dx+=sp; if(keys['arrowup']||keys['w']) dy-=sp; if(keys['arrowdown']||keys['s']) dy+=sp;
  if(mouse.in && mouse.type==='mouse' && !drag){ // wide edge zones: the deeper into the zone, the faster
    const zx=Math.max(36,VW*.1), zy=Math.max(28,VH*.12), f=d=>.3+.7*clamp(d,0,1); const es=330*dt;
    if(mouse.x<zx) dx-=es*f((zx-mouse.x)/zx); if(mouse.x>VW-zx) dx+=es*f((mouse.x-(VW-zx))/zx);
    if(mouse.y<zy) dy-=es*f((zy-mouse.y)/zy); if(mouse.y>VH-zy) dy+=es*f((mouse.y-(VH-zy))/zy); }
  G.cam.x=clamp(G.cam.x+dx,0,MW*T-VW); G.cam.y=clamp(G.cam.y+dy,0,MH*T-VH); }

/* ---------- HUD ---------- */
function hud(){
  const a=AGES[G.age]; const r=G.res; const bread=(G.P/100)*(G.age>=2?2:0);
  const chips=[
    ['wood',`${fmt(r.wood)}`,'Wood'],['food',`${fmt(r.food)}`,'Food'],['metal',`${fmt(r.metal)}`,'Metal'],
    ...(a.money?[['money',`${fmt(r.money)}`,a.money]]:[]),
    ['people',`${popUsed()}/${popCap()}`,'Population'],
  ];
  $('#res').innerHTML = chips.map(([ic,v,l])=>`<div class="rc" title="${l}"><canvas width="8" height="8" data-ic="${ic}"></canvas><b>${v}</b></div>`).join('') +
    `<div class="rc wide"><small>Age</small><b style="color:var(--gold)">${a.name}</b></div>` +
    `<div class="rc" title="How much people believe in your money"><small>Trust</small><b class="${G.trust<35?'bad':''}">${Math.round(G.trust)}</b></div>` +
    `<div class="rc" title="Happy villagers work faster"><small>Happy</small><b class="${G.happy<35?'bad':''}">${Math.round(G.happy)}</b></div>` +
    (G.age>=5 && !(G.path==='venus'&&G.age===6)?`<div class="rc" title="Share of homes owned by the Index"><small>Index owns</small><b class="${indexHouseShare()>.3?'bad':''}">${Math.round(indexHouseShare()*100)}%</b></div>`:'') +
    (G.age===6&&G.path==='venus'?`<div class="rc" title="How much of everyone's needs automation and farms provide"><small>Needs met</small><b class="${(G.needs||0)<.9?'bad':'good'}">${Math.round((G.needs||0)*100)}%</b></div><div class="rc" title="How much power the people who run the planning system hold"><small>Planner power</small><b class="${G.elite>50?'bad':''}">${Math.round(G.elite)}</b></div>`:'') + (G.age===6&&G.path==='cbdc'?`<div class="rc" title="How much of their lives people can keep to themselves"><small>Privacy</small><b class="${G.privacy<40?'bad':''}">${Math.round(G.privacy)}</b></div>`:'') + (G.age===6?`<div class="rc"><small>Earth health</small><b class="good">${Math.round(G.earth)}</b></div><div class="rc"><small>Energy</small><b class="${energy()<0?'bad':''}">${energy()} spare</b></div>`:'') +
    (G.debt>0?`<div class="rc"><small>Debt</small><b class="bad">${fmt(G.debt)} food</b></div>`:'');
  $('#res').querySelectorAll('canvas[data-ic]').forEach(c=>{ const x=c.getContext('2d'); x.drawImage(ICONC[c.dataset.ic],0,0); });
  econBox(); const sp=null; if(sp){ const h=G.priceHist; const mx2=Math.max(...h), mn=Math.min(...h); sp.innerHTML=`<svg viewBox="0 0 60 14" width="60" height="14"><polyline fill="none" stroke="#f4c542" stroke-width="1.5" points="${h.map((v,i)=>`${(i/(Math.max(1,h.length-1))*60).toFixed(1)},${(13-(v-mn)/Math.max(1,mx2-mn)*12).toFixed(1)}`).join(' ')}"/></svg>`; }
  // quests
  const qs=QUESTS[G.age]||[]; while(G.qi<qs.length && qs[G.qi].done()) G.qi++;
  $('#quests').innerHTML=`<h3>Goals · ${a.name}</h3>`+(G.qi?`<div class="q done"><i>✓</i><span>${G.qi} of ${qs.length} done</span></div>`:'') + qs.map((q,i)=>i<G.qi||i>G.qi+1?'':`<div class="q ${i===G.qi?'now':''}"><i>${i===G.qi?'▶':'·'}</i><span>${q.t}</span></div>`).join('') + (G.age<6?`<div class="q"><i>★</i><span>Advance: ${a.upText}</span></div>`:'');
}
let panelSig='';
function refreshPanel(force){
  const sel=G.sel.map(byId).filter(Boolean); G.sel=sel.map(e=>e.id);
  const sig=JSON.stringify([sel.map(e=>e.id+':'+(e.built>=1)+':'+e.owner),G.age,force?Math.random():0, sel[0]&&sel[0].queue?sel[0].queue.length:0, G.goldStd]);
  if(sig===panelSig && !force) { updateButtons(); return; } panelSig=sig;
  const P=$('#panel'); let h='';
  if(!sel.length){ h=`<div class="pi"><b>Nothing selected</b><p>Click a villager, or click and drag a box around several villagers or soldiers. Double-click one to select all of its kind on screen. Right-drag the map to move around. Then click a tree, berry bush, rock or open ground to give an order. Click a building to use it.</p></div>`; }
  else if(sel[0].kind==='unit'){
    const us=sel.filter(e=>e.kind==='unit'); const u=us[0]; const d=UNIT[u.type];
    h=`<div class="pi"><b>${us.length>1?`${us.length} units`:d.name}${u.owner!=='p'?(u.type==='agent'?' (The Index)':' (enemy)'):''}</b><p>${u.type==='agent'?`Index agents walk to a house and buy it. Its family then pays rent to the fund.`: u.owner==='p'? (u.type==='villager'?`Click a resource to gather, a foundation to build, or a farm to work. Or build something:`:`Guards attack raiders nearby automatically. Click a raider to focus.`) : `A raider. Send guards to stop it.`}</p></div>`;
    if(u.type==='agent') h+=`<div class="acts"><button class="act" data-do="refuse"><b>Refuse the offer</b><small>Costs 40 ${resName('money')}. The agent leaves.</small></button></div>`;
    if(us.some(x=>x.type==='villager'&&x.owner==='p')){ h+=`<div class="acts">`+BUILD_ORDER.filter(t=>BLD[t].age<=G.age && (!BLD[t].path || (G.age>=6 && BLD[t].path.includes(G.path))) && !(G.age===6&&t==='house'&&G.path!=='cbdc') && !(G.age>=5&&(t==='temple')) && !(G.path==='venus'&&G.age===6&&['mint','market','bank','centralbank','tradepost','node'].includes(t)) ).map(t=>`<button class="act" data-build="${t}" title="${BLD[t].name}: ${BLD[t].desc} Costs ${costTxt(costOf(t))}."><canvas width="8" height="8" data-ic="${BLD[t].icon}"></canvas><b>${BLD[t].name}</b><small>${costTxt(costOf(t))}</small></button>`).join('')+`</div>`; }
  } else if(sel[0].kind==='bld'){
    const b=sel[0], d=BLD[b.type];
    h=`<div class="pi"><b>${d.name}${b.owner==='index'?' · owned by the Index':''}</b><p>${b.built<1?`Under construction: ${Math.round(b.built*100)}%. Select villagers and click it to help build.`: b.owner==='index'?`This family pays rent to a fund. ${G.age===6?'Buy it back for the community.':'Build a Commons Hall nearby to protect other homes.'}`: d.desc}</p>${b.type==='bank'?`<p class="stat">Reserves ${fmt(G.reserves)} metal · notes printed ${fmt(G.notes)} · reserve ratio <b class="${G.notes&&G.reserves/G.notes<.3?'bad':''}">${G.notes?Math.round(G.reserves/G.notes*100)+'%':'—'}</b></p>`:''}${b.type==='mint'?`<p class="stat">Silver in each coin: <b class="${G.purity<60?'bad':''}">${G.purity}%</b></p>`:''}${b.type==='centralbank'?`<p class="stat">Gold standard: <b>${G.goldStd?'ON':'OFF'}</b></p>`:''}</div>`;
    const museum = G.path==='venus' && G.age===6 && ['mint','market','bank','centralbank','tradepost'].includes(b.type);
    if(museum) h+=`<div class="acts"><p style="color:var(--dim)">A museum now. Money is no longer used here.</p></div>`;
    if(b.built>=1 && b.owner==='p' && !museum){ h+=`<div class="acts">`;
      for(const u of d.train||[]) h+=`<button class="act" data-train="${u}"><canvas width="8" height="8" data-ic="${u==='guard'||u==='archer'?'force':'people'}"></canvas><b>Train ${UNIT[u].name}</b><small>${costTxt(costOf(u))}${b.queue.length?` · queue ${b.queue.length}`:''}</small></button>`;
      for(const k of d.actions||[]){ const A=ACTIONS[k]; if(A.need && !A.need()) continue; h+=`<button class="act" data-act="${k}"><b>${typeof A.label==='function'?A.label():A.label}</b><small>${typeof A.sub==='function'?A.sub():A.sub}</small></button>`; }
      if(d.market) for(const k of ['food','wood','metal']){ const base={food:60,wood:60,metal:120}[k]*G.P/100; h+=`<button class="act" data-buy="${k}"><b>Buy 100 ${k}</b><small>${fmt(base)} ${resName('money')}</small></button><button class="act" data-sell="${k}"><b>Sell 100 ${k}</b><small>+${fmt(base*.7)} ${resName('money')}</small></button>`; }
      if(b.type==='tc' && G.age<6) h+=`<button class="act age" data-ageup="1"><b>Advance to the ${AGES[G.age+1].name}</b><small>${AGES[G.age].upText}</small></button>`;
      h+=`</div>`; }
    if(b.owner==='index' && G.age===6) h+=`<div class="acts"><button class="act" data-buyback="${b.id}"><b>Buy the house back</b><small>120 sats</small></button></div>`;
  } else { const r=sel[0]; h=`<div class="pi"><b>${{wood:'Tree',food:'Berry bush',metal:G.age>=4?'Gold & silver ore':'Silver ore',junk:'Junk pile'}[r.k]}</b><p>${Math.round(r.amt)} left. Select villagers, then click this to gather.${r.k==='junk'?' Junk goes to an Upcycling Hub.':''}</p></div>`; }
  P.innerHTML=h;
  P.querySelectorAll('canvas[data-ic]').forEach(c=>c.getContext('2d').drawImage(ICONC[c.dataset.ic]||ICONC.coin,0,0));
  P.querySelectorAll('[data-build]').forEach(bt=>bt.onclick=()=>startPlace(bt.dataset.build));
  P.querySelectorAll('[data-train]').forEach(bt=>bt.onclick=()=>{ const b=sel[0]; const u=bt.dataset.train; if(b.queue.length>=5) return toast(`Queue is full.`); if(!pay(costOf(u))) return; b.queue.push({u,t:UNIT[u].time}); refreshPanel(true); });
  P.querySelectorAll('[data-act]').forEach(bt=>bt.onclick=()=>{ ACTIONS[bt.dataset.act].run(sel[0]); G.trust=clamp(G.trust,0,100); refreshPanel(true); });
  P.querySelectorAll('[data-buy]').forEach(bt=>bt.onclick=()=>{ const k=bt.dataset.buy; const price=Math.round({food:60,wood:60,metal:120}[k]*G.P/100); if(!pay({money:price})) return; G.res[k]+=100; refreshPanel(true); });
  P.querySelectorAll('[data-sell]').forEach(bt=>bt.onclick=()=>{ const k=bt.dataset.sell; if(G.res[k]<100) return toast(`You need 100 ${k}.`); G.res[k]-=100; G.res.money+=Math.round({food:60,wood:60,metal:120}[k]*G.P/100*.7); refreshPanel(true); });
  P.querySelectorAll('[data-ageup]').forEach(bt=>bt.onclick=()=>{ ageUp(); refreshPanel(true); });
  P.querySelectorAll('[data-buyback]').forEach(bt=>bt.onclick=()=>{ const b=byId(+bt.dataset.buyback); if(!pay({money:120})) return; b.owner='p'; G.elite=Math.max(0,G.elite-4); toast(`The house belongs to its family again.`); refreshPanel(true); });
  P.querySelectorAll('[data-do="refuse"]').forEach(bt=>bt.onclick=()=>{ const ag=sel[0]; if(!pay({money:40})) return; ag.leaving=true; ag.target=null; ag.path=[]; G.flags.refused=true; G.sel=[]; toast(`Offer refused. The agent leaves.`); refreshPanel(true); });
  updateButtons();
}
function updateButtons(){ $('#panel').querySelectorAll('[data-build]').forEach(b=>b.classList.toggle('poor',!canAfford(costOf(b.dataset.build)))); $('#panel').querySelectorAll('[data-train]').forEach(b=>b.classList.toggle('poor',!canAfford(costOf(b.dataset.train)))); $('#panel').querySelectorAll('[data-ageup]').forEach(b=>b.classList.toggle('poor',!canAgeUp())); }

/* ---------- save ---------- */
function save(){ try{ const s={...G, tiles:Array.from(G.tiles), uid}; localStorage.setItem('openledger-save', JSON.stringify(s)); }catch(e){} }
function load(){ try{ const s=JSON.parse(localStorage.getItem('openledger-save')); if(!s||!s.ents) return false; uid=s.uid; delete s.uid; s.tiles=new Uint8Array(s.tiles); G=s; applyPath(G.path||'ledger'); rebuildOcc(); tileCache=null; bldCache={}; return true; }catch(e){ return false; } }

/* ---------- main loop ---------- */
let last=performance.now(), saveAcc=0, uiAcc=0;
function frame(now){
  const dt=Math.min(.05,(now-last)/1000); last=now;
  if(G){
    if(!paused && $('#modal').hidden && !G.over){
      const total=dt*G.speed, n=Math.ceil(total/.05), sdt=total/n; // small sub-steps keep fast speeds stable
      for(let k=0;k<n && !G.over && $('#modal').hidden;k++){ G.t+=sdt; secAcc+=sdt;
        for(const e of [...G.ents]){ if(e.kind==='unit') updateUnit(e,sdt); else if(e.kind==='bld') updateBld(e,sdt); }
        while(secAcc>=1){ secAcc-=1; econTick(); } }
      saveAcc+=dt; if(saveAcc>15){ saveAcc=0; save(); }
    }
    scrollCam(dt);
    render();
    for(const p of pings){ p.life-=dt; const X=p.x-G.cam.x, Y=p.y-G.cam.y; cx.strokeStyle=p.c; cx.globalAlpha=Math.max(0,p.life*2); cx.beginPath(); cx.ellipse(X,Y,8*(1-p.life),4*(1-p.life),0,0,Math.PI*2); cx.stroke(); cx.globalAlpha=1; }
    for(let i=pings.length-1;i>=0;i--) if(pings[i].life<=0) pings.splice(i,1);
    uiAcc+=dt; if(uiAcc>.3){ uiAcc=0; fitView(); hud(); refreshPanel(false); }
  }
  requestAnimationFrame(frame);
}
const SPEEDS=[.5,1,2,3,5,10]; $('#speed').onclick=()=>{ const i=SPEEDS.indexOf(G.speed); G.speed=SPEEDS[(i+1)%SPEEDS.length]; $('#speed').textContent=`×${G.speed}`; }; $('#speed').title='Click to change game speed: ×0.5, ×1, ×2, ×3, ×5, ×10';
$('#help').onclick=()=>{ pause(true); modal(HELP_HTML+`<div class="choices"><button class="btn go" id="ok">Back to the game</button></div>`, el=>el.querySelector('#ok').onclick=closeModal); };
$('#learn').onclick=()=>{ pause(true); modal(LEARN_HTML+`<div class="choices"><button class="btn go" id="ok">Back to the game</button></div>`, el=>el.querySelector('#ok').onclick=closeModal); };
function title(){
  const has=(()=>{ try{ return !!localStorage.getItem('openledger-save'); }catch(e){ return false; } })();
  newGame(); paused=true;
  modal(`<span class="yr">A pixel strategy game about money, power and what comes next</span><h2 class="big">Open Ledger</h2>
    <p>Grow a village from barter to bitcoin. Gather, build and defend in real time while your town lives through 5,000 years of money: clay ledgers, coins, paper, gold, fiat and the open ledger. See how money started, how it drifted, and what it could become.</p>
    <div class="choices"><button class="btn go" id="new">New game ▶</button>${has?'<button class="btn" id="cont">Continue saved game</button>':''}<button class="btn" id="how">How to play</button></div>`,
    el=>{ el.querySelector('#new').onclick=()=>{ closeModal(); applyPath('ledger'); newGame(); story(1); };
      const c=el.querySelector('#cont'); if(c) c.onclick=()=>{ if(load()){ closeModal(); } else { toast(`Couldn't load the save.`); } };
      el.querySelector('#how').onclick=()=>modal(HELP_HTML+`<div class="choices"><button class="btn go" id="b">Start ▶</button></div>`, e2=>e2.querySelector('#b').onclick=()=>{ closeModal(); newGame(); story(1); }); });
}

/* ---------- wall lines ---------- */
function wallLine(d){ const x0=Math.floor(d.sx/T), y0=Math.floor(d.sy/T); if(!d.moved) return [[x0,y0]];
  const x1=Math.floor(d.ex/T), y1=Math.floor(d.ey/T); const out=[];
  if(Math.abs(x1-x0)>=Math.abs(y1-y0)){ const s=Math.sign(x1-x0)||1; for(let x=x0;x!==x1+s;x+=s) out.push([x,y0]); }
  else { const s=Math.sign(y1-y0)||1; for(let y=y0;y!==y1+s;y+=s) out.push([x0,y]); }
  return out.slice(0,40); }
function placeWalls(tiles,keep){ let first=null, n=0, short=false;
  for(const [x,y] of tiles){ if(!canPlace('wall',x,y)) continue; if(!pay(costOf('wall'))){ short=true; break; }
    const b=addBld('wall',x,y,'p',0); n++; first=first||b;
    for(const u of G.ents) if(u.kind==='unit'&&Math.floor(u.x/T)===x&&Math.floor(u.y/T)===y){ const [fx,fy]=freeTileNear(x,y); u.x=(fx+.5)*T; u.y=(fy+.5)*T; } }
  if(!n){ toast(short?`Not enough wood for a wall.`:`Can't build a wall there.`); return; }
  if(short) toast(`Ran out of wood after ${n} wall pieces.`);
  const vs=selUnits().filter(u=>u.type==='villager'); command(vs.length?vs:[nearestIdleVillager(first)].filter(Boolean), first);
  if(!keep){ G.place=null; $('#hint').hidden=true; } }
const _renderW=render; render=function(){ _renderW(); if(G&&['wall','canal','levee'].includes(G.place)&&drag&&drag.moved&&!drag.pan){ for(const [x,y] of wallLine(drag)){ const ok=canPlace(G.place,x,y); cx.fillStyle=ok?'rgba(108,192,112,.45)':'rgba(224,82,77,.45)'; cx.fillRect(x*T-G.cam.x,y*T-G.cam.y,T,T); } } };

/* ---------- zoom: mouse wheel (toward the pointer) or + / - keys ---------- */
function zoomBy(f,mx=.5,my=.5){ if(!G) return; const wx=G.cam.x+mx*VW, wy=G.cam.y+my*VH; const st=cv.parentElement; const fill=Math.floor(MW*T*(st.clientHeight-6)/Math.max(1,st.clientWidth-6)); const n=clamp(Math.round(VH*f),160,Math.min(560,MH*T,fill)); if(n===VH) return;
  VH=n; fitView(); G.cam.x=clamp(wx-mx*VW,0,Math.max(0,MW*T-VW)); G.cam.y=clamp(wy-my*VH,0,Math.max(0,MH*T-VH)); }
cv.addEventListener('wheel',ev=>{ ev.preventDefault(); const r=cv.getBoundingClientRect(); zoomBy(ev.deltaY>0?1.12:1/1.12,(ev.clientX-r.left)/r.width,(ev.clientY-r.top)/r.height); },{passive:false});
document.addEventListener('keydown',e=>{ if(!G||!$('#modal').hidden) return; if(e.key==='+'||e.key==='=') zoomBy(1/1.15); if(e.key==='-'||e.key==='_') zoomBy(1.15); });
