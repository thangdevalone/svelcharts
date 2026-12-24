import { mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  darkPalette,
  darkTheme,
  lightPalette,
  lightTheme,
  modernAuto,
  modernDark,
  modernLight,
  rounded,
} from 'svelcharts-src/index.js';
import ThemeApp from '../arch/ThemeApp.svelte';
import { ThemeModel } from '../arch/themeModel.svelte.js';
import { fakeClock, settle } from './chartTools.js';

let target: HTMLElement;
let app: Record<string, unknown> | undefined;
let restoreClock: (() => void) | undefined;

beforeEach(() => {
  target = document.body.appendChild(document.createElement('div'));
});
afterEach(() => {
  if (app) unmount(app);
  target.remove();
  restoreClock?.();
  restoreClock = undefined;
});
const start = async (changes: Partial<ThemeModel> = {}) => {
  const model = Object.assign(new ThemeModel(), changes);
  app = mount(ThemeApp, { target, props: { model } });
  await settle();
  return model;
};
const find = (selector: string) => target.querySelector<HTMLElement>(selector)!;
const line = (name: string) => find('.line .recharts-line-curve').getAttribute(name);
const paths = (chart: string, selector = '.recharts-rectangle') =>
  [...target.querySelectorAll(`.${chart} ${selector}`)].map((path) => path.getAttribute('d')!);
/** At which of its two ends a bar is round: a corner is an arc next to it. */
const roundEnds = (d: string) => (d.match(/A/g) ?? []).length;
const tooltip = () => find('.line .recharts-default-tooltip').style;

describe('a theme', () => {
  it('from around the chart gives colours, and the one of the chart wins', async () => {
    const model = await start({ around: lightTheme });
    expect(line('stroke')).toBe(lightPalette[0]);
    model.theme = darkTheme;
    await settle();
    expect(line('stroke')).toBe(darkPalette[0]);
    expect(find('.line .recharts-legend-item-text').style.color).not.toBe('');
    model.theme = null; // without any
    await settle();
    expect(line('stroke')).toBe('#3182bd');
    expect(tooltip().backgroundColor).toBe('rgb(255, 255, 255)');
  });

  it('does not mix its colours with explicit ones, but keeps the rest', async () => {
    const theme = { graphicalItems: [{ stroke: 'red', fill: 'red', strokeWidth: 5, strokeDasharray: '2 2' }] };
    const model = await start({ theme });
    expect([line('stroke'), line('stroke-width'), line('stroke-dasharray')]).toEqual(['red', '5', '2 2']);
    model.line = { stroke: 'blue' };
    await settle();
    expect([line('stroke'), line('stroke-width')]).toEqual(['blue', '5']);
    model.line = { strokeWidth: 1 };
    await settle();
    expect([line('stroke'), line('stroke-width')]).toEqual(['red', '1']);
  });

  it('leaves a text the size that it asks for', async () => {
    await start({ theme: modernDark });
    expect(getComputedStyle(find('.pie .recharts-label')).fontSize).toBe('28px');
    expect(getComputedStyle(find('.line .recharts-cartesian-axis-tick-value')).fontSize).toBe('12px');
  });

  it('without lines at the axes still has names there', async () => {
    await start({ theme: modernDark });
    expect(find('.line .recharts-cartesian-axis-line').getAttribute('stroke')).toBe('none');
    expect(getComputedStyle(find('.line .recharts-cartesian-axis-tick-value')).fill).toBe('rgb(180, 185, 198)');
  });

  it('that follows the page changes with its color-scheme', async () => {
    await start({ theme: modernAuto });
    const color = () => getComputedStyle(find('.line .recharts-line-curve')).stroke;
    target.style.colorScheme = 'light';
    expect(color()).toBe('rgb(242, 84, 27)');
    target.style.colorScheme = 'dark';
    expect(color()).toBe('rgb(242, 96, 44)');
    expect([modernLight, modernDark].map((theme) => theme.graphicalItems![0]!.stroke)).toEqual(['#f2541b', '#f2602c']);
  });

  it('without colours changes only what it names', async () => {
    await start({ theme: { axis: { stroke: 'red' }, tooltip: { contentStyle: { padding: 3 } } } });
    expect(line('stroke')).toBe('#3182bd');
    expect(find('.line .recharts-cartesian-axis-line').getAttribute('stroke')).toBe('red');
    expect(tooltip().padding).toBe('3px');
    expect(tooltip().backgroundColor).toBe('rgb(255, 255, 255)');
  });

  it('can change without starting an animation', async () => {
    const { advanceTo, restore } = fakeClock();
    restoreClock = restore;
    const model = await start({ animate: true, theme: lightTheme });
    advanceTo(5000);
    const before = line('d');
    model.theme = darkTheme;
    await settle();
    expect(line('stroke')).toBe(darkPalette[0]);
    expect(line('d')).toBe(before);
    expect(line('pathLength')).toBeNull();
  });
});

describe('round shapes', () => {
  it('round the end of every bar, up, down and to both sides, but not its foot', async () => {
    await start({ theme: rounded });
    for (const chart of ['bars', 'lying']) expect(paths(chart).map(roundEnds)).toEqual([2, 2, 2]);
    const [up, down] = target.querySelectorAll<SVGPathElement>('.bars .recharts-rectangle');
    // The path begins below the first corner, at the end of the value.
    const [upStart, downStart] = [up!.getPointAtLength(0).y, down!.getPointAtLength(0).y];
    expect(upStart).toBeCloseTo(up!.getBBox().y + 6, 0);
    expect(downStart).toBeCloseTo(down!.getBBox().y + down!.getBBox().height - 6, 0);
    const [right, left] = target.querySelectorAll<SVGPathElement>('.lying .recharts-rectangle');
    expect(right!.getPointAtLength(0).x).toBeCloseTo(right!.getBBox().x, 0);
    expect(left!.getPointAtLength(0).x).toBeCloseTo(left!.getBBox().x + left!.getBBox().width, 0);
  });

  it('round only the outer ends of a stack, and both ends of a range', async () => {
    await start({ theme: rounded });
    // uv is below pv, except for C, where pv is zero and draws nothing.
    expect(paths('stack').map(roundEnds)).toEqual([0, 0, 2, 2, 2]);
    expect(paths('ranges').map(roundEnds)).toEqual([4, 4, 4]);
    expect(paths('clipped').map(roundEnds)).toEqual([0, 0, 0]); // the stack rounds itself
  });

  it('give lines round ends, sectors round corners and the tooltip a round box', async () => {
    const model = await start();
    const sharp = [paths('pie', '.recharts-sector'), paths('radial', '.recharts-sector')];
    expect(line('stroke-linecap')).toBeNull();
    model.theme = rounded;
    await settle();
    expect([line('stroke-linecap'), line('stroke-linejoin'), line('stroke')]).toEqual(['round', 'round', '#3182bd']);
    expect(find('.area .recharts-area-curve').getAttribute('stroke-linejoin')).toBe('round');
    const round = [paths('pie', '.recharts-sector'), paths('radial', '.recharts-sector')];
    for (const i of [0, 1]) expect(round[i]![0]!.length).toBeGreaterThan(sharp[i]![0]!.length);
    expect(tooltip().borderRadius).toBe('8px');
    expect(tooltip().border).toMatch(/1px solid/);
    model.theme = { ...darkTheme, ...rounded };
    await settle();
    expect(line('stroke')).toBe(darkPalette[0]);
    expect(line('stroke-linecap')).toBe('round');
    expect(tooltip().borderRadius).toBe('8px');
  });

  it('give way to explicit props', async () => {
    const model = await start({ theme: rounded, bar: { radius: 0 }, line: { strokeLinecap: 'butt' } });
    expect(paths('bars').map(roundEnds)).toEqual([0, 0, 0]);
    expect(line('stroke-linecap')).toBe('butt');
    model.bar = { radius: 3 };
    await settle();
    expect(paths('bars').map(roundEnds)).toEqual([4, 4, 4]);
  });
});
