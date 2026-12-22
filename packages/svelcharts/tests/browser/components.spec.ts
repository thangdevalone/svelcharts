import { flushSync, mount, unmount } from 'svelte';
import { createAttachmentKey } from 'svelte/attachments';
import { expect, it, vi } from 'vitest';
import { Dot, Surface } from 'svelcharts-src/index.js';

it('attaches events and attachments and renders in the SVG namespace', () => {
  const onclick = vi.fn();
  const attachment = vi.fn();
  const target = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const dot = mount(Dot, { target, props: { cx: 5, cy: 6, r: 2, onclick, [createAttachmentKey()]: attachment } });
  flushSync();
  const circle = target.querySelector('circle')!;
  expect(circle).toBeInstanceOf(SVGCircleElement);
  circle.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  expect(onclick).toHaveBeenCalledOnce();
  expect(attachment).toHaveBeenCalledExactlyOnceWith(circle);
  unmount(dot);
});

it('applies a style object', () => {
  const target = document.createElement('div');
  const surface = mount(Surface, { target, props: { width: 10, height: 10, style: { marginTop: 4, opacity: 0.5 } } });
  const { style } = target.querySelector('svg')!;
  expect([style.marginTop, style.opacity]).toEqual(['4px', '0.5']);
  unmount(surface);
});
