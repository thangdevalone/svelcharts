import { flushSync, mount, unmount } from 'svelte';
import { expect, it } from 'vitest';
import SwapApp from '../arch/SwapApp.svelte';
import { SwapModel } from '../arch/swapModel.svelte.js';

it('parts that take the place of others in one update are drawn', async () => {
  const target = document.body.appendChild(document.createElement('div'));
  const model = new SwapModel();
  const app = mount(SwapApp, { target, props: { model } });
  const settle = async () => {
    for (let i = 0; i < 3; i++) {
      flushSync();
      await new Promise(requestAnimationFrame);
    }
  };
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
