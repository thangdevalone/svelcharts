import { mount, unmount } from 'svelte';
import { expect, it } from 'vitest';
import PolarSwapApp from '../arch/PolarSwapApp.svelte';
import SwapApp from '../arch/SwapApp.svelte';
import { SwapModel } from '../arch/swapModel.svelte.js';
import { settle } from './chartTools.js';

it('parts that take the place of others in one update are drawn', async () => {
  const target = document.body.appendChild(document.createElement('div'));
  const model = new SwapModel();
  const app = mount(SwapApp, { target, props: { model } });
  const count = (selector: string) => target.querySelectorAll(selector).length;
  const read = () => ({
    bars: count('.recharts-bar-rectangle'),
    lines: count('.recharts-line-curve'),
    grids: count('.recharts-cartesian-grid'),
    legends: count('.recharts-legend-wrapper'),
    tooltips: count('.recharts-tooltip-wrapper'),
    ticks: [...target.querySelectorAll('.recharts-cartesian-axis-tick-label')].map((tick) => tick.textContent!.trim()),
    labels: [...target.querySelectorAll('.recharts-label')].map((label) => label.textContent!.trim()),
  });
  const shared = { grids: 1, legends: 1, tooltips: 1 };
  const first = { ...shared, bars: 2, lines: 1, ticks: ['3', '5', '0', '10'], labels: ['first'] };
  const second = { ...shared, bars: 0, lines: 2, ticks: ['30', '50', '0', '100'], labels: ['second'] };

  await settle();
  expect(read()).toEqual(first);
  for (const expected of [second, first, second]) {
    model.isFirst = !model.isFirst;
    await settle();
    expect(read()).toEqual(expected);
    model.key += 1;
    await settle();
    expect(read()).toEqual(expected);
  }
  void unmount(app);
  target.remove();
});

it('parts of round charts take the place of others as well', async () => {
  const target = document.body.appendChild(document.createElement('div'));
  const model = new SwapModel();
  const app = mount(PolarSwapApp, { target, props: { model } });
  const count = (selector: string) => target.querySelectorAll(selector).length;
  const texts = (selector: string) => [...target.querySelectorAll(selector)].map((text) => text.textContent!.trim());
  const read = () => ({
    sectors: count('.recharts-pie-sector'),
    labels: texts('.recharts-label'),
    grids: count('.recharts-polar-grid'),
    rings: count('.recharts-polar-grid-concentric-circle'),
    radars: count('.recharts-radar'),
    ticks: [...texts('.recharts-polar-angle-axis-tick'), ...texts('.recharts-polar-radius-axis-tick')],
    bars: count('.recharts-radial-bar-sector'),
    steps: count('.recharts-trapezoid'),
  });
  const first = {
    ...{ sectors: 3, labels: ['a', 'b', 'c'], grids: 1, rings: 0, radars: 1 },
    ...{ ticks: ['a', 'b', 'c', '0', '10'], bars: 3, steps: 3 },
  };
  const second = {
    ...{ sectors: 2, labels: ['A', 'B'], grids: 1, rings: 2, radars: 2 },
    ...{ ticks: ['A', 'B', 'C', '0', '100'], bars: 6, steps: 2 },
  };

  await settle();
  expect(read()).toEqual(first);
  for (const expected of [second, first, second]) {
    model.isFirst = !model.isFirst;
    await settle();
    expect(read()).toEqual(expected);
    model.key += 1;
    await settle();
    expect(read()).toEqual(expected);
  }
  void unmount(app);
  target.remove();
});
