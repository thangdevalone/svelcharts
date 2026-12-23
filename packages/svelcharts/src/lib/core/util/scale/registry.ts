import { DEV } from 'esm-env';
import { scaleBand, scaleLinear, scaleLog, scalePoint, scalePow, scaleSqrt, scaleSymlog } from './d3Scales.js';
import { upperFirst } from '../DataUtils.js';

/**
 * Scales that can be used by name. Recharts looks names up in the whole of d3-scale, which puts the date formatting and
 * colour code of d3 into every bundle, used or not. Here the rare ones have to be registered.
 */
export const scales: Record<string, unknown> = {
  scaleBand,
  scaleLinear,
  scaleLog,
  scalePoint,
  scalePow,
  scaleSqrt,
  scaleSymlog,
};

const toKey = (name: string) => `scale${upperFirst(name)}`;

/**
 * Makes a scale available by name: `registerScale('time', scaleTime)` allows `<XAxis scale="time" />`.
 * Passing the scale itself, as in `scale={scaleTime()}`, works without this.
 */
export function registerScale(name: string, factory: () => unknown): void {
  scales[toKey(name)] = factory;
}

const reported = new Set<string>();

export function isRegisteredScale(name: string): boolean {
  if (toKey(name) in scales) return true;
  if (DEV && !reported.has(name)) {
    reported.add(name);
    console.warn(
      `[svelcharts] There is no scale called "${name}", so the axis falls back to "point". Scales such as "time" have ` +
        `to be registered first: registerScale('time', scaleTime), with scaleTime from d3-scale.`,
    );
  }
  return false;
}
