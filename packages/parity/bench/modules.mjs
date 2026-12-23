// Lists what a bundle consists of. Usage: node bench/modules.mjs LineChart Line XAxis …
import { mkdir, writeFile } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { build } from 'vite';

const names = process.argv.slice(2);
const root = fileURLToPath(new URL('..', import.meta.url));
const library = (path) => join(root, '../svelcharts/src/lib', path);
const sources = join(root, 'dist/bench/sources');
await mkdir(sources, { recursive: true });
const entry = join(sources, 'modules.js');
await writeFile(entry, `export { ${names.join(', ')} } from 'svelcharts';\n`);

const { output } = await build({
  root,
  configFile: false,
  logLevel: 'error',
  plugins: [svelte()],
  define: { 'process.env.NODE_ENV': '"production"' },
  resolve: {
    alias: [
      { find: '#collect', replacement: library('state/collect.browser.ts') },
      { find: /^svelcharts$/, replacement: library('index.ts') },
    ],
    dedupe: ['svelte'],
  },
  build: {
    write: false,
    rolldownOptions: {
      input: entry,
      external: [/^svelte/],
      preserveEntrySignatures: 'strict',
      output: { codeSplitting: false },
    },
  },
});
const [chunk] = output;
const modules = Object.entries(chunk.modules)
  .filter(([, { code }]) => code)
  .map(([id, { code }]) => ({ file: relative(join(root, '../..'), id).replaceAll('\\', '/'), code }));

const groups = new Map();
for (const { file, code } of modules) {
  const packageName = /.*node_modules\/((?:@[^/]+\/)?[^/]+)/.exec(file)?.[1];
  const group = packageName ?? file.replace('packages/svelcharts/src/lib/', '').split('/').slice(0, 1).join('/');
  groups.set(group, `${groups.get(group) ?? ''}${code}`);
}
const size = (code) => Number((gzipSync(code).length / 1000).toFixed(1));
console.log(`${names.join(', ')}: ${size(chunk.code)} KB gzip, minified`);
console.log('\nBefore minifying, gzip KB, alone');
console.table([...groups].map(([group, code]) => ({ group, size: size(code) })).sort((a, b) => b.size - a.size));
console.table(
  modules
    .map(({ file, code }) => ({ file: file.replace(/.*node_modules\//, ''), size: size(code) }))
    .sort((a, b) => b.size - a.size)
    .slice(0, 45),
);
