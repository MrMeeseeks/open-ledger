const fs=require('fs');
const mods=['data.js','paths.js','engine.js','view.js','econ.js','people.js','family.js','passions.js','nature.js','heroes.js','autobuild.js','weather.js','wilds.js','river.js','health.js','governance.js','ui2.js','homes.js','canals.js','recovery.js','spirit.js','stories.js','stories2.js','highs.js','consequences.js','reciprocity.js','media.js','rivals.js','multiplayer.js','growth.js','nations.js','power.js','saves.js','cloud.js','deeds.js','ledger.js','chain.js','pacing.js','special.js','craft.js','making.js','defend.js','riots.js','insight.js','vivid.js','tales.js','ux.js','layout.js','demolish.js','flow.js','echoes.js','ask.js','report.js'];
{ const seen={}, dup=[]; for(const f of [...mods,'i18n.js']) for(const m of fs.readFileSync(f,'utf8').matchAll(/^(?:(const|let|class) ([A-Za-z_$][\w$]*)\s*=|function ([A-Za-z_$][\w$]*)\s*\()/gm)){ const n=m[2]||m[3], k=m[1]?'c':'f'; const p=seen[n]; if(p&&(p.k==='c'||k==='c')) dup.push(n+' ('+p.f+' & '+f+')'); if(!p||k==='c') seen[n]={f,k}; } if(dup.length){ console.error('DUPLICATE TOP-LEVEL NAMES:',dup.join(', ')); process.exit(1); } }
const js=mods.map(f=>fs.readFileSync(f,'utf8')).join('\n');
// translations: keys.frozen.tsv (id, src, english) + <lang>/*.tsv (id \t text)
const I='../i18n/'; const keys=new Map(fs.readFileSync(I+'keys.frozen.tsv','utf8').split('\n').filter(Boolean).map(l=>{const [id,,en]=l.split('\t');return [id,en]}));
const data={}; const pseudo=process.argv[3]==='pseudo';
for(const L of ['fa','es']){ const d={}; data[L]=d;
  if(pseudo){ for(const [,en] of keys) d[en]='⟦'+en+'⟧'; continue; }
  const dir=I+L+'/'; if(!fs.existsSync(dir)) continue;
  for(const f of fs.readdirSync(dir).filter(f=>f.endsWith('.txt')).sort()) for(const l of fs.readFileSync(dir+f,'utf8').split('\n')){ const m=l.match(/^(k\d+)\s*[=\t]\s*(.*)$/); if(!m) continue; const id=m[1], v=m[2].trim(); if(keys.has(id)&&v) d[keys.get(id)]=v; } }
const i18n='const I18N_DATA='+JSON.stringify(data)+';\n'+fs.readFileSync('i18n.js','utf8');
fs.writeFileSync(process.argv[2], fs.readFileSync('shell.html','utf8')+'\n<script>\n'+js+'\n'+i18n+'\n/* boot */\nObject.assign(PORTRAIT, PATH_PORTRAITS); fitView(); title(); requestAnimationFrame(frame);\n</script>\n');
fs.writeFileSync('all.js', js);
console.log('fa',Object.keys(data.fa).length,'es',Object.keys(data.es).length,'of',keys.size);
