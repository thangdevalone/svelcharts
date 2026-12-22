import type { Datum, MiniChartState } from './MiniChartState.svelte.js';

export const makeData = (length: number, factor = 1): Datum[] =>
  Array.from({ length }, (_, i) => ({
    name: `P${i}`,
    uv: ((i * 37) % 97) * factor,
    amt: (i * 11) % 60,
    pv: (i * 53) % 83,
    a: i % 9,
    b: (i * 3) % 20,
  }));

export interface AppProps {
  data?: Datum[];
  /** Shows a line between `uv` and `pv`. */
  middle?: boolean;
  first?: boolean;
  /** More lines between `uv` and `pv`, from a keyed each block. */
  extra?: string[];
  stroke?: string;
  charts?: number;
}

/** Reactive props that a test can change after mounting. */
export class AppModel implements AppProps {
  data = $state.raw(makeData(7));
  middle = $state.raw(false);
  first = $state.raw(true);
  extra = $state.raw<string[]>([]);
  stroke = $state.raw('red');
  charts = $state.raw(1);
  layer = $state.raw<number | null>(null);
  chart!: MiniChartState;
  onchart = (chart: MiniChartState) => {
    this.chart = chart;
  };
}
