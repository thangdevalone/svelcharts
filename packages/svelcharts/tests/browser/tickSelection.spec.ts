import { describe, expect, it, vi } from 'vitest';
import { getTicks, type GetTicksInput } from 'svelcharts-src/core/cartesian/getTicks.js';
import { clearStringCache } from 'svelcharts-src/core/util/DOMUtils.js';
import { clearTextMeasurers, getTextMeasurer, type TextMeasurer } from 'svelcharts-src/core/util/textMeasurer.js';

const intervals = ['preserveEnd', 'preserveStart', 'preserveStartEnd', 'equidistantPreserveStart'] as const;
const words = ['Jan', 'February', 'WAVE To', 'fi', 'illi', 'Mười hai', '十二月', '👨‍👩‍👧', '', '-1,234.5', 'x'];

const labelSets: Record<string, (i: number) => string> = {
  numbered: (i) => `Item ${i}`,
  'numbers of growing length': (i) => String(i ** 2),
  'mixed words': (i) => words[(i * 7) % words.length]!,
  dates: (i) => new Date(Date.UTC(2024, 0, 1 + i)).toISOString().slice(0, 10),
};

const makeInput = (label: (i: number) => string, count: number, more: Partial<GetTicksInput>): GetTicksInput => ({
  tick: true,
  minTickGap: 5,
  orientation: 'bottom',
  interval: 'preserveEnd',
  viewBox: { x: 0, y: 0, width: 800, height: 400 },
  ticks: Array.from({ length: count }, (_, i) => ({
    value: label(i),
    index: i,
    offset: 0,
    coordinate: 65 + (i * 730) / Math.max(1, count - 1),
  })),
  ...more,
});

const withoutBounds = (measurer: TextMeasurer): TextMeasurer => ({
  ...measurer,
  roughMinWidth: () => 0,
  closeMinWidth: () => 0,
});

describe('bounds never change which ticks are shown', () => {
  const fonts = [
    { fontFamily: 'Arial', fontSize: '12px' },
    { fontFamily: 'Georgia, serif', fontSize: '17.3px', fontStyle: 'italic', fontWeight: '700' },
    { fontFamily: 'system-ui', fontSize: '10px', letterSpacing: '1.5px' },
    { fontFamily: 'Arial', fontSize: '12px', letterSpacing: '-1px' },
    { fontFamily: 'Arial', fontSize: '12px', textTransform: 'uppercase' },
  ];
  for (const font of fonts) {
    it(JSON.stringify(font), () => {
      const measurer = getTextMeasurer(font);
      for (const label of Object.values(labelSets)) {
        for (const count of [1, 2, 9, 40, 300]) {
          for (const interval of intervals) {
            for (const more of [{}, { angle: -40 }, { unit: ' kg' }, { angle: 90 }]) {
              const input = makeInput(label, count, { interval, ...more });
              const expected = getTicks(input, undefined, undefined, withoutBounds(measurer));
              expect(getTicks(input, undefined, undefined, measurer)).toEqual(expected);
            }
          }
        }
      }
    });
  }
});

describe('10 000 categories', () => {
  for (const [name, label] of Object.entries(labelSets)) {
    it(`${name}: at most 200 measurements`, () => {
      const input = makeInput(label, 10_000, {});
      const measurer = getTextMeasurer({ fontFamily: 'Arial', fontSize: '12px' });
      const expected = getTicks(input, undefined, undefined, withoutBounds(measurer));

      clearStringCache();
      clearTextMeasurers();
      const measure = vi.spyOn(Element.prototype, 'getBoundingClientRect');
      const start = performance.now();
      const actual = getTicks(input, undefined, undefined, getTextMeasurer({ fontFamily: 'Arial', fontSize: '12px' }));
      const duration = performance.now() - start;
      const count = measure.mock.calls.length;
      measure.mockRestore();
      console.info(`${name}: ${count} measurements, ${duration.toFixed(1)} ms, ${actual.length} ticks shown`);

      expect(actual).toEqual(expected);
      expect(actual.length).toBeGreaterThan(5);
      expect(count).toBeLessThanOrEqual(200);
    });
  }
});
