import { describe, expect, it } from 'vitest';
import { compare } from '../../src/compare.js';
import { draw } from '../../src/drawing.js';
import { fixtures } from '../../src/fixtures.js';
import { missingComponents, renderSvelcharts } from '../../src/renderSvelcharts.js';
import { renderRecharts } from '../../src/renderRecharts.js';

describe('same picture as Recharts', () => {
  for (const { name, root } of fixtures.filter((fixture) => !fixture.pending)) {
    it(name, async () => {
      const expected = await draw(renderRecharts, root);
      expect(expected.length).toBeGreaterThan(0);
      expect(compare(expected, await draw(renderSvelcharts, root))).toEqual([]);
    });
  }
});

describe('not comparable yet', () => {
  for (const { name, root } of fixtures.filter((fixture) => fixture.pending)) {
    it(`${name} still misses components`, () => {
      expect(missingComponents(root), 'every component exists now: remove `pending`').not.toEqual([]);
    });
  }
});
