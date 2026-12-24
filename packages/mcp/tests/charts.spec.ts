import { compile } from 'svelte/compiler';
import { describe, expect, it } from 'vitest';
import { design } from '../src/design.js';
import { resolveColours, tint } from '../src/colors.js';
import { chartSpec } from '../src/spec.js';
import { toSvelte } from '../src/svelte.js';
import { toSvg } from '../src/svg.js';
import { samples } from './samples.js';

const make = (input: object) => {
  const spec = chartSpec.parse(input);
  const result = design(spec);
  return { spec, result, svg: toSvg(result, spec) };
};
const names = Object.keys(samples);

describe('every kind of chart', () => {
  it.each(names)('%s is a picture that needs nothing from outside', (name) => {
    const { svg } = make(samples[name]!);
    expect(svg).toMatch(/^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"[\s\S]*<\/svg>$/);
    expect(svg).not.toMatch(/NaN|undefined|\[object|color-mix|var\(|currentColor|<script|<div|<button/);
    expect(svg.length).toBeLessThan(80_000);
    // Every element that is opened is closed.
    const count = (pattern: RegExp) => (svg.match(pattern) ?? []).length;
    expect(count(/<[a-zA-Z][^>]*[^/]>|<[a-zA-Z]>/g)).toBe(count(/<\/[a-zA-Z]+>/g));
    expect(make(samples[name]!).svg).toBe(svg);
  });
  it.each(names)('%s is a component that compiles', (name) => {
    const { spec, result } = make(samples[name]!);
    for (const version of ['svelte5', 'svelte4'] as const) {
      const code = toSvelte(result, spec, version);
      const { warnings } = compile(code, { filename: 'Chart.svelte', generate: 'server' });
      expect(warnings.filter(({ code }) => code !== 'css_unused_selector')).toEqual([]);
      expect(code).toContain(version === 'svelte4' ? "from 'svelcharts/legacy'" : "from 'svelcharts'");
    }
  });
});

describe('decisions', () => {
  const rows = (count: number, name = 'Item') =>
    Array.from({ length: count }, (_, i) => ({ name: `${name} ${i + 1}`, value: count - i }));
  const typeOf = (data: object[]) => make({ data }).result.notes.join();

  it('picks a fitting type', () => {
    expect(typeOf(rows(5))).toContain('"bar"');
    expect(typeOf(rows(12))).toContain('"horizontal-bar"');
    expect(typeOf(rows(4, 'A very long name of a category'))).toContain('"horizontal-bar"');
    expect(typeOf(samples.line!.data)).toContain('"line"');
    expect(typeOf(samples.candles!.data)).toContain('"candlestick"');
    expect(typeOf(samples.box!.data)).toContain('"box"');
  });
  it('writes numbers in the language of the reader, and never shortens them', () => {
    const data = [
      { name: 'a', value: 4285 },
      { name: 'b', value: 1234.5 },
    ];
    expect(make({ data, language: 'vi' }).svg).toContain('4.285<');
    expect(make({ data, language: 'en' }).svg).toContain('4,285<');
    expect(make({ data, format: { prefix: '€', decimals: 2 } }).svg).toContain('€1,234.50<');
    expect(
      make({
        data: [
          { name: 'a', value: -5 },
          { name: 'b', value: 5 },
        ],
        format: { prefix: '$' },
      }).svg,
    ).toContain('−$');
  });
  it('sorts a ranking, and gives one bar the colour', () => {
    const { svg, result } = make({
      type: 'horizontal-bar',
      data: samples.ranking!.data,
      highlight: 'max',
      colors: ['#dc3a41'],
    });
    expect((result.constants[0]!.value as { code: string }[]).map(({ code }) => code)).toEqual([
      'ice_timeout',
      'encoder_init_failed',
      'relay_unreachable',
      'decoder_error',
    ]);
    expect(svg.match(/#dc3a41/g)).toHaveLength(1);
  });
  it('puts slivers of a pie together, without losing any of the total', () => {
    const { result } = make(samples.donut!);
    const slices = result.constants[0]!.value as { name: string; value: number }[];
    expect(slices.at(-1)).toMatchObject({ name: 'Other', value: 23 });
    expect(slices.reduce((sum, { value }) => sum + value, 0)).toBe(1227);
    expect(result.notes.join()).toContain('4 small parts');
  });
  it('says when the axis does not start at zero', () => {
    const data = [100, 101, 103, 102].map((value, i) => ({ date: `2026-01-0${i + 1}`, value }));
    expect(make({ data }).result.notes.join()).toContain('does not start at zero');
    expect(make({ data, type: 'area' }).result.notes.join()).not.toContain('zero');
  });
  it('has round numbers on the axis, with little space above the data', () => {
    const axis = make(samples.grouped!).result.chart.children.find(({ name }) => name === 'YAxis')!;
    expect(axis.picture).toEqual({ ticks: [0, 50, 100, 150, 200, 250], domain: [0, 250] });
  });
});

describe('mistakes', () => {
  it.each([
    [{ data: [{ a: 'x', b: 1 }], x: 'month' }, 'There is no field "month" in the data. Its fields are: a, b.'],
    [{ data: [{ a: 'x', b: '12' }] }, 'No field with numbers'],
    [{ data: [{ a: 'x', b: 1 }], highlight: 'y' }, 'none of the categories'],
    [{ data: [{ a: 'x', b: -1 }], type: 'pie' }, 'cannot be negative'],
    [{ data: [{ a: 'x', b: 0 }], type: 'donut' }, 'All values are zero'],
    [{ data: [{ a: 'x', b: 1 }], type: 'calendar' }, 'has to hold days'],
    [{ data: [{ a: 'x', b: 1 }], type: 'candlestick' }, 'open, high, low and close'],
    [{ data: [{ a: 'x', b: 1 }], type: 'radar' }, 'at least 3 rows'],
  ])('are explained: %j', (input, message) => {
    expect(() => make(input)).toThrow(message);
  });
  it.each(['bar', 'horizontal-bar', 'line', 'area', 'stacked-bar', 'heatmap', 'treemap', 'map'] as const)(
    '%s survives gaps and odd numbers',
    (type) => {
      const data = [
        { name: 'a', other: 'q', value: 1 },
        { name: null, value: null },
        { name: 'c', other: 'r', value: 0 },
        { name: 'd', value: 1e12 },
      ];
      expect(make({ data, type, x: 'name', series: [{ key: 'value' }] }).svg).not.toMatch(/NaN|undefined|Infinity/);
    },
  );
});

describe('safety', () => {
  const nasty = `</script><script>alert(1)</script>{alert(2)}"'\`\${alert(3)}<img src=x onerror=alert(4)>`;
  const input = {
    title: nasty,
    subtitle: nasty,
    data: [
      { [nasty]: nasty, value: 1 },
      { [nasty]: 'b', value: 2 },
    ],
    format: { prefix: "'+x+'", suffix: '`' },
  };

  it('text stays text in a picture', () => {
    expect(make(input).svg).not.toMatch(/<script|<img/);
  });
  it('text stays text in a component', () => {
    const { spec, result } = make(input);
    const code = toSvelte(result, spec, 'svelte5');
    expect(code.match(/<\/script>/g)).toHaveLength(1);
    const { js } = compile(code, { filename: 'Chart.svelte', generate: 'server' });
    // Calls outside of strings.
    expect(js.code.replace(/'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|`(?:\\.|[^`\\])*`/g, '')).not.toContain('alert(');
  });
  it('refuses what would take all memory', () => {
    const days = ['0001-01-01', '9999-12-31'].map((day) => ({ day, value: 1 }));
    expect(() => make({ type: 'calendar', data: days })).toThrow('10 years');
    const data = Array.from({ length: 2000 }, (_, i) => ({ x: `x${i}`, y: `y${i}`, value: i }));
    expect(() => make({ type: 'heatmap', x: 'x', y: 'y', data })).toThrow('too fine');
  });
  it('a colour is a colour', () => {
    expect(() => make({ ...input, colors: ['red" onload="alert(1)'] })).toThrow();
  });
});

describe('colours', () => {
  it('are mixed as a browser does it', () => {
    expect(resolveColours('color-mix(in oklab, #ff0000 50%, #0000ff)', '#000000', '#ffffff')).toBe('#8c53a2');
    expect(resolveColours('color-mix(in srgb, currentColor 10%, transparent)', '#000000', '#ffffff')).toMatch(
      /^#e[56]e[56]e[56]$/,
    );
    expect(tint('#ff5a1f', 0, '#ffffff')).toBe('#ffffff');
    expect(tint('#ff5a1f', 1, '#ffffff')).toBe('#ff5a1f');
  });
});
