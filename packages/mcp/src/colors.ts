type Rgb = [red: number, green: number, blue: number];
type Rgba = [...Rgb, alpha: number];

const names: Record<string, string> = {
  white: '#ffffff',
  black: '#000000',
  transparent: '#00000000',
  none: '#00000000',
};

export function parseColour(text: string): Rgba | undefined {
  const hex = names[text.trim().toLowerCase()] ?? text.trim();
  const digits = /^#([0-9a-f]{3,8})$/i.exec(hex)?.[1];
  if (!digits || ![3, 4, 6, 8].includes(digits.length)) return undefined;
  const long = digits.length < 6 ? [...digits].map((digit) => digit + digit).join('') : digits;
  const [red, green, blue, alpha] = [0, 2, 4, 6].map((i) => parseInt(long.slice(i, i + 2) || 'ff', 16));
  return [red!, green!, blue!, alpha! / 255];
}
const toHex = (values: readonly number[]) =>
  `#${values
    .map((value) =>
      Math.round(Math.min(Math.max(value, 0), 255))
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`;

const toLinear = (value: number) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
const toGamma = (value: number) => (value <= 0.0031308 ? value * 12.92 : 1.055 * value ** (1 / 2.4) - 0.055);
function toOklab([red, green, blue]: readonly number[]): Rgb {
  const [r, g, b] = [red, green, blue].map((value) => toLinear(value! / 255)) as Rgb;
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}
function fromOklab([lightness, a, b]: readonly number[]): Rgb {
  const l = (lightness! + 0.3963377774 * a! + 0.2158037573 * b!) ** 3;
  const m = (lightness! - 0.1055613458 * a! - 0.0638541728 * b!) ** 3;
  const s = (lightness! - 0.0894841775 * a! - 1.291485548 * b!) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ].map((value) => toGamma(Math.min(Math.max(value, 0), 1)) * 255) as Rgb;
}

/** What `color-mix(in oklab, first share%, second)` gives, on an opaque background. */
function mix(first: Rgba, share: number, second: Rgba): Rgba {
  const alpha = first[3] * share + second[3] * (1 - share);
  if (alpha === 0) return [0, 0, 0, 0];
  const [a, b] = [toOklab(first), toOklab(second)];
  const lab = a.map((value, i) => (value * first[3] * share + b[i]! * second[3] * (1 - share)) / alpha);
  return [...fromOklab(lab), alpha];
}

/** A tint of a colour on the background, as an opaque colour that every program knows. */
export function tint(colour: string, share: number, background: string): string {
  const [top, below] = [parseColour(colour), parseColour(background)];
  if (!top || !below) return colour;
  return toHex(top.slice(0, 3).map((value, i) => value * share + below[i]! * (1 - share)));
}

/** Drawing programs and older browsers know neither `color-mix` nor the colour of the text around an image. */
export function resolveColours(svg: string, text: string, background: string): string {
  let result = svg.replaceAll('currentColor', text);
  // The inner ones first, until none is left.
  const pattern = /color-mix\(in \w+, ([^(),]+?) ([\d.]+)%, ([^(),]+?)\)/g;
  for (let i = 0; i < 5 && pattern.test(result); i++) {
    result = result.replace(pattern, (all: string, first: string, share: string, second: string) => {
      const [a, b] = [parseColour(first), parseColour(second)];
      return a && b ? toHex(mix(a, Number(share) / 100, b).map((value, j) => (j === 3 ? value * 255 : value))) : all;
    });
  }
  return result.replace(/#[0-9a-f]{8}\b/gi, (colour) => {
    const [red, green, blue, alpha] = parseColour(colour)!;
    return tint(toHex([red, green, blue]), alpha, background);
  });
}
