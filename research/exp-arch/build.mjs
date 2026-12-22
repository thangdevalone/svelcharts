import { build } from 'esbuild'; import { compile, compileModule } from 'svelte/compiler'; import fs from 'fs'; import path from 'path';
const dev = process.argv[2] === 'dev', asyncM = process.argv[3] === 'async'; const tag = (dev ? 'dev' : 'prod') + (asyncM ? '-async' : '');
const plug = (generate) => ({ name: 's', setup(b) {
	b.onLoad({ filter: /\.svelte$/ }, (a) => { const r = compile(fs.readFileSync(a.path, 'utf8'), { filename: a.path, generate, dev, experimental: { async: asyncM } }); r.warnings.forEach((w) => console.log('warn', path.basename(a.path), w.code)); return { contents: r.js.code, loader: 'js', resolveDir: path.dirname(a.path) }; });
	b.onLoad({ filter: /\.svelte\.js$/ }, (a) => ({ contents: compileModule(fs.readFileSync(a.path, 'utf8'), { filename: a.path, generate, dev, experimental: { async: asyncM } }).js.code, loader: 'js', resolveDir: path.dirname(a.path) })); } });
for (const g of ['server', 'client']) await build({ entryPoints: [`entry.${g}.js`], bundle: true, format: 'esm', platform: g === 'server' ? 'node' : 'browser', conditions: ['svelte', ...(g === 'client' ? ['browser'] : []), dev ? 'development' : 'production'], outfile: `dist/${tag}/${g}.mjs`, plugins: [plug(g)], logLevel: 'error' });
console.log('built', tag);
