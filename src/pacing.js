/* ===================== PACING · questions that don't pile up on a struggling player =====================
   1) A missed quick check never blocks: after one miss the player can ask for the answer, after
      two it is shown (see stories.js). Wrong answers cost nothing.
   2) Questions (stories, news, crossroads) wait while raiders are in the village, and come less
      often when the player is struggling: missed recent quick checks, hungry or unhappy village.
      A player who is doing well gets them at the normal pace. */
function struggle(){ const q=(G.quizLog||[]).slice(-3); const misses=q.filter(x=>!x).length; let s=0;
  if(misses>=2) s+=2; else if(misses===1) s+=1;
  if(G.happy<35) s+=1; if(G.res.food<myVillagers().length*5) s+=1; if((G.deathsRecent||0)>2) s+=1; return s; }
const PACE_KEYS=['storyNext','newsNext','xrNext'];
const _econPace=econTick; econTick=function(){ const before={}; if(G) for(const k of PACE_KEYS) before[k]=G[k];
  _econPace(); if(!G||G.over) return;
  const raid=G.ents.some(e=>e.kind==='unit'&&e.owner==='enemy'&&e.type==='raider');
  for(const k of PACE_KEYS){ if(G[k]==null) continue;
    if(G[k]!==before[k]&&before[k]!==undefined){ const extra=Math.min(240,struggle()*60); if(extra) G[k]+=extra; for(const o of PACE_KEYS) if(o!==k&&G[o]!=null&&G[o]<G.t+60) G[o]=G.t+60; }      // a question just fired: space the next one out
    else if(raid&&G[k]-G.t<10) G[k]=G.t+10; }                                                                             // never during a raid
  if(struggle()>=2&&!G.paceTold){ G.paceTold=1; lessonOnce('pace',`<b>Take your time.</b> Questions now come less often until things settle down. Wrong answers in the quick check never cost you anything: ask to see the answer whenever you like.`); } };
