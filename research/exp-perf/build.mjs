import esbuild from 'esbuild'; import { compile, compileModule } from 'svelte/compiler'; import fs from 'node:fs'; import path from 'node:path';
export const svelte = { name: 'svelte', setup(b) {
  b.onLoad({ filter: /\.svelte$/ }, a => ({ contents: compile(fs.readFileSync(a.path, 'utf8'), { filename: a.path, generate: 'client', dev: false, css: 'injected' }).js.code, loader: 'js', resolveDir: path.dirname(a.path) }));
  b.onLoad({ filter: /\.svelte\.js$/ }, a => ({ contents: compileModule(fs.readFileSync(a.path, 'utf8'), { filename: a.path, generate: 'client', dev: false }).js.code, loader: 'js', resolveDir: path.dirname(a.path) })); } };
export const base = { bundle: true, format: 'esm', minify: true, target: 'es2022', platform: 'browser', conditions: ['svelte', 'browser', 'production'], define: { 'process.env.NODE_ENV': '"production"' }, plugins: [svelte], logLevel: 'warning' };
if (process.argv[1].endsWith('build.mjs')) for (const e of ['a.svelte.js', 'b.js', 'c.js', 'd.js', 'e.js', 'f.js', 'g.js']) await esbuild.build({ ...base, entryPoints: ['src/' + e], outfile: `dist/${e[0]}.js` });
