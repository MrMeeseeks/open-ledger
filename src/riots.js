/* ===================== RIOTS · unpopular decisions can bring the crowd into the square =====================
   After each story or crossroads answer, the game weighs how angry it made people: how far happiness
   and trust fell, whether the choice was the kind people hate (taxes, bans, seizures, foreign loans,
   machines taking jobs...), and how unhappy the village already was. Angry enough, and some seconds
   later a crowd stops work and marches on the town centre. Then the player must decide what to do:
   give in, negotiate, send the guards, or wait. Each answer has its own price, and the riot and the
   answer both go into the decision chain. Hunger and deep misery can also start a riot on their own. */
GBUSY.add('riot');
CH_KIND.riot=`Riot`;
const RIOT_WORDS=/tax|ban|seiz|nationalis|full power|print|conscript|bond|slave|conditions|capital controls|default|curfew|evict|crush|soldiers|machines|robot|foreign company|pump it|take a cut|look the other way|close the|sell the|sell them|cut |raise/i;
const _riotWrapped=new WeakSet();
for(const s of STORIES) for(const c of (s.choices||[])){ if(_riotWrapped.has(c)) continue; _riotWrapped.add(c);
  const f=c.fx; c.fx=function(){ const h0=G.happy, t0=G.trust; const r=f.apply(this,arguments); try{ riotWeigh(s,c,h0,t0); }catch(e){} return r; }; }

function riotWeigh(s,c,h0,t0){ if(!G||G.age<2||G.riot||G.riotQ) return; if(G.t-(G.lastRiot??-999)<240) return; if(myVillagers().length<6) return;
  const anger=Math.max(0,h0-G.happy)*1.2+Math.max(0,t0-G.trust)+(RIOT_WORDS.test(c.l)?5:0)+(G.happy<45?4:0)+(G.happy<30?5:0)+(G.riotGiveIn||0)*2;
  const p=clamp((anger-6)/16,0,.8); G.riotLastP=p; if(Math.random()<p) G.riotQ={at:G.t+10+Math.random()*12, why:c.l, from:s.title}; }

const riotCrowd=()=>G.riot?G.riot.ids.map(byId).filter(u=>u&&u.state==='riot'):[];
function riotStart(q){ const tc=tcP(); if(!tc) return; const pool=myVillagers().filter(u=>!u.bonded&&!u.outlaw&&!['jail','murder','trek','bridge'].includes(u.state)&&!u.leaving);
  if(pool.length<4) return; pool.sort((a,b)=>(b.temper==='rebel')-(a.temper==='rebel')||Math.random()-.5);
  const n=clamp(Math.round(pool.length*.35),3,14), crowd=pool.slice(0,n);
  for(const u of crowd){ u.state='riot'; u.job=null; u.target=null; u.path=[]; u.riotHit=2+Math.random()*4; }
  G.riot={t:0, dur:75, mode:'wild', why:q.why, from:q.from, ids:crowd.map(u=>u.id), n}; G.riotQ=null; G.lastRiot=G.t; G.riots=(G.riots||0)+1;
  say(crowd[0],pick([`We've had enough!`,`Nobody asked us!`,`To the square!`]),4000);
  banner(`Riot! ${n} villagers have stopped work and are marching on the town centre.`);
  if(typeof logEvt==='function') logEvt(`A riot broke out over "${q.why}".`);
  centerOn((tc.tx+1.5)*T,(tc.ty+1.5)*T);
  let tries=0; const iv=setInterval(()=>{ if(!G||!G.riot){ clearInterval(iv); return; } if($('#modal').hidden||++tries>40){ clearInterval(iv); playStory(STORY_RIOT); } },700); }

function riotEnd(msg){ for(const u of riotCrowd()){ u.state='idle'; u.idleT=0; u.path=[]; } G.riot=null; if(msg) toast(msg); }

function riotUpdate(u,dt){ const R=G.riot, tc=tcP(); if(!R||!tc){ u.state='idle'; u.idleT=0; return; }
  const cxp=(tc.tx+tc.w/2)*T, cyp=(tc.ty+tc.h/2)*T, d=Math.hypot(u.x-cxp,u.y-cyp);
  if(d>T*5.5){ if(!u.path.length||(u.repath=(u.repath||0)-dt)<0){ u.repath=2; const tx=tc.tx+1, ty=tc.ty+1; goTo(u,{fn:(x,y)=>{ const r=Math.hypot(x-tx,y-ty); return r>=2.5&&r<=4.5; }}); } moveAlong(u,dt); return; }
  u.path=[]; u.anim+=dt*6; u.face=Math.sin(G.t*2+u.id)>0?1:-1;
  if(R.mode==='wild'){ u.riotHit-=dt; if(u.riotHit<=0){ u.riotHit=5+Math.random()*5;
      if(Math.random()<.4){ const b=G.ents.filter(e=>e.kind==='bld'&&e.owner==='p'&&e.type!=='tc'&&e.built>=1&&distTo(u,e)<T*6).sort((a,b)=>distTo(u,a)-distTo(u,b))[0];
        if(b&&b.hp>b.maxhp*.3){ b.hp-=Math.round(b.maxhp*.06); b.hit=.25; R.smashed=(R.smashed||0)+1; floatText(u.x,u.y-12,`!`); } }
      else if(Math.random()<.3) say(u,pick([`Nobody listens to us!`,`Bread, not promises!`,`Shame!`,`We want a say!`,`Down with the council!`]),2500); } } }

const _updUnitRiot=updateUnit; updateUnit=function(u,dt){ if(u.state==='riot'&&u.owner==='p'){ u.cool=Math.max(0,(u.cool||0)-dt); return riotUpdate(u,dt); } return _updUnitRiot(u,dt); };
const _cmdRiot=command; command=function(units,target,tx,ty){ const rest=units.filter(u=>{ if(u.state==='riot'){ say(u,`Not until we're heard!`,2000); return false; } return true; }); return _cmdRiot(rest,target,tx,ty); };
const _drawUnitRiot=drawUnit; drawUnit=function(u){ _drawUnitRiot(u); if(u.kind!=='unit'||u.state!=='riot') return; const X=Math.round(u.x), Y=Math.round(u.y), f=Math.floor(G.t*8+u.id)%2;
  const R=(a,b,w,h,col)=>{ cx.fillStyle=col; cx.fillRect(a,b,w,h); };
  if(u.id%2){ R(X+4,Y-15,1,10,'#5a3a22'); R(X+3,Y-18-f,3,3,'#f2a33a'); R(X+4,Y-19-f,1,2,'#ffe08a'); }   // torch
  else { R(X+4,Y-17,1,12,'#5a3a22'); R(X+5,Y-17,6,4,'#e0524d'); } };                                      // red flag

const _econRiot=econTick; econTick=function(){ _econRiot(); if(!G||G.over) return;
  const raiding=G.ents.some(e=>e.type==='raider'&&e.owner==='enemy');
  if(G.riotQ&&!G.riot&&G.t>=G.riotQ.at&&!raiding&&$('#modal').hidden) riotStart(G.riotQ);
  // misery riots: hunger or deep unhappiness, with no decision behind them
  if(!G.riot&&!G.riotQ&&G.age>=2&&(G.t|0)%30===0&&G.t-(G.lastRiot??-999)>300&&myVillagers().length>=8){
    const hungry=G.res.food<5&&popUsed()>10; if((hungry||G.happy<25)&&Math.random()<.25) G.riotQ={at:G.t+5, why:hungry?`empty food stores`:`hard times and no say in them`, from:''}; }
  const R=G.riot; if(!R) return; R.t++;
  if(R.mode==='wild'){ G.res.food=Math.max(0,G.res.food-.3); G.happy=Math.max(0,G.happy-.05); }
  if(!riotCrowd().length) return riotEnd();
  if(R.t>=R.dur){ const m=R.mode; riotEnd(m==='talk'?`The talks are done. The crowd goes home.`:m==='crushed'?`The square is empty. Nobody is talking about it, out loud.`:`The riot burned itself out. People drift back to work.`); } };

function riotChain(l){ if(typeof chainAdd==='function'){ const i=chainAdd({kind:'riot',id:'riot',title:`Riot in the square`,choice:l}); const e=G.chain[i]; if(e&&G.riot) e.why=G.riot.why; } }
const STORY_RIOT={ id:'riot', age:[2,3,4,5,6], need:()=>false, title:`Riot in the square`, watch:['happy','trust','coins'],
  scene:()=>`${G.riot?G.riot.n:'Many'} villagers have stopped work and filled the square, angry about this decision: "${G.riot?G.riot.why:''}". Some carry torches. Stones are hitting windows. They won't go home until you answer them.`,
  choices:[
   {l:`Give in: reverse course and pay them off`, s:`Costs coins. Peace at once.`, fx(){ riotChain(this.l); const pay=Math.min(Math.round(G.res.money),40+popUsed()*3); G.res.money-=pay; G.happy+=10; G.trust+=2; G.riotGiveIn=(G.riotGiveIn||0)+1; G.riotOut=`You paid ${pay} coins and promised to undo it. The crowd cheers and goes home. But people noticed that rioting works, so the next unpopular choice is more likely to bring them back.`; riotEnd(); }, out:()=>G.riotOut},
   {l:`Meet their leaders and negotiate`, s:`Slower, and you must share power a little.`, fx(){ riotChain(this.l); if(G.riot){ G.riot.mode='talk'; G.riot.dur=G.riot.t+20; } G.res.money=Math.max(0,G.res.money-20); G.happy+=5; G.trust+=6; G.riotGiveIn=Math.max(0,(G.riotGiveIn||0)-1); if(typeof sysAdd==='function') sysAdd({commons:1}); G.riotOut=`You sit down with the crowd's leaders. They stop smashing things while you talk, and over the next twenty seconds they drift home with a promise: a seat at the council and a voice in the next big decision.`; }, out:()=>G.riotOut},
   {l:`Send in the guards`, s:`Fast. People will remember.`, fx(){ riotChain(this.l); const gs=G.ents.filter(e=>e.kind==='unit'&&e.owner==='p'&&(e.type==='guard'||e.type==='archer')); const tc=tcP();
      if(!gs.length){ G.trust-=4; if(G.riot) G.riot.dur=Math.max(G.riot.dur,G.riot.t+50); G.riotOut=`You have no guards to send. The crowd hears that you wanted to, and gets angrier. The riot goes on.`; return; }
      if(tc) for(const g of gs.slice(0,6)){ g.target=null; g.state='move'; goTo(g,{fn:(x,y)=>Math.hypot(x-tc.tx-1,y-tc.ty-1)<=4}); }
      if(G.riot){ G.riot.mode='crushed'; G.riot.dur=G.riot.t+6; } G.trust-=10; G.happy-=6; G.elite+=3; if(typeof sysAdd==='function') sysAdd({state:2});
      let dead=''; const c=riotCrowd(); if(c.length&&Math.random()<.35){ const v=pick(c); dead=v.name||`A villager`; killUnit(v); }
      G.riotOut=`The guards march in with clubs and the square empties in minutes.${dead?` ${dead} was killed in the crush.`:''} Order is back. Trust is not.`; }, out:()=>G.riotOut},
   {l:`Wait for it to burn out`, s:`Free, but things get broken.`, fx(){ riotChain(this.l); if(G.riot){ G.riot.mode='wild'; G.riot.dur=Math.max(G.riot.dur,G.riot.t+45); } G.happy-=3; G.riotOut=`You stay inside and wait. For the next minute the crowd smashes windows and raids the stores, then slowly runs out of anger.`; }, out:()=>G.riotOut} ],
  plain:`A riot happens when people feel a decision was forced on them and see no other way to be heard. Rulers usually answer in one of four ways: give in, negotiate, repress, or wait. In 1381 English peasants marched on London over a new poll tax. The king promised reforms, then broke the promise and executed the leaders, but no ruler dared bring back that tax. In 1819 cavalry charged a peaceful crowd at Peterloo in Manchester; 18 people died, and the outrage helped push Britain toward voting reform.`,
  like:`Like a group chat that has been ignored for weeks finally blowing up.`,
  q:`Why does the Peasants' Revolt of 1381 matter, even though it was crushed?`, opts:[`The king was overthrown`,`The poll tax it protested was never brought back`,`It started the Industrial Revolution`], a:1,
  why:[`No: King Richard II stayed on the throne.`,`Right. The revolt lost the battle but won the argument about the tax.`,`No, that came about 400 years later.`],
  idea:`Crowds push back on decisions`, remember:`Rulers can give in, negotiate, repress or wait, and each answer shapes what people try next time.` };
