import { sortBy } from '../core/util/sortBy.js';
import { createContext, type Component } from 'svelte';
import type { BaseValue } from '../core/cartesian/Area.js';
import type { LegendPayload } from '../core/component/DefaultLegendContent.js';
import type { ReferenceSettings } from '../cartesian/reference.js';
import type { CursorShapeProps } from '../component/Tooltip.svelte';
import { legendDefaults } from '../component/legendDefaults.js';
import type { AxisId, BaseCartesianAxis, XAxisSettings, YAxisSettings } from '../core/state/cartesianAxisSlice.js';
import type { BaseAxisWithScale } from '../core/state/selectors/axisSelectors.js';
import type { ChartData, ChartDataState } from '../core/state/chartDataSlice.js';
import type { ErrorBarsSettings, ErrorBarsState } from '../core/state/errorBarSlice.js';
import type { GraphicalItemSettings } from '../core/state/graphicalItemsSlice.js';
import type { TooltipIndex, TooltipPayloadConfiguration, TooltipPayloadSearcher } from '../core/state/tooltipSlice.js';
import type LabelText from '../component/LabelText.svelte';
import type { LegendSettings } from '../core/state/legendSlice.js';
import { combineCartesianCoordinateForDefaultIndex } from '../core/state/selectors/combiners/combineCoordinateForDefaultIndex.js';
import { combineActiveCartesianProps } from '../core/state/selectors/selectors.js';
import { getCartesianCursorPoints, type getCursorPoints } from '../core/util/cursor/getCursorPoints.js';
import { combineChartOffsetInternal } from '../core/state/selectors/combiners/cartesianLayout.js';
import type { SyncMethod } from '../core/synchronisation/types.js';
import type { CSSProperties } from '../core/platform.js';
import { getBandSizeOfAxis, isCategoricalAxis } from '../core/util/ChartUtils.js';
import type {
  CartesianLayout,
  Coordinate,
  LayoutType,
  Margin,
  PolarCoordinate,
  PolarViewBoxRequired,
  RelativePointer,
  Size,
  StackOffsetType,
  TickItem,
  TooltipEventType,
} from '../core/util/types.js';
import type { ChartTheme } from '../theme/ChartTheme.js';
import { AxisPipeline, axisKey, type AxisKind } from './AxisPipeline.svelte.js';
import { own, stable } from './reactivity.svelte.js';
import { getRegistry } from './register.svelte.js';
import { Registry } from './Registry.svelte.js';
import { toSafeEntries } from './safeEntry.js';
import type { SyncId } from './sync.js';
import { TooltipState } from './TooltipState.svelte.js';

/** Chart props after defaults, as far as calculations need them. */
export interface ResolvedChartProps {
  data: ChartData | undefined;
  width: number;
  height: number;
  layout: LayoutType;
  margin: Partial<Margin>;
  barCategoryGap: number | string;
  barGap: number | string;
  baseValue: BaseValue | undefined;
  barSize: number | string | undefined;
  maxBarSize: number | undefined;
  stackOffset: StackOffsetType;
  reverseStackOrder: boolean;
  accessibilityLayer: boolean;
  syncId: SyncId | undefined;
  syncMethod: SyncMethod | undefined;
}

/** The part of the data that a Brush has chosen. Both ends are included. */
export interface DataRange {
  startIndex: number;
  endIndex: number;
}
export interface CellSettings {
  itemId: string;
  props: object;
}
interface BrushSettings extends Partial<DataRange> {
  height: number;
}

export interface ChartStateOptions {
  isHydrating?: boolean;
  /** Set for the small chart inside of a Brush: the chart that the brush belongs to. */
  mainChart?: ChartState;
  theme?: () => ChartTheme | null | undefined;
}

export interface ChartOptions {
  chartName: string;
  defaultTooltipEventType: TooltipEventType;
  validateTooltipEventTypes: ReadonlyArray<TooltipEventType>;
  /** Finds the entry that belongs to a tooltip index. By default the index is the position in the data. */
  tooltipPayloadSearcher?: TooltipPayloadSearcher;
  // Parts that only some kinds of charts need. They come from the chart, so that the others do not bundle them.
  cursor?: Component<CursorShapeProps>;
  /** Draws labels in places that LabelText does not know. */
  labelText?: typeof LabelText;
}

/** What the tooltip has to know about the axis it moves along, whether that is straight or round. */
export type TooltipAxis = Pick<
  AxisPipeline,
  'displayedData' | 'domain' | 'rangeWithReverse' | 'tooltipTicks' | 'itemTicks'
> & {
  kind: 'xAxis' | 'yAxis' | 'angleAxis' | 'radiusAxis';
  settings: Pick<BaseCartesianAxis, 'dataKey'>;
  withScale: BaseAxisWithScale | undefined;
};

const [getChartOrThrow, setChart] = createContext<ChartState>();
export { setChart };

/** The chart around this component. Components that only make sense inside a chart call this. */
export function getChart(component: string): ChartState {
  const chart = findChart();
  if (!chart) throw new Error(`<${component}> has to be placed inside a chart, for example <LineChart>.`);
  return chart;
}

/**
 * For components that read from the chart while they initialise or in their markup, not in a view. On the server they
 * run once before the chart is complete, and a derived that is read then never changes again. In that pass they get the
 * chart that is thrown away afterwards.
 */
export function getChartInPlace(component: string): ChartState {
  getChart(component);
  return getRegistry() as ChartState;
}

/** `undefined` outside of a chart. */
export function findChart(): ChartState | undefined {
  try {
    return getChartOrThrow();
  } catch {
    return undefined;
  }
}

const shallowEqual = <T extends object>(a: T, b: T) => {
  const keys = Object.keys(a) as (keyof T)[];
  return keys.length === Object.keys(b).length && keys.every((key) => Object.is(a[key], b[key]));
};

const noSize: Size = { width: 0, height: 0 };

export class ChartState extends Registry {
  readonly options: ChartOptions;
  readonly tooltip: TooltipState;
  /** The markup came from the server and this is its first render, which has to reproduce it. */
  readonly isHydrating: boolean;
  readonly mainChart: ChartState | undefined;

  /**
   * False on the server and during the first render, when text sizes are estimated. Turns true once mounted, before the
   * browser paints: from then on sizes are measured.
   */
  live = $state.raw(false);
  /** Font of the chart as a whole. */
  font = $state.raw<CSSProperties | undefined>(undefined);
  legendMeasured = $state.raw<Size | null>(null);
  /** Sizes of axes with `width="auto"` or `height="auto"`. */
  axisMeasured = $state.raw<ReadonlyMap<string, number>>(new Map());

  #theme: ChartStateOptions['theme'];
  #props: () => ResolvedChartProps;
  #axes = new Map<string, unknown>();
  #stops: (() => void)[] = [];

  constructor(uid: string, options: ChartOptions, props: () => ResolvedChartProps, more: ChartStateOptions = {}) {
    super(uid);
    this.options = options;
    this.#props = props;
    this.isHydrating = more.isHydrating ?? false;
    this.mainChart = more.mainChart;
    this.#theme = more.theme;
    this.tooltip = new TooltipState(this);
  }

  protected override createEmpty() {
    return new ChartState(this.uid, this.options, this.#props, this.inherited);
  }

  /** What a copy of this chart needs to know as well. */
  protected get inherited(): ChartStateOptions {
    return { mainChart: this.mainChart, theme: this.#theme };
  }

  get theme(): ChartTheme | undefined {
    return this.#theme?.() ?? undefined;
  }
  /** A theme with colours replaces the default look instead of adding to it. */
  get isThemed(): boolean {
    return this.theme?.graphicalItems !== undefined;
  }

  get props() {
    return this.#props();
  }
  get chartName() {
    return this.options.chartName;
  }
  /** Series with an x and a y ask for this. Polar series ask PolarChartState for its `polarLayout`. */
  get layout() {
    return this.props.layout as CartesianLayout;
  }
  get polarViewBox(): PolarViewBoxRequired | undefined {
    return undefined;
  }

  // Round charts replace these three. The others do without everything about angles.
  /** Where the tooltip goes for an entry of the data that was not chosen with the pointer. */
  placeOf(index: TooltipIndex | undefined, series: readonly TooltipPayloadConfiguration[]) {
    const { width, height, layout, offset, tooltipAxis } = this;
    const ticks = tooltipAxis.tooltipTicks;
    return combineCartesianCoordinateForDefaultIndex(width, height, layout, offset, ticks, index, series) as
      Coordinate | PolarCoordinate | undefined;
  }
  /** The entry of the data next to the pointer. */
  pointNextTo(pointer: RelativePointer, orderedTicks: readonly TickItem[]) {
    const { kind, rangeWithReverse, tooltipTicks } = this.tooltipAxis;
    return combineActiveCartesianProps(
      pointer,
      this.layout,
      kind,
      rangeWithReverse,
      tooltipTicks,
      orderedTicks,
      this.offset,
    );
  }
  cursorPoints(place: Coordinate): ReturnType<typeof getCursorPoints> {
    return getCartesianCursorPoints(this.layout, place, this.offset);
  }
  get width() {
    return this.props.width;
  }
  get height() {
    return this.props.height;
  }

  get syncMethod(): SyncMethod {
    return this.props.syncMethod ?? 'index';
  }

  #brush = $derived(this.extras.findLast((extra) => extra.kind === 'brush')?.settings as BrushSettings | undefined);
  #chosenRange = $state.raw<(DataRange & { count: number }) | undefined>(undefined);

  range: DataRange = $derived.by(
    stable(shallowEqual, () => {
      const count = this.props.data?.length ?? 0;
      const last = Math.max(count - 1, 0);
      const clamp = (index: number) => Math.min(Math.max(index, 0), last);
      const { startIndex = 0, endIndex = last } = this.#chosenRange ?? this.#brush ?? {};
      // With more or fewer entries than before, the end of the data stays in view.
      const isOutdated = this.#chosenRange !== undefined && this.#chosenRange.count !== count;
      return { startIndex: clamp(startIndex), endIndex: isOutdated ? last : clamp(endIndex) };
    }),
  );

  /** Returns whether that changed anything. */
  selectRange({ startIndex, endIndex }: DataRange): boolean {
    const before = this.range;
    this.#chosenRange = { startIndex, endIndex, count: this.props.data?.length ?? 0 };
    return this.range !== before;
  }

  chartData: ChartDataState = $derived.by(() => {
    const { data } = this.props;
    return {
      chartData: data,
      computedData: undefined,
      dataStartIndex: this.range.startIndex,
      dataEndIndex: this.range.endIndex,
    };
  });

  /** The part of the chart's data that is shown. */
  displayedData: ChartData = $derived.by(() => {
    const { chartData, dataStartIndex, dataEndIndex } = this.chartData;
    return chartData?.slice(dataStartIndex, dataEndIndex + 1) ?? [];
  });

  itemSettings: readonly GraphicalItemSettings[] = $derived(
    this.items.map((item) => item.settings as GraphicalItemSettings),
  );
  /** Of all series. They decide which of them gets which colour of the theme. */
  dataKeys = $derived(this.itemSettings.map((item) => item.dataKey).filter((key) => key != null));
  /** By the id of the series they belong to. */
  errorBars: ErrorBarsState = $derived.by(() => {
    const bars: Record<string, ErrorBarsSettings[]> = {};
    for (const { kind, settings } of this.extras) {
      if (kind !== 'errorBar') continue;
      const { itemId, ...bar } = settings as ErrorBarsSettings & { itemId: string };
      (bars[itemId] ??= []).push(bar);
    }
    return bars;
  });
  /** Attributes from `<Cell>`, by the id of the series they belong to. */
  #cells: ReadonlyMap<string, readonly object[]> = $derived.by(() => {
    const cells = new Map<string, object[]>();
    for (const { kind, settings } of this.extras) {
      if (kind !== 'cell') continue;
      const { itemId, props } = settings as CellSettings;
      const own = cells.get(itemId);
      if (own) own.push(props);
      else cells.set(itemId, [props]);
    }
    return cells;
  });
  /** The data with the attributes of the cells of a series. Without cells, the very same data. */
  withCells(itemId: string, entries: ChartData, startIndex = 0): ChartData {
    // What the code says in a cell can be trusted, unlike the data.
    const data = toSafeEntries(entries);
    const cells = this.#cells.get(itemId);
    if (!cells) return data;
    if (data.length === 0) return cells;
    return data.map((entry, i) => {
      const cell = cells[i + startIndex];
      return cell ? { ...(entry as object), ...cell } : entry;
    });
  }
  references = $derived(
    this.extras.filter((extra) => extra.kind === 'reference').map((extra) => extra.settings as ReferenceSettings),
  );
  hasBar = $derived(this.items.some((item) => item.kind === 'bar'));

  /** The last axis declared with an id wins. */
  axisSettings: ReadonlyMap<string, XAxisSettings | YAxisSettings> = $derived.by(() => {
    const settings = new Map<string, XAxisSettings | YAxisSettings>();
    for (const axis of this.axes) {
      const own = axis.settings as XAxisSettings | YAxisSettings;
      const key = axisKey(axis.kind, own.id);
      const measured = this.axisMeasured.get(key);
      const sizeProp = axis.kind === 'xAxis' ? 'height' : 'width';
      const isAuto = (own as unknown as Record<string, unknown>)[sizeProp] === 'auto';
      settings.set(key, isAuto && measured !== undefined ? { ...own, [sizeProp]: measured } : own);
    }
    return settings;
  });
  xAxes = $derived(
    [...this.axisSettings].filter(([key]) => key.startsWith('xAxis')).map(([, a]) => a as XAxisSettings),
  );
  yAxes = $derived(
    [...this.axisSettings].filter(([key]) => key.startsWith('yAxis')).map(([, a]) => a as YAxisSettings),
  );

  #legend = $derived(this.extras.findLast((extra) => extra.kind === 'legend'));
  legendSettings = $derived((this.#legend?.settings ?? legendDefaults) as LegendSettings & LegendLayout);

  legendPayload: readonly LegendPayload[] = $derived.by(() => {
    const payload = this.items.flatMap((item) => item.legend as readonly LegendPayload[]);
    const { itemSorter } = this.legendSettings;
    return itemSorter ? sortBy(payload, itemSorter) : payload;
  });

  offset = $derived.by(
    stable(shallowEqual, () => {
      const legend = this.legendSettings;
      const legendSize =
        legend.takesSpace && !this.mainChart ? (this.legendMeasured ?? legend.estimate?.() ?? noSize) : noSize;
      const { width, height, margin } = this.props;
      // The small chart inside of a brush shows its series only.
      const [xAxes, yAxes] = this.mainChart ? [[], []] : [this.xAxes, this.yAxes];
      const brushHeight = this.#brush?.height ?? 0;
      return combineChartOffsetInternal(width, height, margin, brushHeight, xAxes, yAxes, legend, legendSize);
    }),
  );

  plotArea = $derived({
    x: this.offset.left,
    y: this.offset.top,
    width: this.offset.width,
    height: this.offset.height,
  });

  axis(kind: AxisKind, id: AxisId): AxisPipeline {
    return this.ownPipeline(kind, id, () => new AxisPipeline(this, kind, id));
  }

  protected ownPipeline<T>(kind: string, id: AxisId, create: () => T): T {
    const key = axisKey(kind, id);
    let pipeline = this.#axes.get(key) as T | undefined;
    if (!pipeline) {
      const [created, stop] = own(create);
      this.#axes.set(key, (pipeline = created));
      this.#stops.push(stop);
    }
    return pipeline;
  }

  /** The axis along which the tooltip moves. */
  get tooltipAxis(): TooltipAxis {
    return this.axis(this.layout === 'horizontal' ? 'xAxis' : 'yAxis', this.tooltip.settings.axisId);
  }

  bandSize(x: AxisPipeline, y: AxisPipeline, isBar = false): number | undefined {
    const axis = isCategoricalAxis(this.layout, 'xAxis') ? x : y;
    return getBandSizeOfAxis(axis.withScale, axis.itemTicks, isBar);
  }

  destroy() {
    for (const stop of this.#stops) stop();
  }
}

/** What the Legend component adds to the settings that Recharts knows. */
export interface LegendLayout {
  /** False for a legend inside the plot or in a portal. */
  takesSpace?: boolean;
  /** Size to assume until it can be measured. */
  estimate?: () => Size;
}
