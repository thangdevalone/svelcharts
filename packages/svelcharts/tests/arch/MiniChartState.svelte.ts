import { createContext, type Snippet } from 'svelte';
import { own, stable } from 'svelcharts-src/state/reactivity.svelte.js';
import { Registry, type Entry } from 'svelcharts-src/state/Registry.svelte.js';

export type Datum = { name: string } & Record<string, number | string>;
export type AxisKind = 'xAxis' | 'yAxis';
export interface AxisSettings {
  size: number;
}
export interface LineSettings {
  dataKey: string;
  hide: boolean;
}
export interface MiniChartProps {
  data: readonly Datum[];
  width?: number;
  height?: number;
  children?: Snippet;
  onchart?: (chart: MiniChartState) => void;
}

type Pair = readonly [number, number];
const pairEqual = (a: Pair, b: Pair) => a[0] === b[0] && a[1] === b[1];
const margin = 5;

export const [getMiniChart, setMiniChart] = createContext<MiniChartState>();

export class MiniChartState extends Registry {
  /** How often each derived ran, to prove what an update touches. */
  readonly runs: Record<string, number> = {};
  pointerX = $state.raw<number | null>(null);

  #props: () => MiniChartProps;
  #axes = new Map<AxisKind, AxisPipeline>();
  #stops: (() => void)[] = [];

  constructor(uid: string, props: () => MiniChartProps) {
    super(uid);
    this.#props = props;
  }

  protected override createEmpty() {
    return new MiniChartState(this.uid, this.#props);
  }

  count(name: string) {
    this.runs[name] = (this.runs[name] ?? 0) + 1;
  }

  takeRuns() {
    const runs = { ...this.runs };
    for (const name of Object.keys(this.runs)) delete this.runs[name];
    return runs;
  }

  get data() {
    return this.#props().data;
  }

  get lines() {
    return this.items as readonly Entry<LineSettings>[];
  }

  offset = $derived.by(() => {
    this.count('offset');
    const { width = 400, height = 200 } = this.#props();
    let left = margin;
    let bottom = margin;
    for (const axis of this.axes as readonly Entry<AxisSettings>[]) {
      if (axis.kind === 'yAxis') left += axis.settings.size;
      else bottom += axis.settings.size;
    }
    return { left, top: margin, width: width - left - margin, height: height - margin - bottom };
  });

  axis(kind: AxisKind): AxisPipeline {
    let pipeline = this.#axes.get(kind);
    if (!pipeline) {
      const [created, stop] = own(() => new AxisPipeline(this, kind));
      this.#axes.set(kind, (pipeline = created));
      this.#stops.push(stop);
    }
    return pipeline;
  }

  activeIndex = $derived.by(() => {
    this.count('activeIndex');
    if (this.pointerX === null || this.data.length === 0) return null;
    const [start, end] = this.axis('xAxis').range;
    const last = this.data.length - 1;
    return Math.max(0, Math.min(last, Math.round(((this.pointerX - start) / (end - start)) * last)));
  });

  tooltip = $derived.by(() => {
    this.count('tooltip');
    const datum = this.activeIndex === null ? undefined : this.data[this.activeIndex];
    return datum && { label: datum.name, rows: this.lines.map(({ settings }) => settings.dataKey) };
  });

  destroy() {
    for (const stop of this.#stops) stop();
  }
}

export class AxisPipeline {
  #chart: MiniChartState;
  #kind: AxisKind;

  constructor(chart: MiniChartState, kind: AxisKind) {
    this.#chart = chart;
    this.#kind = kind;
  }

  domain = $derived.by(
    stable<Pair>(pairEqual, () => {
      this.#chart.count(`domain:${this.#kind}`);
      const { data, lines } = this.#chart;
      if (this.#kind === 'xAxis') return [0, Math.max(0, data.length - 1)];
      let max = 0;
      for (const { settings } of lines) {
        if (settings.hide) continue;
        for (const datum of data) max = Math.max(max, Number(datum[settings.dataKey]));
      }
      return [0, max];
    }),
  );

  range = $derived.by(
    stable<Pair>(pairEqual, () => {
      const { left, top, width, height } = this.#chart.offset;
      return this.#kind === 'xAxis' ? [left, left + width] : [top + height, top];
    }),
  );

  scale = $derived.by(() => {
    this.#chart.count(`scale:${this.#kind}`);
    const [d0, d1] = this.domain;
    const [r0, r1] = this.range;
    return (value: number) => r0 + ((value - d0) / (d1 - d0 || 1)) * (r1 - r0);
  });

  ticks = $derived.by(() => {
    this.#chart.count(`ticks:${this.#kind}`);
    if (this.#kind === 'xAxis') return this.#chart.data.map(({ name }, i) => ({ at: this.scale(i), text: name }));
    const [min, max] = this.domain;
    return [0, 0.25, 0.5, 0.75, 1].map((t) => {
      const value = min + (max - min) * t;
      return { at: this.scale(value), text: String(value) };
    });
  });
}
