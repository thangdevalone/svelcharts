// Collects what the server tells about svelcharts: the charts to copy, the guides, the props and the colours. They are
// read from their sources, so that they never fall behind. Writes src/content.json, which is not in the repository.
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../../', import.meta.url));
const blocks = `${root}apps/docs/src/lib/blocks`;
const read = (path) => readFile(path, 'utf8').then((text) => text.replaceAll('\r\n', '\n'));

const { palettes } = await import(new URL('../../../apps/docs/src/lib/blocks/palettes.ts', import.meta.url).href);

const examples = [];
for (const entry of await readdir(blocks, { withFileTypes: true })) {
  if (!entry.isDirectory()) continue;
  const { default: category } = await import(
    new URL(`../../../apps/docs/src/lib/blocks/${entry.name}/meta.ts`, import.meta.url).href
  );
  for (const { name, title, description, trend, note } of category.blocks) {
    const code = await read(`${blocks}/${entry.name}/${name}.svelte`);
    const parts = [...code.matchAll(/from '\.\.\/(\w+)\.svelte'/g)].map(([, part]) => part);
    examples.push({
      name,
      category: category.id,
      title,
      about: [description, trend, note].filter(Boolean).join('. '),
      files: [
        { name: `${name}.svelte`, code: code.replaceAll("from '../", "from './") },
        ...(await Promise.all(
          parts.map(async (part) => ({ name: `${part}.svelte`, code: await read(`${blocks}/${part}.svelte`) })),
        )),
      ],
    });
  }
}

const guides = [];
for (const file of (await readdir(`${root}apps/docs/src/content`)).sort()) {
  const [, head, body] = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(await read(`${root}apps/docs/src/content/${file}`));
  const field = (name) => new RegExp(`^${name}: (.*)$`, 'm').exec(head)?.[1] ?? '';
  guides.push({
    name: file.replace('.md', ''),
    title: field('title'),
    description: field('description'),
    text: body.replace(/^\[example \w+\]\n/gm, '').trim(),
  });
}

/** The interface of the props of every component, with its comments. */
const props = {};
const library = `${root}packages/svelcharts/src/lib`;
for (const folder of ['chart', 'cartesian', 'polar', 'component', 'theme', 'color', 'map']) {
  for (const file of await readdir(`${library}/${folder}`)) {
    if (!/\.(svelte|ts)$/.test(file)) continue;
    const text = await read(`${library}/${folder}/${file}`);
    for (const { 1: name, index } of text.matchAll(/export interface (\w+Props)\b/g)) {
      let depth = 0;
      let end = index;
      for (; end < text.length; end++) {
        if (text[end] === '{') depth++;
        if (text[end] === '}' && --depth === 0 && /^\n/.test(text.slice(end + 1))) break;
      }
      props[name] = text
        .slice(index, end + 1)
        .replace(/^export /, '')
        .replace(/ *\/\/ eslint-disable.*$/gm, '')
        .replace(/^ {2}/gm, '');
    }
  }
}

await writeFile(
  new URL('../src/content.json', import.meta.url),
  JSON.stringify({
    palettes: Object.fromEntries(palettes.map(({ name, colours }) => [name.toLowerCase(), colours])),
    examples,
    guides,
    props,
  }),
);
console.log(`${examples.length} examples, ${guides.length} guides, props of ${Object.keys(props).length} components.`);
