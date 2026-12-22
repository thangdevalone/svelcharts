import { createRawSnippet } from 'svelte';
import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import { Cross, Dot, Layer, Surface } from 'svelcharts-src/index.js';

const clean = (html: string) => html.replace(/<!--[\s\S]*?-->/g, '');

describe('Surface', () => {
  it('derives the viewBox from the size', () => {
    const { body } = render(Surface, { props: { width: 100, height: 50 } });
    expect(clean(body)).toBe('<svg class="recharts-surface" width="100" height="50" viewBox="0 0 100 50"></svg>');
  });

  it('renders children, title and description', () => {
    const children = createRawSnippet(() => ({ render: () => '<g></g>' }));
    const { body } = render(Surface, { props: { width: 1, height: 1, title: 'Sales', desc: 'By month', children } });
    expect(clean(body)).toContain('<title>Sales</title><desc>By month</desc>');
    expect(clean(body)).toContain('<g></g>');
  });

  it('escapes user text', () => {
    const { body } = render(Surface, { props: { width: 1, height: 1, title: '<img onerror=x>' } });
    expect(body).not.toContain('<img');
  });
});

describe('shapes', () => {
  it('merges class names', () => {
    expect(clean(render(Layer, { props: { class: ['a', { b: true, c: false }] } }).body)).toBe(
      '<g class="recharts-layer a b"></g>',
    );
  });

  it.each([{ cx: NaN }, { cy: undefined }, { r: '3' }])('Dot renders nothing for %o', (props) => {
    expect(clean(render(Dot, { props: { cx: 1, cy: 1, r: 1, ...props } }).body)).toBe('');
  });

  it('Cross renders nothing when a coordinate is not a number', () => {
    expect(clean(render(Cross, { props: { x: NaN } }).body)).toBe('');
  });
});
