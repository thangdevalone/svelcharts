import esbuild from 'esbuild'; import { chromium } from 'playwright-core'; import fs from 'node:fs'; import { base } from './build.mjs';
await esbuild.build({ ...base, minify: false, entryPoints: ['src/p.js'], outfile: 'dist/p.js' });
const b = await chromium.launch({ channel: 'chrome', headless: true }); try { const p = await b.newPage({ viewport: { width: 1000, height: 700 } }); await p.setContent('<body></body>'); await p.addScriptTag({ path: 'dist/p.js', type: 'module' }); await p.waitForFunction(() => window.run);
  const r = await p.evaluate(() => window.run()); console.log(JSON.stringify(r, null, 1));
  const c = await p.context().newCDPSession(p); await c.send('Profiler.enable'); await c.send('Profiler.start'); await p.evaluate(() => window.mountv(10000, 'full')); const { profile } = await c.send('Profiler.stop');
  const self = {}, byId = new Map(profile.nodes.map(n => [n.id, n])); profile.samples.forEach((s, i) => { const f = byId.get(s).callFrame, k = f.functionName + ':' + f.lineNumber; self[k] = (self[k] ?? 0) + profile.timeDeltas[i] / 1000; });
  const top = Object.entries(self).sort((a, b) => b[1] - a[1]).slice(0, 14).map(([k, v]) => [k, Math.round(v)]); console.log(top); fs.writeFileSync('results/profile.json', JSON.stringify({ r, top }, null, 1));
} finally { await b.close(); }
