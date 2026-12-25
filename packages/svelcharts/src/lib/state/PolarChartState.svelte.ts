import type { AxisId } from '../core/state/cartesianAxisSlice.js';
import { combineCoordinateForDefaultIndex } from '../core/state/selectors/combiners/combineCoordinateForDefaultIndex.js';
import { combineActiveProps } from '../core/state/selectors/selectors.js';
import type { TooltipIndex, TooltipPayloadConfiguration } from '../core/state/tooltipSlice.js';
import { getCursorPoints } from '../core/util/cursor/getCursorPoints.js';
import { combinePolarViewBox, type PolarChartOptions } from '../core/state/selectors/polarAxisSelectors.js';
import { getBandSizeOfAxis } from '../core/util/ChartUtils.js';
import type { Coordinate, PolarLayout, PolarViewBoxRequired, RelativePointer, TickItem } from '../core/util/types.js';
import type { AxisPipeline } from './AxisPipeline.svelte.js';
import {
  ChartState,
  getChart,
  type ChartOptions,
  type ChartStateOptions,
  type ResolvedChartProps,
} from './ChartState.svelte.js';
import { PolarAxisPipeline, type PolarAxisKind } from './PolarAxisPipeline.svelte.js';
import { stable } from './reactivity.svelte.js';
import { getRegistry } from './register.svelte.js';

const samePlace = (a: PolarViewBoxRequired, b: PolarViewBoxRequired) =>
  (Object.keys(a) as (keyof PolarViewBoxRequired)[]).every((key) => Object.is(a[key], b[key]));

/** The state of a chart with an angle and a radius instead of x and y. */
export class PolarChartState extends ChartState {
  #polar: () => PolarChartOptions;
  #ownProps: () => ResolvedChartProps;

  constructor(
    uid: string,
    options: ChartOptions,
    props: () => ResolvedChartProps,
    polar: () => PolarChartOptions,
    more: ChartStateOptions = {},
  ) {
    super(uid, options, props, more);
    this.#ownProps = props;
    this.#polar = polar;
  }

  protected override createEmpty() {
    return new PolarChartState(this.uid, this.options, this.#ownProps, this.#polar, this.inherited);
  }

  /** `centric`: the angle stands for the categories. `radial`: the radius does. */
  get polarLayout(): PolarLayout {
    return this.props.layout as PolarLayout;
  }

  #viewBox: PolarViewBoxRequired = $derived.by(
    stable(samePlace, () => combinePolarViewBox(this.#polar(), this.width, this.height, this.offset)),
  );
  /** Center, radii and angles of the chart. */
  override get polarViewBox() {
    return this.#viewBox;
  }

  override placeOf(index: TooltipIndex | undefined, series: readonly TooltipPayloadConfiguration[]) {
    const { width, height, polarLayout, offset, tooltipAxis, polarViewBox } = this;
    const ticks = tooltipAxis.tooltipTicks;
    return combineCoordinateForDefaultIndex(width, height, polarLayout, offset, ticks, index, series, polarViewBox);
  }
  override pointNextTo(pointer: RelativePointer, orderedTicks: readonly TickItem[]) {
    const { kind, rangeWithReverse, tooltipTicks } = this.tooltipAxis;
    return combineActiveProps(
      pointer,
      this.polarLayout,
      this.polarViewBox,
      kind,
      rangeWithReverse,
      tooltipTicks,
      orderedTicks,
      this.offset,
    );
  }
  override cursorPoints(place: Coordinate) {
    return getCursorPoints(this.polarLayout, place, this.offset);
  }

  polarAxis(kind: PolarAxisKind, id: AxisId): PolarAxisPipeline {
    return this.ownPipeline(kind, id, () => new PolarAxisPipeline(this, kind, id));
  }

  override axis(): AxisPipeline {
    throw new Error(`<${this.chartName}> has no x and y axis. Use PolarAngleAxis, PolarRadiusAxis and polar series.`);
  }

  /** The axis along which the tooltip moves. */
  override get tooltipAxis(): PolarAxisPipeline {
    return this.polarAxis(this.polarLayout === 'centric' ? 'angleAxis' : 'radiusAxis', this.tooltip.settings.axisId);
  }

  /**
   * Space of one category, in degrees or pixels. RadialBar and Radar look at different ticks of the radius axis, as in
   * Recharts.
   */
  polarBandSize(
    radius: PolarAxisPipeline,
    angle: PolarAxisPipeline,
    radiusTicks: 'ticks' | 'itemTicks',
    isBar = false,
  ) {
    return this.polarLayout === 'radial'
      ? getBandSizeOfAxis(radius.withScale, radius[radiusTicks], isBar)
      : getBandSizeOfAxis(angle.withScale, angle.ticks, isBar);
  }
}

const asPolar = (chart: ChartState, component: string): PolarChartState => {
  if (chart instanceof PolarChartState) return chart;
  throw new Error(`<${component}> has to be placed inside a round chart, for example <PieChart> or <RadarChart>.`);
};
export const getPolarChart = (component: string) => asPolar(getChart(component), component);
/** See `getChartInPlace`. */
export function getPolarChartInPlace(component: string): PolarChartState {
  getPolarChart(component);
  return getRegistry() as PolarChartState;
}
