/* ===================== SPECIAL GOODS · each land's own resource, harvested for real =====================
   Every land has one special good lying in the map as deposits that villagers harvest and carry
   to the Town Center or a storehouse, like wood or metal: oil (desert), uranium (mountain),
   fresh water (north), spices (rainforest), pearls (island), clay (valley).
   Oil and uranium run out. The others grow back, but only while a deposit is not stripped:
   below a quarter of its size it stops regrowing for a long while. The Export Works sells from
   the harvested stock at the world price, so income depends on what you harvest. */
const SPEC={
  desert:{n:`oil`,N:`Oil`,renew:false,amt:250,col:['#1a1424','#3a2f4a','#6a5a8a']},
  mountain:{n:`uranium`,N:`Uranium`,renew:false,amt:180,col:['#5a6a50','#7cff6a','#c8ffb8']},
  north:{n:`fresh water`,N:`Fresh water`,renew:true,amt:150,col:['#2b5f8f','#6ab0e0','#e8f6ff']},
  jungle:{n:`spices`,N:`Spices`,renew:true,amt:120,col:['#2f6a2f','#e0602a','#f4c542']},
  island:{n:`pearls`,N:`Pearls`,renew:true,amt:100,col:['#c9b47a','#f0f0f5','#cfe6f7']},
  valley:{n:`clay`,N:`Clay`,renew:true,amt:150,col:['#8a5a3a','#b87a4a','#d8a070']} };
const spec=()=>SPEC[G.land]||SPEC.valley;
for(const b of ['tc','store']) if(BLD[b]&&BLD[b].drop&&!BLD[b].drop.includes('special')) BLD[b].drop.push('special');
if(!LR.includes('special')) LR.push('special');
Object.defineProperty(LED_NAME,'special',{get(){ return G?spec().N:`Special`; },enumerable:true,configurable:true});

// deposits on the map, placed once per game (also for games saved before this existed)
function specSpots(){ const L=G.land, out=[]; const ok=(x,y)=>x>1&&y>5&&x<MW-2&&y<MH-2&&passable(x,y)&&!G.ents.some(e=>(e.kind==='res'||e.kind==='bld')&&Math.abs(e.tx-x)<=1&&Math.abs(e.ty-y)<=1);
  if(L==='desert'||L==='mountain'){ const t=L==='desert'?9:10; for(let i=0;i<G.tiles.length;i++) if(G.tiles[i]===t){ const x=i%MW,y=Math.floor(i/MW); for(const [dx,dy] of [[0,0],[1,0],[-1,0],[0,1],[0,-1]]) if(ok(x+dx,y+dy)){ out.push([x+dx,y+dy]); break; } } }
  const near=(test,n)=>{ for(let i=0;i<4000&&out.length<n;i++){ const x=2+Math.floor(Math.random()*(MW-4)), y=6+Math.floor(Math.random()*(MH-8)); if(ok(x,y)&&test(x,y)) out.push([x,y]); } };
  const nearT=(x,y,t,r)=>{ for(let dy=-r;dy<=r;dy++) for(let dx=-r;dx<=r;dx++){ const a=x+dx,b=y+dy; if(a>=0&&b>=0&&a<MW&&b<MH&&G.tiles[b*MW+a]===t) return true; } return false; };
  if(L==='north') near((x,y)=>nearT(x,y,1,2)&&x<38,6);
  if(L==='jungle') near((x,y)=>G.ents.some(e=>e.kind==='res'&&e.k==='wood'&&Math.abs(e.tx-x)<=2&&Math.abs(e.ty-y)<=2)&&x<40,7);
  if(L==='island') near((x,y)=>nearT(x,y,1,1)&&(x<6||y>MH-7),6);
  if(L==='valley') near((x,y)=>nearT(x,y,2,1)&&x<52,6);
  if(L==='desert'&&out.length<5) near(()=>true,6); if(L==='mountain'&&out.length<4) near((x,y)=>x>40&&x<56,5);
  return out.slice(0,8); }
function specInit(){ if(G.specInit||!G.wildsInit) return; G.specInit=1; const S=spec(); G.res.special=G.res.special||0; G.stats.special=G.stats.special||0;
  const V=vaultOf(), K=keepOf(); if(V.special==null) V.special=0; if(K.special==null) K.special=0;
  for(const [x,y] of specSpots()){ const r=addRes('special',x,y,S.amt); r.max=S.amt; } rebuildOcc(); G.spec0=G.ents.filter(e=>e.kind==='res'&&e.k==='special').length; }
// regrowth for the renewable goods; stripped deposits rest
function specTick(t){ if(t%10) return; const S=spec(); if(!S.renew) return;
  for(const r of G.ents) if(r.kind==='res'&&r.k==='special'){ if(r.amt<r.max*.25){ if(!r.rest){ r.rest=G.t+300; if(!G.specWarned){ G.specWarned=1; banner(`A ${S.n} deposit was stripped bare. It needs years to recover.`);
          lessonOnce('sustain',`<b>Harvest the interest, not the capital.</b> A renewable resource regrows only if enough is left to breed or refill. Take a little and it lasts forever; strip it and it collapses, as Atlantic cod did in 1992. Economists call the safe amount the "sustainable yield".`); } } if(G.t<r.rest) continue; r.rest=0; }
      r.amt=Math.min(r.max,r.amt+Math.max(1,Math.round(r.max*.03))); } }
// the Export Works now sells harvested stock
exportTick=function(t){ if(t%10) return; G.wp=clamp((G.wp||100)+(Math.random()-.5)*12+(100-(G.wp||100))*.05,40,220);
  const n=G.ents.filter(b=>b.type==='export'&&b.owner==='p'&&b.built>=1).reduce((a,b)=>a+(b.lvl||1),0); if(!n) return; const L=landOf();
  const sold=Math.min(Math.floor(G.res.special||0),8*n); if(!sold){ if(!G.expEmpty){ G.expEmpty=1; toast(`The ${BLD.export.name} has nothing to sell. Send villagers to harvest ${spec().n}.`); } return; } G.expEmpty=0;
  G.res.special-=sold; let v=Math.round(sold*2.5*G.wp/100*(L.foreign?1.6:1)*(G.libTake?.5:1)); if(G.sanction>G.t) v=Math.round(v*.4); G.res.money+=v; G.expTot=(G.expTot||0)+v;
  if(L.foreign) G.foreign=Math.min(100,(G.foreign||0)+.1*sold);
  if(G.expTot>400) lessonOnce('dutch',`<b>The resource curse.</b> When one export brings easy money, other trades wither: the currency rises, farms and workshops can't compete, and power gathers around whoever controls the wells. Economists call it "Dutch disease", after the Netherlands' gas boom in the 1960s. Norway avoided the worst by saving its oil money in a fund for the future.`); };
// first harvest: a lesson on finite vs renewable
const _deliverS=deliver; deliver=function(c){ _deliverS(c); if(c&&c.k==='special'&&G){ G.stats.special=(G.stats.special||0)+0; const S=spec();
  if(!S.renew) lessonOnce('finite',`<b>Some riches run out.</b> Oil and uranium took millions of years to form; once pumped or mined, they are gone. Every oil field rises to a peak and then declines. Countries that live on them have to decide: spend it now, or turn it into something that lasts.`);
  else lessonOnce('renew',`<b>Some riches grow back.</b> Water, spices, pearls and clay renew, if you leave enough. Harvest steadily and they pay forever.`); } };

/* ---------- showing it: drawing, info panel, top bar, idle job ---------- */
const _drawResSg=drawRes; drawRes=function(e){ if(e.k!=='special') return _drawResSg(e); const X=e.tx*T, Y=e.ty*T, c=spec().col, L=G.land, f=e.amt/(e.max||1);
  cx.fillStyle='rgba(0,0,0,.2)'; cx.fillRect(X+2,Y+12,12,3);
  if(L==='desert'){ cx.fillStyle='#5a3a22'; cx.fillRect(X+3,Y+2,2,12); cx.fillRect(X+11,Y+2,2,12); cx.fillRect(X+3,Y+2,10,2); cx.fillStyle=c[0]; cx.fillRect(X+5,Y+9,6,5); cx.fillStyle=c[2]; cx.fillRect(X+6,Y+10,2,1); }
  else if(L==='mountain'){ cx.fillStyle='#6a6f60'; cx.fillRect(X+2,Y+6,12,8); cx.fillStyle=c[1]; cx.fillRect(X+4,Y+8,3,3); cx.fillRect(X+9,Y+9,2,2); cx.fillStyle='rgba(124,255,106,.25)'; cx.fillRect(X+1,Y+4,14,11); }
  else if(L==='north'){ cx.fillStyle='#8a8f80'; cx.fillRect(X+2,Y+8,12,6); cx.fillStyle=c[1]; cx.fillRect(X+4,Y+9,8,4); cx.fillStyle=c[2]; cx.fillRect(X+5+Math.floor(G.t*3)%5,Y+10,2,1); }
  else if(L==='jungle'){ cx.fillStyle=c[0]; cx.fillRect(X+3,Y+5,10,9); cx.fillStyle=c[1]; for(const [a,b] of [[4,6],[9,7],[6,10],[11,11]]) cx.fillRect(X+a,Y+b,2,2); cx.fillStyle=c[2]; cx.fillRect(X+7,Y+5,2,2); }
  else if(L==='island'){ cx.fillStyle=c[0]; cx.fillRect(X+2,Y+9,12,5); cx.fillStyle=c[1]; for(const [a,b] of [[4,10],[8,9],[11,11]]) cx.fillRect(X+a,Y+b,2,2); }
  else { cx.fillStyle=c[0]; cx.fillRect(X+2,Y+8,12,6); cx.fillStyle=c[1]; cx.fillRect(X+3,Y+9,10,3); cx.fillStyle=c[2]; cx.fillRect(X+5,Y+9,3,1); }
  if(f<.25&&spec().renew){ cx.fillStyle='rgba(20,20,30,.45)'; cx.fillRect(X+1,Y+4,14,11); } };
const _rpSg=refreshPanel; refreshPanel=function(force){ _rpSg(force); const s=G&&G.sel.map(byId)[0]; if(!s||s.kind!=='res'||s.k!=='special') return; const pi=$('#panel .pi'); if(!pi||pi.querySelector('.spec-i')) return; const S=spec();
  pi.innerHTML=''; const h=document.createElement('b'); h.textContent=S.N; pi.appendChild(h); const p=document.createElement('p'); p.className='spec-i';
  p.textContent=S.renew?(s.amt<s.max*.25?`Stripped bare: ${Math.round(s.amt)} left. It is resting and will not regrow for a while.`:`${Math.round(s.amt)} of ${s.max}. Grows back if you leave at least a quarter.`):`${Math.round(s.amt)} left. This never grows back.`; pi.appendChild(p); };
const _hudS=hud; hud=function(){ _hudS(); if(!G||!G.specInit) return; const el=document.createElement('div'); el.className='rc'; const S=spec(); const left=G.ents.filter(e=>e.kind==='res'&&e.k==='special').reduce((a,e)=>a+e.amt,0);
  el.title=`${S.N}: your land's special good. ${Math.round(left)} left in the ground${S.renew?', and it grows back':', and it never grows back'}. Sold by the ${BLD.export.name}.`;
  el.innerHTML=`<span style="color:${S.col[1]}">◆</span><b>${fmt(Math.floor((G.res.special||0)+((G.vault||{}).special||0)))}</b><small>${S.n}</small>`; const f=$('#res').children[3]; $('#res').insertBefore(el,f||null); };
IDLE_OPTS.splice(4,0,['special',`Special good`]);
const _ledgerHtmlS=ledgerHtml; ledgerHtml=function(){ let h=_ledgerHtmlS(); return h.replace(`>Special good</button>`,`>${spec().N}</button>`); };
const _econSg=econTick; econTick=function(){ _econSg(); if(!G||G.over) return; specInit(); specTick(G.t|0); };

SELFJOB.special=[`Off to the deposits. The world pays well for this.`,`Someone has to dig it out.`,`Careful harvest, steady income.`];
