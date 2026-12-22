import esbuild from 'esbuild'; import zlib from 'node:zlib'; import fs from 'node:fs'; import { base } from './build.mjs';
const react = ['react', 'react-dom', 'react-dom/client', 'react/jsx-runtime', 'react-is', 'scheduler', 'use-sync-external-store/*'], sv = ['svelte', 'svelte/*'];
const out = {}; for (const [name, f, external] of [['react+react-dom hello', 'r-base'], ['recharts minimal (LineChart+Line), react bundled', 'r-min'], ['recharts minimal, react external', 'r-min', react], ['recharts typical, react bundled', 'r-typ'], ['recharts typical, react external', 'r-typ', react], ['svelte hello', 's-base'], ['proto (grid+axes+tooltip), svelte bundled', 's-proto'], ['proto, svelte external', 's-proto', sv]]) {
  const r = await esbuild.build({ ...base, entryPoints: [`size/${f}.js`], external: external ?? [], write: false, metafile: true }); const c = Buffer.from(r.outputFiles[0].contents);
  const by = {}; for (const [k, v] of Object.entries(Object.values(r.metafile.outputs)[0].inputs)) { const m = k.match(/node_modules\/((?:@[^/]+\/)?[^/]+)/)?.[1] ?? 'own'; by[m] = (by[m] ?? 0) + v.bytesInOutput; }
  out[name] = { min: c.length, gzip: zlib.gzipSync(c, { level: 9 }).length, brotli: zlib.brotliCompressSync(c).length, top: Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 7) };
}
fs.writeFileSync('results/size.json', JSON.stringify(out, null, 1)); for (const k in out) console.log(k, out[k].min, out[k].gzip, out[k].brotli, JSON.stringify(out[k].top));
