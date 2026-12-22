import { getContext, setContext } from 'svelte';
import type { ChartData } from '../core/state/chartDataSlice.js';
import type { Margin } from '../core/util/types.js';
import type { ChartState } from '../state/ChartState.svelte.js';

const KEY = Symbol('svelcharts.panorama');

/** The space inside a Brush where a small version of the chart is drawn. */
export interface Panorama {
  readonly chart: ChartState;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly margin: Partial<Margin>;
  readonly data: ChartData | undefined;
}

export const setPanorama = (panorama: Panorama | undefined) => setContext(KEY, panorama);
/** `undefined` for a chart that is not inside a Brush. */
export const getPanorama = () => getContext<Panorama | undefined>(KEY);
