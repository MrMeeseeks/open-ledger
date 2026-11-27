/* ===================== FIGHTING BACK · HEROES =====================
   Villagers defend themselves when hit (or run if badly hurt), then go back to work.
   A few are born with a talent; anyone who wins three fights earns a hero's name. */
const HERO={ brave:{t:'the Brave', atk:3, hp:90, range:0}, sharp:{t:'Sharp-eye', atk:2.2, hp:70, range:4} };
const FIGHTLINE={ all:[`Not my house!`,`Get away from here!`,`I'll fight!`], kids:[`Get away from my kids!`], worrier:[`Oh no oh no, okay, fine!`], grump:[`Wrong village, friend.`], joker:[`I've had worse Mondays!`] };
const HEROLINE=[`Stand behind me!`,`For the village!`,`I've got this one.`,`Everyone inside!`];
const RUNLINE=[`Run!`,`I'm hurt, I'm hurt!`,`Back to the Town Center!`];
function makeHero(u,kind,earned){ const h=HERO[kind]; u.hero=kind; u.atkMul=h.atk; u.range=h.range||undefined; u.maxhp=h.hp; u.hp=Math.max(u.hp,h.hp*.8);
  if(earned){ flashText(`${u.name} ${h.t}!`); toast(`${u.name} has become a hero: ${u.name} ${h.t}. Hero strength, more health.`); say(u,pick([`I didn't know I could do that.`,`Someone had to.`]),4000);
    lessonOnce('militia',`<b>Ordinary defenders.</b> For most of history villages had no police and no army. Farmers, smiths and bakers formed militias to defend their homes, and some of them became local legends.`); } }
function talentRoll(u){ if(u.talentRolled) return; u.talentRolled=1; if(Math.random()<.12) makeHero(u,Math.random()<.6?'brave':'sharp',false); }
const enemyOf=(e)=>e&&e.kind==='unit'&&(e.owner==='enemy'&&e.type!=='agent'&&e.type!=='caravan' || e.hostile || (e.type==='boar'&&e.hp<e.maxhp));
function nearestEnemy(u,r){ let best=null,bd=T*r; for(const e of G.ents){ if(!enemyOf(e)) continue; const d=Math.hypot(e.x-u.x,e.y-u.y); if(d<bd){ bd=d; best=e; } } return best; }
function startFight(u,e,line){ if(u.job!=='attack'){ u.prevJob=u.prevJob||{target:u.target}; } u.job='attack'; u.target=e.id; u.state='chase'; u.path=[]; u.stroll=false; if(line) say(u,line,2200); }
const _updH=updateUnit; updateUnit=function(u,dt){
  if(u.kind==='unit'&&u.owner==='p'&&u.type==='villager'&&!u.leaving){ if(u.name) talentRoll(u);
    if(u.state==='sleep') u.hp=Math.min(u.maxhp,u.hp+.35*dt);
    const hurt = u.lastHp!=null && u.hp < u.lastHp-.01 && !(u.poison>0 && u.lastHp-u.hp<0.2); u.lastHp=u.hp;
    const fighting=u.job==='attack' && byId(u.target) && byId(u.target).hp>0;
    if(u.hero){ if(!fighting){ u.hp=Math.min(u.maxhp,u.hp+1.2*dt); const e=nearestEnemy(u,6); if(e) startFight(u,e,Math.random()<.4?pick(HEROLINE):null); } }
    else if(u.hp<u.maxhp*.33 && (hurt||fighting)){ // badly hurt: run home
      const tc=G.ents.find(b=>b.type==='tc'); if(tc && u.state!=='flee'){ u.job=null; u.target=null; u.state='flee'; goTo(u,nearRect(tc)); say(u,pick(RUNLINE),2000); } }
    else if(hurt && !fighting){ const e=nearestEnemy(u,2.2); if(e){ const kids=(u.kids||[]).length||(u.partner&&(byId(u.partner)||{}).kids||[]).length; startFight(u,e,pick(kids?FIGHTLINE.kids:(FIGHTLINE[u.trait]||FIGHTLINE.all))); } }
    // raiders right next to someone working: about half stand their ground
    else if(!fighting && u.state!=='flee' && (u.watchT=(u.watchT||0)-dt)<0){ u.watchT=1; const e=nearestEnemy(u,1.8); if(e&&e.owner==='enemy'&&Math.random()<(u.trait==='worrier'?.15:.5)) startFight(u,e,pick(FIGHTLINE.all)); }
    if(u.state==='flee'){ if(moveAlong(u,dt)){ u.state='idle'; u.idleT=0; } u.hp=Math.min(u.maxhp,u.hp+.5*dt); return; }
    // fight over: back to what they were doing
    if(u.job!=='attack' && u.prevJob && u.state==='idle'){ const t=u.prevJob.target?byId(u.prevJob.target):null; u.prevJob=null; if(t && t.kind!=='unit') _command([u],t,t.tx,t.ty); }
  }
  _updH(u,dt); };
// kills: credit the one who landed the blow; three wins make a hero, more make a legend
const _killH=killUnit; killUnit=function(e){ const k=e.lastHitBy?byId(e.lastHitBy):null;
  if(k&&k.kind==='unit'&&k.owner==='p'&&k.type==='villager'&&enemyOf(e)){ k.kills=(k.kills||0)+1;
    if(!k.hero && k.kills>=3) makeHero(k,'brave',true);
    else if(k.hero && k.kills===6){ k.legend=1; k.atkMul+=.8; k.maxhp+=20; flashText(`${k.name} the Legend`); toast(`${k.name} is now a legend of the village.`); }
    if(e.owner==='enemy'){ const w=speakerFor(v=>v!==k); if(w&&Math.random()<.35) say(w,pick([`Did you see ${k.name}?!`,`${k.name} just saved us.`,`Remind me never to annoy ${k.name}.`]),3500); } }
  _killH(e); };
// heroes look the part: a cape, and a star while fighting
const _drawH=drawUnit; drawUnit=function(u){ if(u.hero&&u.type==='villager'&&u.state!=='sleep'){ const X=Math.round(u.x), Y=Math.round(u.y), f=u.face<0?1:-1; cx.fillStyle=u.legend?'#b070d0':'#c0392b'; cx.fillRect(X+f*2-(f<0?2:0),Y-5,3,7); }
  _drawH(u);
  if(u.hero&&u.type==='villager'&&u.state!=='sleep'){ const X=Math.round(u.x), Y=Math.round(u.y);
    if(u.hero==='sharp'){ const fx=u.face<0?X-5:X+4; cx.fillStyle='#8a5a3a'; cx.fillRect(fx+(u.face<0?-1:1),Y-8,1,6); cx.fillStyle='#f1ead2'; cx.fillRect(fx,Y-8,1,6); }
    else { cx.fillStyle='#c4c9d6'; cx.fillRect(X+(u.face<0?-6:4),Y-9,1,7); cx.fillStyle='#8a5a3a'; cx.fillRect(X+(u.face<0?-7:3),Y-3,3,1); }
    if(u.job==='attack'&&(Math.floor(performance.now()/300)%2)){ cx.fillStyle='#f4c542'; cx.fillRect(X,Y-17,1,3); cx.fillRect(X-1,Y-16,3,1); } } };
// the card shows the hero
const _rpH=refreshPanel; refreshPanel=function(force){ _rpH(force); const u=G.sel.length===1?byId(G.sel[0]):null; if(!u||u.type!=='villager'||u.owner!=='p') return; const pi=$('#panel .pi'); if(!pi||pi.querySelector('.hero')) return;
  const el=document.createElement('p'); el.className='hero'; if(!u.hero&&!u.kills&&u.hp>=u.maxhp-1) return;
  el.innerHTML= u.hero ? `<span class="stat" style="color:var(--gold)">Hero: ${u.name} ${u.legend?'the Legend':HERO[u.hero].t}</span> · ${u.kills||0} wins · ${Math.round(u.hp)}/${u.maxhp} health` : (u.kills||u.hp<u.maxhp-1) ? `${u.kills?`${u.kills} win${u.kills>1?'s':''} (3 makes a hero). `:''}Health ${Math.round(u.hp)}/${u.maxhp}.` : '';
  const b=pi.querySelector('b'); b&&b.after(el); };
