import { error, json } from '@sveltejs/kit';
import { groups } from '#lib/gallery.server.js';
import { exampleSource } from '#lib/server.js';

export const prerender = true;

const names: string[] = groups.flatMap(({ examples }) => examples.map(([name]) => name));
export const entries = () => names.map((name) => ({ name }));

/** The source of an example, and of the files next to it that it imports. */
export async function GET({ params: { name } }) {
  if (!names.includes(name)) error(404, 'Not found');
  const main = await exampleSource(name);
  const others = [...main.code.matchAll(/from '\.\/(\w+)\.svelte'/g)].map((match) => match[1]!);
  const parts = await Promise.all(others.map(async (other) => ({ name: other, ...(await exampleSource(other)) })));
  return json([{ name, ...main }, ...parts]);
}
