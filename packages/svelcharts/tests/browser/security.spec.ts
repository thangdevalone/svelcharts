import { mount, unmount } from 'svelte';
import { expect, it, vi } from 'vitest';
import EvilApp from '../arch/EvilApp.svelte';
import { evil } from '../arch/evil.js';
import { settle } from './chartTools.js';
import { toSafeEntries, toSafeEntry } from '../../src/lib/state/safeEntry.js';
import { toStyleString } from '../../src/lib/core/util/style.js';

it('data cannot run code in the page, nor make it load something', async () => {
  const hacked = vi.fn();
  (window as unknown as Record<string, unknown>).hacked = hacked;
  const target = document.body.appendChild(document.createElement('div'));
  const app = mount(EvilApp, { target, props: { evil } });
  await settle();
  const elements = [...target.querySelectorAll('*')];
  expect(elements.length).toBeGreaterThan(500);
  for (const element of elements)
    for (const type of ['mouseover', 'click', 'focus', 'load']) element.dispatchEvent(new Event(type));
  await settle();
  expect(target.querySelector('script, img, image, a, use, iframe, foreignObject')).toBeNull();
  const attributes = elements.flatMap((element) => [...element.attributes]);
  expect(attributes.filter(({ name }) => name.startsWith('on')).map(({ name }) => name)).toEqual([]);
  expect(attributes.filter(({ value }) => value.includes('evil.example')).map(({ name }) => name)).toEqual([]);
  expect(hacked).not.toHaveBeenCalled();
  unmount(app);
  target.remove();
});

it('keeps what data may say about its shape', () => {
  const entries = [{ fill: 'red' }, { fill: 'url(#own)', style: { opacity: 0.5, fill: 'url("#own")' } }, 3, null];
  expect(toSafeEntries(entries)).toBe(entries);
  expect(toSafeEntry({ a: 1, fill: 'URL( https://x )', style: { fill: 'u\\72l(//x)' }, stroke: 'red' })).toEqual({
    a: 1,
    stroke: 'red',
  });
  expect(toStyleString({ color: 'red;position:fixed', opacity: 1, background: 'url("data:image/png;base64,x")' })).toBe(
    'opacity:1;background:url("data:image/png;base64,x");',
  );
});
