import { untrack } from 'svelte';
import type { ChartState } from '../state/ChartState.svelte.js';

/**
 * Stores the measured size of an axis. A wider axis can change its own ticks and so its width again. When a size comes
 * back that was left before, the two would alternate forever: the larger one stays, which cuts off no label.
 */
export class AutoSize {
  #chart: ChartState;
  #history: number[] = [];
  #data: unknown;

  constructor(chart: ChartState) {
    this.#chart = chart;
  }

  update(key: string, size: number) {
    untrack(() => {
      const chart = this.#chart;
      if (this.#data !== chart.props.data) {
        this.#data = chart.props.data;
        this.#history = [];
      }
      const current = chart.axisMeasured.get(key);
      if (size === current || (current !== undefined && size < current && this.#history.includes(size))) return;
      this.#history.push(size);
      chart.axisMeasured = new Map(chart.axisMeasured).set(key, size);
    });
  }
}
