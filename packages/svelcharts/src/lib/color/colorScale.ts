export interface ColorScaleOptions {
  /**
   * One colour goes from a light tint to itself. Several are passed through from the lowest to the highest value.
   * Anything that CSS knows, also `var(--name)`.
   */
  colors?: string | ReadonlyArray<string>;
  /** Lowest and highest value. With as many numbers as colours, each of them gets its own, for example `[-10, 0, 10]`. */
  domain?: ReadonlyArray<number>;
  /** Uses only so many different colours. */
  steps?: number;
}

export interface ColorScale {
  (value: number): string;
  /** The place of a value between the lowest, 0, and the highest, 1. */
  share: (value: number) => number;
  domain: ReadonlyArray<number>;
}

const mix = (from: string, to: string, share: number) => {
  if (share <= 0) return from;
  if (share >= 1) return to;
  return `color-mix(in oklab, ${to} ${Math.round(share * 1000) / 10}%, ${from})`;
};

const clamp = (value: number) => Math.min(Math.max(value, 0), 1);

/** Turns numbers into colours. The browser mixes them, so that CSS variables work too. */
export function createColorScale({ colors = '#2373e6', domain = [0, 1], steps }: ColorScaleOptions = {}): ColorScale {
  const list = typeof colors === 'string' ? [colors] : colors;
  const stops = list.length === 1 ? [mix('transparent', list[0]!, 0.12), list[0]!] : list;
  const first = domain[0] ?? 0;
  const last = domain.at(-1) ?? 1;

  function share(value: number): number {
    if (domain.length > 2) {
      const at = domain.findIndex((stop) => value <= stop);
      if (at === 0) return 0;
      if (at < 0) return 1;
      const [from, to] = [domain[at - 1]!, domain[at]!];
      return (at - 1 + clamp((value - from) / (to - from || 1))) / (domain.length - 1);
    }
    // When all values are the same, they are the highest.
    return last === first ? 1 : clamp((value - first) / (last - first));
  }
  function color(value: number): string {
    let place = share(value);
    if (steps && steps > 1) place = Math.min(Math.floor(place * steps), steps - 1) / (steps - 1);
    const position = place * (stops.length - 1);
    const below = Math.min(Math.floor(position), stops.length - 2);
    return stops.length < 2 ? (stops[0] ?? 'none') : mix(stops[below]!, stops[below + 1]!, position - below);
  }
  return Object.assign(color, { share, domain });
}

/** From the lowest to the highest value. Counts start at 0, so that the lightest colour means nothing. */
export function getValueRange(values: Iterable<number | undefined>): [number, number] {
  let low = 0;
  let high = -Infinity;
  for (const value of values) {
    if (value === undefined || !Number.isFinite(value)) continue;
    if (value < low) low = value;
    if (value > high) high = value;
  }
  return high === -Infinity ? [0, 1] : [low, high];
}

/** Text and gaps that fit any background: a share of the colour that text has around the chart. */
export const faint = (percent: number) => `color-mix(in srgb, currentColor ${percent}%, transparent)`;
