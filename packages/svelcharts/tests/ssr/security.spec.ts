import { render } from 'svelte/server';
import { expect, it } from 'vitest';
import EvilApp from '../arch/EvilApp.svelte';
import { evil } from '../arch/evil.js';

it('data cannot put code into a page that a server draws, nor make it load something', () => {
  const html = render(EvilApp, { props: { evil } }).body;
  const tags = [...html.replace(/<!--[\s\S]*?-->/g, '').matchAll(/<([a-z]+)((?:\s+[^\s=>"]+(?:="[^"]*")?)*)\s*\/?>/gi)];
  expect(tags.length).toBeGreaterThan(500);
  const names = new Set(tags.map(([, name]) => name!.toLowerCase()));
  for (const name of ['script', 'img', 'image', 'a', 'use', 'iframe', 'foreignobject'])
    expect(names).not.toContain(name);
  const attributes = tags.flatMap(([, , all]) => [...all!.matchAll(/([^\s=]+)="([^"]*)"/g)]);
  expect(attributes.filter(([, name]) => /^on/i.test(name!))).toEqual([]);
  expect(attributes.filter(([, , value]) => value!.includes('evil.example')).map(([all]) => all)).toEqual([]);
});
