import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import DiagramApp, { type DiagramKind } from '../arch/DiagramApp.svelte';

const html = (props = {}) => render(DiagramApp, { props }).body.replace(/<!--[\s\S]*?-->/g, '');
const count = (text: string, pattern: RegExp) => [...text.matchAll(pattern)].length;
const kinds: DiagramKind[] = ['funnel', 'treemap', 'nest', 'sankey', 'sunburst'];

describe('funnel, treemap, sankey and sunburst on the server', () => {
  it.each(kinds)('%s is complete, the same every time, and shows the final state of its animation', (kind) => {
    const body = html({ kind });
    expect(body).not.toMatch(/NaN|undefined|Infinity|\[object/);
    expect(html({ kind })).toBe(body);
    expect(html({ kind, animate: true })).toBe(body);
  });

  it('draws all shapes and names', () => {
    expect(count(html(), /recharts-trapezoid"/g)).toBe(3);
    expect(count(html({ kind: 'treemap' }), /recharts-treemap-depth-2/g)).toBe(2);
    expect(html({ kind: 'nest' })).toMatch(/<button[^>]*>\s*root/);
    expect(count(html({ kind: 'nest' }), /recharts-treemap-depth-2/g)).toBe(0);
    const sankey = html({ kind: 'sankey' });
    expect(count(sankey, /recharts-sankey-link"/g)).toBe(2);
    expect(count(sankey, /recharts-sankey-node"/g)).toBe(3);
    expect(sankey).toMatch(/>B<\/tspan>/);
    expect(count(html({ kind: 'sunburst' }), /recharts-sector/g)).toBe(5);
  });

  it.each(kinds)('%s survives odd data', (kind) => {
    for (const data of [
      [],
      [{}],
      [null, { name: 'A', value: null }, { value: 'x', children: [] }],
      [{ name: 'A', value: 0, children: [{ value: -5 }, null] }],
      [{ name: 'A', value: Infinity }, { value: NaN }],
    ]) {
      expect(html({ kind, data })).not.toMatch(/="[^"]*(NaN|undefined|Infinity)/);
    }
  });

  it('survives links that lead nowhere, in a circle, or without a value', () => {
    const nodes = [{ name: 'A' }, { name: 'B' }];
    for (const flows of [
      undefined,
      { nodes: [], links: [] },
      { nodes, links: [] },
      { nodes, links: [{ source: 0, target: 7, value: 1 }] },
      { nodes, links: [{ source: 0, target: 0, value: 1 }] },
      {
        nodes,
        links: [
          { source: 0, target: 1, value: 1 },
          { source: 1, target: 0, value: 1 },
        ],
      },
      { nodes, links: [{ source: 0, target: 1 }] },
      { nodes, links: [{ source: 0, target: 1, value: -4 }] },
    ]) {
      expect(html({ kind: 'sankey', flows })).not.toMatch(/="[^"]*(NaN|undefined|Infinity)/);
    }
  });
});
