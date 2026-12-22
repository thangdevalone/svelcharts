import { describe, expect, it } from 'vitest';
import { compare } from '../../src/compare.js';
import { draw } from '../../src/drawing.js';
import { fixtures } from '../../src/fixtures.js';
import { missingComponents, renderSvelcharts } from '../../src/renderSvelcharts.js';
import { renderRecharts } from '../../src/renderRecharts.js';

describe('same picture as Recharts', () => {
  for (const { name, root } of fixtures.filter((fixture) => !fixture.pending)) {
    it(name, async () => {
      // At the same time, because most of it is waiting until nothing changes any more.
      const [expected, actual] = await Promise.all([draw(renderRecharts, root), draw(renderSvelcharts, root)]);
      expect(compare(expected, actual)).toEqual([]);
    });
  }
});

it('has no fixture marked as pending although its components exist', () => {
  const pending = fixtures.filter((fixture) => fixture.pending);
  expect(pending.filter(({ root }) => missingComponents(root).length === 0)).toEqual([]);
});
