/** Pixels in the units that have a fixed size. */
const pixels: Record<string, number> = {
  px: 1,
  cm: 96 / 2.54,
  mm: 96 / 25.4,
  Q: 96 / (2.54 * 40),
  in: 96,
  pc: 96 / 6,
  pt: 96 / 72,
};

/**
 * Adds multiples of lengths such as `1em` or `12px`, as `calc()` would, which attributes of SVG do not understand.
 * Returns an empty text for lengths that cannot be added without knowing the font or the size of the window.
 */
export function addLengths(...terms: Array<[factor: number, length: number | string]>): string {
  let sum = 0;
  let unit: string | undefined;
  for (const [factor, length] of terms) {
    const [, number, name = ''] = /^(-?(?:\d+(?:\.\d+)?|\.\d+))([a-zA-Z%]*)$/.exec(`${length}`.trim()) ?? [];
    const own = pixels[name] ? 'px' : name;
    if (!number || (unit ?? own) !== own) return '';
    unit = own;
    sum += factor * Number(number) * (pixels[name] ?? 1);
  }
  return `${sum}${unit}`;
}
