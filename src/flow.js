/* ===================== FLOW · less grind, fewer interruptions =====================
   1) Off-duty soldiers chop wood, mine and pick berries near their post (half a villager's speed).
      Any threat stops the work at once.
   2) Shorter nights.
   3) Upgraded storehouses and town centres add 25% to every load dropped there, per level.
   4) Safety net: if the next age has been blocked by one resource for a while, help arrives.
   5) Pop-ups that open by themselves are limited to one every few minutes and never during a raid.
      Others wait behind a "decisions waiting" button. A toolbar switch makes them rarer still.
   6) A bar in the goals box shows progress to the next age, with reward chests at 25, 50 and 75%. */

/* ---------- 1) off-duty soldiers work ---------- */
function needK(){ const r=typeof ageReserve==='function'?ageReserve():{}; let best='wood', gap=-1e9;
  for(const k of ['wood','metal','food']){ const g=(r[k]||0)-G.res[k]; if(g>gap){ gap=g; best=k; } } return gap>0?best:'wood'; }
const _updFighterF=updateFighter; updateFighter=function(u,dt){
  if((u.type==='guard'||u.type==='archer')&&u.owner==='p'){
    const danger=typeof townThreats==='function'&&townThreats().length>0;
    if(danger||(u.target&&byId(u.target))||u.returning){ u.workR=null; u.working=false; u.calmT=0; return _updFighterF(u,dt); }
    u.calmT=(u.calmT||0)+dt;
    if(u.workR){ const r=byId(u.workR);
      if(!r||r.amt<=0){ u.workR=null; u.working=false; }
      else if(u.state==='move'&&u.path.length){ return _updFighterF(u,dt); }
      else if(Math.hypot((r.tx+.5)*T-u.x,(r.ty+.5)*T-u.y)<T*1.8){ u.working=true; u.anim+=dt*3; u.face=(r.tx+.5)*T<u.x?-1:1; u.state='idle';
        u.wk=(u.wk||0)+dt*gatherRate()*.3; if(u.wk>=.9){ u.wk=0; r.amt--; G.res[r.k]+=1; if(G.stats&&G.stats[r.k]!=null) G.stats[r.k]+=1; u.got=(u.got||0)+1;
          if(u.got>=10){ u.got=0; floatText(u.x,u.y-8,`+10`); }
          if(r.amt<=0){ G.ents=G.ents.filter(e=>e!==r); rebuildOcc(); u.workR=null; u.working=false; } }
        return; }
      else { u.workR=null; u.working=false; } }
    if(u.calmT>12&&u.state==='idle'&&!u.path.length&&!u.workR){ u.findT=(u.findT||0)-dt;
      if(u.findT<=0){ u.findT=6; const home=u.home||[Math.floor(u.x/T),Math.floor(u.y/T)]; const hp={x:(home[0]+.5)*T,y:(home[1]+.5)*T};
        let r=nearestRes(u,needK(),hp)||nearestRes(u,'wood',hp);
        if(r&&Math.hypot(r.tx-home[0],r.ty-home[1])<=9&&goTo(u,nearRect(r))){ if(u.path.length>20){ u.path=[]; } else { u.workR=r.id; u.state='move'; u.patrol=true; return _updFighterF(u,dt); } } } }
  }
  return _updFighterF(u,dt); };
const _drawUnitF=drawUnit; drawUnit=function(u){ _drawUnitF(u); if(!u.working||u.kind!=='unit') return; const X=Math.round(u.x), Y=Math.round(u.y), f=u.face<0?-1:1, up=Math.floor(G.t*3+u.id)%2;
  cx.fillStyle='#8a6a44'; cx.fillRect(X+f*4,Y-(up?9:6),1,5); cx.fillStyle='#cfd3da'; cx.fillRect(X+f*4-(f<0?1:0),Y-(up?10:6),2,2); };

/* ---------- 2) shorter nights ---------- */
isNight=function(){ return Math.sin(G.t/120*Math.PI*2-1.2)>.8; };

/* ---------- 3) upgraded drop-off buildings add to each load ---------- */
const _deliverF=deliver; deliver=function(c,d){ if(c&&d&&(d.lvl||1)>1&&c.k!=='junk'){ c={...c,n:Math.round(c.n*(1+.25*((d.lvl||1)-1)))}; } return _deliverF(c,d); };
if(typeof UP_BONUS!=='undefined'){ UP_BONUS.store=`+25% on every load dropped here`; UP_BONUS.tc=`+25% on every load dropped here`; }

/* ---------- 4) safety net ---------- */
const HELP={ wood:n=>`A logging caravan passes through and leaves ${n} wood.`, food:n=>`A good harvest in the hills. Neighbours share ${n} food.`,
  metal:n=>`Miners from the hills trade you ${n} metal for a song.`, money:n=>`An old debt is repaid to the village: ${n} ${resName('money')}.` };
function helpTick(){ if(G.age>=6||G.over) return; const r=ageReserve(); G.short=G.short||{};
  for(const k of ['wood','food','metal','money']){ const gap=(r[k]||0)-G.res[k]; if(gap>0) G.short[k]=(G.short[k]||0)+1; else G.short[k]=0; }
  if(G.t-(G.helpAt??-999)<200) return;
  const k=Object.keys(G.short).filter(k=>G.short[k]>=150).sort((a,b)=>G.short[b]-G.short[a])[0]; if(!k) return;
  const gap=(r[k]||0)-G.res[k]; const n=Math.round(clamp(gap*.5,40,400*G.age)); G.res[k]+=n; G.short[k]=0; G.helpAt=G.t; G.helps=(G.helps||0)+1;
  const tc=tcP(); if(tc) floatText((tc.tx+1.5)*T,tc.ty*T,`+${n}`); celebrate(30); toast(HELP[k](n)); if(typeof logEvt==='function') logEvt(HELP[k](n)); }

/* ---------- 5) fewer, calmer pop-ups ---------- */
const POP_GAP=()=>localStorage.getItem('openledger-pops')==='fewer'?420:210;
function userAct(){ const ev=window.event; return !!ev&&/click|key|pointer|touch|mouse/.test(ev.type); }
function calmNow(){ return !G.over&&!G.ents.some(e=>e.type==='raider'&&e.owner==='enemy')&&G.t-(G.lastPop??-999)>=POP_GAP(); }
function decFind(q){ if(q.k==='news') return typeof NEWS!=='undefined'?NEWS.find(n=>n.id===q.id):null;
  if(q.k==='ins') return q.id;
  const pools=[STORIES, typeof TALE_STORY!=='undefined'?Object.values(TALE_STORY):[], typeof XR!=='undefined'?XR:[]]; for(const p of pools){ const s=p.find(x=>x&&x.id===q.id); if(s) return s; } return null; }
function decPush(k,id){ G.decQ=G.decQ||[]; if(!G.decQ.some(q=>q.k===k&&q.id===id)) G.decQ.push({k,id}); decBadge(); }
let DEC_USER=false;
const _playStoryF=playStory; playStory=function(s){ const now=DEC_USER||userAct()||(typeof STORY_RIOT!=='undefined'&&s===STORY_RIOT);
  if(now||calmNow()){ G.lastPop=G.t; return _playStoryF.apply(this,arguments); } if(s&&s.id) decPush('story',s.id); };
const _playNewsF=playNews; playNews=function(n){ if(DEC_USER||userAct()||calmNow()){ G.lastPop=G.t; return _playNewsF.apply(this,arguments); } if(n&&n.id) decPush('news',n.id); };
const _insMsF=insMilestone; insMilestone=function(id){ if(DEC_USER||userAct()||calmNow()){ G.lastPop=G.t; return _insMsF.apply(this,arguments); } decPush('ins',id); };
function decOpen(){ G.decQ=G.decQ||[]; while(G.decQ.length){ const q=G.decQ.shift(); const x=decFind(q); if(!x) continue;
    if(q.k==='story'&&(((G.storyDone||{})[x.id])||((G.answered||{})[x.id]))) continue;
    DEC_USER=true; try{ if(q.k==='news') playNews(x); else if(q.k==='ins') insMilestone(x); else playStory(x); } finally{ DEC_USER=false; } break; }
  decBadge(); }
let decBtn=null;
(function(){ const st=document.querySelector('.stage'); if(!st) return; const b=document.createElement('button'); b.className='btn'; b.id='decBtn'; b.hidden=true; b.title=`Decisions and news that waited so they wouldn't interrupt you. Open one when you're ready.`; b.onclick=()=>{ if(G&&$('#modal').hidden) decOpen(); }; st.appendChild(b); decBtn=b; })();
function decBadge(){ if(!decBtn||!G) return; const n=(G.decQ||[]).length; decBtn.hidden=!n; if(!n) return; decBtn.innerHTML=''; const s=document.createElement('span'); s.textContent=n===1?`📜 1 decision waiting`:`📜 ${n} decisions waiting`; decBtn.appendChild(s); }
(function(){ const t=$('#tools'); if(!t) return; const b=document.createElement('button'); b.className='btn'; b.id='popBtn'; b.title=`How often stories and news open by themselves`;
  const lab=()=>{ b.innerHTML=''; const s=document.createElement('span'); s.textContent=localStorage.getItem('openledger-pops')==='fewer'?`Pop-ups: fewer`:`Pop-ups: normal`; b.appendChild(s); }; lab();
  b.onclick=()=>{ const f=localStorage.getItem('openledger-pops')==='fewer'; localStorage.setItem('openledger-pops',f?'normal':'fewer'); lab(); toast(f?`Stories and news open every few minutes.`:`Stories and news open less often. The rest wait behind the decisions button.`); };
  t.insertBefore(b,$('#help')||null); })();

/* ---------- 6) progress to the next age, with reward chests ---------- */
const PL={wood:`Wood`,food:`Food`,metal:`Metal`,money:`Money`};
function ageProg(){ const nx=AGES[G.age]; if(!nx||!nx.up||G.age>=6) return null; const parts=[]; const need={}; (nx.upNeed||[]).forEach(t=>need[t]=(need[t]||0)+1);
  for(const t in need) parts.push({l:BLD[t].name,h:Math.min(need[t],count(t)),n:need[t]});
  for(const [k,v] of Object.entries(nx.up)) parts.push({l:k==='money'?(AGES[G.age].money||PL.money):PL[k],h:Math.min(v,Math.floor(G.res[k])),n:v});
  if(nx.upTrust) parts.push({l:`Trust`,h:Math.min(nx.upTrust,Math.round(G.trust)),n:nx.upTrust});
  return {p:parts.reduce((a,x)=>a+x.h/x.n,0)/parts.length, parts}; }
function chestTick(){ const pr=ageProg(); if(!pr) return; G.chest=G.chest&&G.chest.age===G.age?G.chest:{age:G.age,got:{}};
  for(const m of [25,50,75]) if(pr.p*100>=m&&!G.chest.got[m]){ G.chest.got[m]=1; const w=15*G.age, f=15*G.age, c=G.age>=2?25*G.age:0; G.res.wood+=w; G.res.food+=f; if(c) G.res.money+=c; celebrate(40);
    toast(c?`Reward chest! ${m}% of the way to the next age: +${w} wood, +${f} food, +${c} ${resName('money')}.`:`Reward chest! ${m}% of the way to the next age: +${w} wood, +${f} food.`); } }
const _hudF=hud; hud=function(){ _hudF(); if(!G) return; const q=$('#quests'); const pr=ageProg(); if(!q||!pr) return; const pc=Math.round(pr.p*100); const got=(G.chest&&G.chest.age===G.age&&G.chest.got)||{};
  q.insertAdjacentHTML('beforeend',`<div class="agebar"><div class="ab-h"><span>Next age</span> <b>${pc}%</b></div><div class="ab-t"><i style="width:${pc}%"></i>${[25,50,75].map(m=>`<em style="left:${m}%" class="${got[m]?'got':''}" title="Reward chest">🎁</em>`).join('')}</div><div class="ab-p">${pr.parts.map(x=>`<span class="${x.h>=x.n?'ok':''}"><span>${escH(x.l)}</span> ${x.h}/${x.n}</span>`).join('')}</div></div>`); };

const _econFlow=econTick; econTick=function(){ _econFlow(); if(!G||G.over) return; try{ helpTick(); chestTick(); decBadge();
  if((G.decQ||[]).length&&$('#modal').hidden&&!paused&&calmNow()) decOpen(); }catch(e){} };

(function(){ const st=document.createElement('style'); st.textContent=`
#decBtn{position:absolute;left:10px;bottom:56px;z-index:3;background:#151d2ee6;border-color:#9ad;color:#cfe6f7}
body.phone #decBtn{bottom:56px;min-height:40px}
.agebar{margin-top:6px;padding-top:6px;border-top:1px solid var(--edge)} .ab-h{display:flex;justify-content:space-between;font-size:.72rem} .ab-h b{color:var(--gold)}
.ab-t{position:relative;height:8px;background:#0c111c;border:1px solid var(--edge);margin:4px 0 10px} .ab-t i{position:absolute;left:0;top:0;bottom:0;background:linear-gradient(90deg,#3f8a6a,#f4c542)}
.ab-t em{position:absolute;top:-6px;transform:translateX(-50%);font-style:normal;font-size:11px;filter:grayscale(1) brightness(.7)} .ab-t em.got{filter:none}
.ab-p{display:flex;flex-wrap:wrap;gap:3px 8px;font-size:.66rem;color:var(--dim)} .ab-p .ok{color:#8fd19e}`; document.head.appendChild(st); })();
/* final-age council votes: wait for a calm moment (at least two minutes apart, never during a raid) */
const _proposalF=proposal; proposal=function(p){ const calm=!G.ents.some(e=>e.type==='raider'&&e.owner==='enemy')&&G.t-(G.lastPop??-999)>=120;
  if(DEC_USER||userAct()||calm){ G.lastPop=G.t; return _proposalF.apply(this,arguments); } G.govIdx=Math.max(0,(G.govIdx||1)-1); G.govTimer=10; };
