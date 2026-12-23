import { getContext, setContext } from 'svelte';
import type { AxisId } from '../core/state/cartesianAxisSlice.js';
import type { ErrorBarDirection } from '../core/cartesian/ErrorBar.js';
import type { CartesianViewBoxRequired, PolarViewBoxRequired, TrapezoidViewBox } from '../core/util/types.js';
import type { LabelTheme } from '../core/theme/RechartsTheme.js';
import type { ItemClipArea } from '../state/clip.js';

const BOX = Symbol('svelcharts.labelBox');
const SERIES = Symbol('svelcharts.series');
const LAYER = Symbol('svelcharts.labelLayer');

/** Place and size of what a label belongs to: a rectangle, a trapezoid of a funnel, or a sector of a round chart. */
export type LabelViewBox = CartesianViewBoxRequired | TrapezoidViewBox | PolarViewBoxRequired;

export const toTrapezoid = (box: CartesianViewBoxRequired | TrapezoidViewBox): TrapezoidViewBox => ({
  upperWidth: box.width,
  lowerWidth: box.width,
  ...box,
});

/** Tells the labels inside of a component what they belong to. Without a box they are not drawn. */
export const setLabelBox = (box: () => LabelViewBox | undefined) => setContext(BOX, box);
/** `undefined` when nothing but the chart is around the label. */
export const getLabelBox = () => getContext<(() => LabelViewBox | undefined) | undefined>(BOX);

/** One label of a LabelList. */
export interface LabelEntry {
  value: unknown;
  payload: unknown;
  viewBox: LabelViewBox;
  parentViewBox?: CartesianViewBoxRequired;
  fill?: string;
  /** The colours of the shape, for labels that follow them in a theme. */
  shape?: { fill?: string; stroke?: string };
  index: number;
}

export interface ErrorPoint {
  x: number | null | undefined;
  y: number | null | undefined;
  value?: unknown;
  payload?: unknown;
}

/** What a series offers to the parts inside of it. */
export interface SeriesContext {
  readonly name: string;
  readonly id: string;
  /** Whether labels can be on top of a filled shape, instead of next to a point. */
  readonly isFilled?: boolean;
  /** What the theme says about the labels of this series. */
  readonly theme?: LabelTheme;
  /** The same, for series whose shapes take a part of the theme each. */
  themeOf?: (index: number) => LabelTheme | undefined;
  /** Absent in round charts. */
  readonly xAxisId?: AxisId;
  readonly yAxisId?: AxisId;
  /** `undefined` while the shapes move: labels appear when they have arrived. */
  labels: () => readonly LabelEntry[] | undefined;
  clip: () => { area: ItemClipArea; path: string } | undefined;
  /** Absent for series that cannot have error bars. */
  errorPoints?: (direction: ErrorBarDirection) => readonly ErrorPoint[] | undefined;
  /** From the corner of a shape to its middle. */
  errorOffset?: () => number;
}

export const setSeries = (series: SeriesContext) => setContext(SERIES, series);
export function getSeries(component: string): SeriesContext {
  const series = getContext<SeriesContext | undefined>(SERIES);
  if (!series) throw new Error(`<${component}> has to be placed inside a series, for example <Bar>.`);
  return series;
}

/** Where labels are painted. Their backgrounds go to a layer below all of them, so that no label covers another one. */
export interface LabelLayer {
  owner: string;
  zIndex: () => number;
}
export const setLabelLayer = (layer: LabelLayer) => setContext(LAYER, layer);
/** `undefined` for text that is no label. Its background is right behind it. */
export const getLabelLayer = () => getContext<LabelLayer | undefined>(LAYER);
