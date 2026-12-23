import { error, json } from '@sveltejs/kit';
import { categories } from '#lib/blocks/index.js';
import { palettes, toCss } from '#lib/blocks/palettes.js';
import { highlight } from '#lib/server.js';

export const prerender = true;
export const entries = () => categories.flatMap(({ blocks }) => blocks.map(({ name }) => ({ name })));

const sources = import.meta.glob<string>('../../../../lib/blocks/**/*.svelte', {
  query: '?raw',
  import: 'default',
  eager: true,
});
const find = (name: string) => Object.entries(sources).find(([path]) => path.endsWith(`/${name}.svelte`))?.[1];

/** The code of a chart, of the parts that it shares with others, and its colours. */
export async function GET({ params }) {
  const main = find(params.name);
  if (!main) error(404, 'Not found');
  const parts = [...main.matchAll(/from '\.\.\/(\w+)\.svelte'/g)].map((match) => match[1]!);
  const files = [[params.name, main], ...parts.map((part) => [part, find(part)!])];
  const css = `:root {\n  ${toCss(palettes[0]!.colours).join('\n  ')}\n}`;
  return json([
    ...(await Promise.all(
      files.map(async ([name, source]) => ({
        name: `${name}.svelte`,
        ...(await highlight(source!.replaceAll("from '../", "from './"))),
      })),
    )),
    { name: 'app.css', ...(await highlight(css, 'css')) },
  ]);
}
