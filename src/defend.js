/* ===================== DEFEND · guards ride out to wherever the town is attacked =====================
   Before, guards and archers only fought raiders within seven tiles of where they stood, so a raid on
   the far side of town went unanswered. Now any guard or archer without a fight looks for the nearest
   raider that threatens the town (anywhere near your buildings or people), spreads out so several
   attacks are all met, and walks back to its post when the danger is over. A guard you sent somewhere
   by hand keeps that order until it arrives. */
function townThreats(){ if(G._thrT===G.t) return G._thr; G._thrT=G.t;
  const mine=G.ents.filter(e=>e.owner==='p'&&(e.kind==='bld'||e.kind==='unit'));
  const near=(r)=>mine.some(e=>{ const x=e.kind==='bld'?(e.tx+e.w/2)*T:e.x, y=e.kind==='bld'?(e.ty+e.h/2)*T:e.y; return Math.hypot(r.x-x,r.y-y)<T*16; });
  G._thr=G.ents.filter(e=>e.kind==='unit'&&e.owner==='enemy'&&e.type!=='agent'&&e.hp>0&&(e.type==='raider'||near(e)));
  return G._thr; }
function pickThreat(u,th){ const load={}; for(const e of G.ents) if(e.kind==='unit'&&e.owner==='p'&&e.target&&e!==u) load[e.target]=(load[e.target]||0)+1;
  let best=null, bs=1e12; for(const t of th){ const s=Math.hypot(t.x-u.x,t.y-u.y)+(load[t.id]||0)*T*6; if(s<bs){ bs=s; best=t; } } return best; }
const _updFighterD=updateFighter; updateFighter=function(u,dt){
  if(u.type==='guard'||u.type==='archer'){
    const cur=u.target?byId(u.target):null;
    const ordered=u.state==='move'&&!u.returning&&!u.patrol&&u.path.length;   // the player's own order comes first
    if((!cur||cur.hp<=0)&&!ordered){ u.scanT=(u.scanT||0)-dt;
      if(u.scanT<=0){ u.scanT=.5; const th=townThreats();
        if(th.length){ const t=pickThreat(u,th); if(t){ if(!u.post&&!u.returning) u.post=[Math.floor(u.x/T),Math.floor(u.y/T)]; u.patrol=false; u.target=t.id; u.state='chase'; u.returning=false; u.path=[]; u.defending=1; } }
        else if(u.defending&&u.post){ u.defending=0; u.returning=true; if(!goTo(u,atTile(u.post[0],u.post[1]))){ const [fx,fy]=freeTileNear(u.post[0],u.post[1]); goTo(u,{fn:(x,y)=>Math.abs(x-fx)<=1&&Math.abs(y-fy)<=1}); } u.state='move'; } } }
    if(u.returning&&!u.path.length){ u.returning=false; u.post=null; if(u.state==='move') u.state='idle'; }
  }
  return _updFighterD(u,dt); };

/* On watch: when there is no danger, soldiers don't just stand still. Each one walks a short beat around
   its own spot (where it was trained or where you last sent it), stops, looks around, and moves on.
   Any threat ends the patrol at once, and a new order from you sets a new spot. */
const _updFighterW=updateFighter; updateFighter=function(u,dt){
  if((u.type==='guard'||u.type==='archer')&&u.owner==='p'){
    if(u.patrol&&u.state!=='move') u.patrol=false;
    const free=u.state==='idle'&&!u.path.length&&!(u.target&&byId(u.target))&&!u.returning;
    if(free){ if(!u.home) u.home=[Math.floor(u.x/T),Math.floor(u.y/T)]; if(u.patrolT==null) u.patrolT=2+Math.random()*6; u.patrolT-=dt;
      if(u.patrolT>2&&u.patrolT-dt<=2) u.face=-(u.face||1); // look the other way
      if(u.patrolT<=0){ u.patrolT=7+Math.random()*9; const [hx,hy]=u.home;
        for(let k=0;k<6;k++){ const x=hx+Math.round((Math.random()-.5)*10), y=hy+Math.round((Math.random()-.5)*10); if(x<1||y<1||x>=MW-1||y>=MH-1||!passable(x,y)) continue;
          if(goTo(u,atTile(x,y))){ if(u.path.length>16){ u.path=[]; continue; } u.state='move'; u.patrol=true; break; } } } }
  }
  return _updFighterW(u,dt); };
const _cmdW=command; command=function(units,target,tx,ty){ const r=_cmdW(units,target,tx,ty); for(const u of units) if(u&&(u.type==='guard'||u.type==='archer')){ u.patrol=false; u.patrolT=12; if(!target&&tx!=null) u.home=[tx,ty]; } return r; };
