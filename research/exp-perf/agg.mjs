// median of round medians [min-max of round medians] / median of round p95
import fs from 'node:fs'; const g={}; for(const f of fs.readdirSync('results').filter(f=>/-x\d+-r\d/.test(f))){const o=JSON.parse(fs.readFileSync('results/'+f));const key=f.replace(/-r\d.*/,'');(g[key]??=[]).push(o)}
const md=a=>[...a].sort((x,y)=>x-y)[Math.floor(a.length/2)],r=x=>x>=100?Math.round(x):Math.round(x*100)/100;
for(const b of Object.keys(g).filter(k=>!process.argv[2]||k.match(process.argv[2]))){const L=g[b];console.log(`\n## ${b} rounds=${L.length} load=${L.map(o=>o.cpuIdlePct+'/'+o.cpuDuringPct).join(' ')} sec=${L.map(o=>Math.round(o.seconds)).join(' ')}`);
 for(const k of Object.keys(L[0].res).sort()){const row=L.map(o=>o.res[k]);const f=(v)=>v[0]?.median!==undefined?`${r(md(v.map(x=>x.median)))} [${r(Math.min(...v.map(x=>x.median)))}-${r(Math.max(...v.map(x=>x.median)))}] p95 ${r(md(v.map(x=>x.p95)))} n${v[0].n}`:typeof v[0]==='number'?`${r(md(v))}`:'';
 console.log(k.padEnd(28),row[0].median!==undefined?f(row):Object.keys(row[0]).map(x=>x+'='+f(row.map(y=>y[x]))).join(' | '))}}
