/* Demolish: remove your own buildings, walls and foundations. Built ones give back half their cost; unfinished ones give back everything. */
const demoOk=b=>!!b&&b.kind==='bld'&&b.owner==='p'&&b.type!=='tc';
const demoSel=()=>G.sel.map(byId).filter(demoOk);
function demoRefund(bs){ const r={}; for(const b of bs){ const c=BLD[b.type].cost||{}; const f=b.built<1?1:.5; for(const k in c) r[k]=(r[k]||0)+Math.floor(c[k]*f); } return r; }
let DEMO=null; // {ids, t}: waiting for the second click
function demolish(bs){ const r=demoRefund(bs); for(const k in r) G.res[k]=(G.res[k]||0)+r[k];
  for(const b of bs){ for(const u of G.ents) if(u.kind==='unit'&&(u.target===b.id||u.target===b||u.craftB===b.id||u.buildT===b.id)){ u.state='idle'; u.idleT=0; u.path=[]; u.target=null; u.craftB=null; }
    floatText((b.tx+b.w/2)*T,(b.ty+b.h/2)*T,`💨`); }
  const gone=new Set(bs); G.ents=G.ents.filter(e=>!gone.has(e)); G.sel=G.sel.filter(id=>byId(id)); rebuildOcc();
  const one=bs.length===1; const nm=BLD[bs[0].type].name;
  toast(one?`${nm} taken down. ${(Object.keys(r).length?costTxt(r):`Nothing`)} returned.`:`${bs.length} buildings taken down. ${(Object.keys(r).length?costTxt(r):`Nothing`)} returned.`);
  if(typeof logEvt==='function') logEvt(one?`The ${nm} was taken down.`:`${bs.length} buildings were taken down.`);
  DEMO=null; refreshPanel(true); }
function demoAsk(){ const bs=demoSel(); if(!bs.length) return; const key=bs.map(b=>b.id).join(',');
  if(DEMO&&DEMO.ids===key&&performance.now()-DEMO.t<4000){ demolish(bs); return; }
  DEMO={ids:key,t:performance.now()}; refreshPanel(true); toast(`Click Demolish again (or press Delete) to confirm.`); }
const _rpDemo=refreshPanel; refreshPanel=function(force){ _rpDemo(force); if(!G) return; const bs=demoSel(); const P=$('#panel'); if(!P||!bs.length||P.querySelector('[data-demo]')) return;
  let acts=P.querySelector('.acts'); if(!acts){ acts=document.createElement('div'); acts.className='acts'; P.appendChild(acts); }
  const armed=DEMO&&DEMO.ids===bs.map(b=>b.id).join(',')&&performance.now()-DEMO.t<4000; const r=demoRefund(bs); const unfinished=bs.every(b=>b.built<1);
  const bt=document.createElement('button'); bt.className='act demo'+(armed?' armed':''); bt.dataset.demo=1;
  const b1=document.createElement('b'); b1.textContent=armed?`Click again to confirm`:bs.length>1?`Demolish ${bs.length} buildings`:unfinished?`Cancel and clear the site`:`Demolish`;
  const s1=document.createElement('small'); const rt=Object.keys(r).length?costTxt(r):`nothing`; s1.textContent=unfinished?`Get back ${rt}. Key: Delete.`:`Get back ${rt}, half the cost. Key: Delete.`;
  bt.append(b1,s1); bt.onclick=demoAsk; acts.appendChild(bt); };
document.addEventListener('keydown',e=>{ if((e.key==='Delete'||e.key==='Backspace')&&G&&$('#modal').hidden&&!/INPUT|TEXTAREA|SELECT/.test((e.target&&e.target.tagName)||'')&&demoSel().length){ e.preventDefault(); demoAsk(); } });
(function(){ const st=document.createElement('style'); st.textContent=`.act.demo{border-color:#8a3a34} .act.demo:hover{border-color:#e0524d} .act.demo.armed{background:#4a1c1a;border-color:#e0524d} .act.demo.armed b{color:#ffb3ad}`; document.head.appendChild(st); })();
