import { describe, expect, it } from 'vitest';
import { modernDark, modernLight } from '../../src/lib/theme/modernThemes.js';

/** How bright a hex colour is, as WCAG 2 defines it. */
const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((at) => {
    const share = parseInt(hex.slice(at, at + 2), 16) / 255;
    return share <= 0.04045 ? share / 12.92 : ((share + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: unknown, b: unknown) => {
  const [x, y] = [luminance(a as string), luminance(b as string)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};

describe.each([
  ['modernLight', modernLight],
  ['modernDark', modernDark],
])('%s', (_name, theme) => {
  it('has texts that are easy to read on the page and in the tooltip', () => {
    const { color } = theme.typography!;
    expect(contrast(color, theme.pageBackground)).toBeGreaterThan(4.5);
    expect(contrast(color, theme.tooltip!.contentStyle!.backgroundColor)).toBeGreaterThan(4.5);
  });
  it('has series that stand out from the page', () => {
    const colors = theme.graphicalItems!.map((item) => item.stroke);
    expect(new Set(colors).size).toBe(8);
    for (const color of colors) expect(contrast(color, theme.pageBackground)).toBeGreaterThan(3);
  });
});
