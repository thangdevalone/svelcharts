import { BROWSER } from 'esm-env';
import { getTicks } from '../core/cartesian/getTicks.js';
import type { CSSProperties } from '../core/platform.js';
import type { AxisId, XAxisSettings, YAxisSettings } from '../core/state/cartesianAxisSlice.js';
import type { ErrorBarsState } from '../core/state/errorBarSlice.js';
import type { GraphicalItemSettings } from '../core/state/graphicalItemsSlice.js';
import {
  combineAllAppliedValues,
  combineAxisDomain,
  combineAxisDomainWithNiceTicks,
  combineAxisTicks,
  combineCategoricalDomain,
  combineDisplayedData,
  combineDomainOfAllAppliedNumericalValuesIncludingErrorValues,
  combineDomainOfStackGroups,
  combineDuplicateDomain,
  combineGraphicalItemsData,
  combineGraphicalItemsSettings,
  combineGraphicalItemTicks,
  combineNiceTicks,
  combineNumericalDomain,
  combineNumericTicksDomain,
  combineStackGroups,
  combineStackOffsetTypeOfAxis,
  filterGraphicalNotStackedItems,
  getDomainDefinition,
  implicitXAxis,
  implicitYAxis,
  itemAxisPredicate,
} from '../core/state/selectors/axisSelectors.js';
import {
  combineCalculatedPadding,
  combineSmallestDistanceBetweenValues,
  combineXAxisPosition,
  combineXAxisRange,
  combineYAxisPosition,
  combineYAxisRange,
} from '../core/state/selectors/combiners/cartesianLayout.js';
import { combineAxisRangeWithReverse } from '../core/state/selectors/combiners/combineAxisRangeWithReverse.js';
import { combineConfiguredScale } from '../core/state/selectors/combiners/combineConfiguredScale.js';
import { combineDisplayedStackedData } from '../core/state/selectors/combiners/combineDisplayedStackedData.js';
import { combineRealScaleType } from '../core/state/selectors/combiners/combineRealScaleType.js';
import { combineTicksOfTooltipAxis } from '../core/state/selectors/tooltipSelectors.js';
import { isStackedGraphicalItem } from '../core/state/types/StackedGraphicalItem.js';
import { numericalDomainSpecifiedWithoutRequiringData } from '../core/util/isDomainSpecifiedByUser.js';
import { getCoordinatesOfGrid, getTicksOfAxis, isCategoricalAxis } from '../core/util/ChartUtils.js';
import { createTextEstimator, getTextMeasurer, type TextMeasurer } from '../core/util/textMeasurer.js';
import type { CartesianTickItem, TickItem } from '../core/util/types.js';
import { rechartsScaleFactory } from '../core/util/scale/RechartsScale.js';
import type { ChartState } from './ChartState.svelte.js';
import { stable } from './reactivity.svelte.js';

export type CartesianAxisKind = 'xAxis' | 'yAxis';

const noErrorBars: ErrorBarsState = {};

const sameEntries = (a: readonly unknown[] | undefined, b: readonly unknown[] | undefined) =>
  a === b || (a != null && b != null && a.length === b.length && a.every((value, i) => Object.is(value, b[i])));

/**
 * Everything derived from one axis, from the data to the ticks. Each step only calls a function of Recharts.
 * Deriveds are lazy: an axis that nobody reads costs nothing.
 */
export class AxisPipeline {
  readonly kind: CartesianAxisKind;
  readonly id: AxisId;
  #chart: ChartState;
  #predicate: ReturnType<typeof itemAxisPredicate>;

  constructor(chart: ChartState, kind: CartesianAxisKind, id: AxisId) {
    this.#chart = chart;
    this.kind = kind;
    this.id = id;
    this.#predicate = itemAxisPredicate(kind, id);
  }

  /** `undefined` when the user declared no such axis. It then has default settings and takes no space. */
  declared = $derived.by(() => this.#chart.axisSettings.get(axisKey(this.kind, this.id)));

  settings: XAxisSettings | YAxisSettings = $derived.by(
    () => this.declared ?? { ...(this.kind === 'xAxis' ? implicitXAxis : implicitYAxis), id: this.id },
  );

  items: readonly GraphicalItemSettings[] = $derived.by(
    stable(sameEntries, () =>
      combineGraphicalItemsSettings(this.#chart.itemSettings, this.settings, this.#predicate as never),
    ),
  );

  #itemsData = $derived.by(stable(sameEntries, () => combineGraphicalItemsData(this.items)));

  displayedData = $derived.by(() => combineDisplayedData(this.#itemsData, this.#chart.chartData));

  #applied = $derived.by(() =>
    combineAllAppliedValues(
      this.displayedData,
      this.settings,
      this.items,
      this.#chart.chartData,
      this.items.some((item) => !item.data),
      this.#itemsData,
      this.#chart.layout,
      this.kind,
    ),
  );

  #domainDefinition = $derived.by(() => getDomainDefinition(this.settings));

  #domainFromUser = $derived.by(() =>
    numericalDomainSpecifiedWithoutRequiringData(this.#domainDefinition, this.settings.allowDataOverflow),
  );

  #stackedItems = $derived(this.items.filter(isStackedGraphicalItem));

  stackGroups = $derived.by(() =>
    combineStackGroups(
      combineDisplayedStackedData(this.#stackedItems, this.#chart.chartData, this.#chart.tooltipAxis.settings),
      this.#stackedItems,
      this.#chart.props.stackOffset,
      this.#chart.props.reverseStackOrder,
    ),
  );

  #numericalDomain = $derived.by(
    stable(sameEntries, () =>
      combineNumericalDomain(
        this.settings,
        this.#domainDefinition,
        this.#domainFromUser,
        this.#stackedItems.length === 0
          ? undefined
          : combineDomainOfStackGroups(
              this.stackGroups,
              this.#chart.chartData,
              this.kind,
              this.#domainFromUser,
              noErrorBars,
            ),
        combineDomainOfAllAppliedNumericalValuesIncludingErrorValues(
          this.displayedData,
          this.settings,
          filterGraphicalNotStackedItems(this.items),
          noErrorBars,
          this.kind,
          this.#chart.displayedData,
          this.#chart.layout,
        ),
        undefined, // reference elements come with ReferenceLine and its siblings
        this.#chart.layout,
        this.kind,
        combineNumericTicksDomain(this.settings),
      ),
    ),
  );

  /** Before it is widened to the nice ticks. */
  domain = $derived.by(
    stable(sameEntries, () =>
      combineAxisDomain(
        this.settings,
        this.#chart.layout,
        this.displayedData,
        this.#applied,
        combineStackOffsetTypeOfAxis(this.#chart.props.stackOffset, this.#chart.itemSettings, this.#predicate as never),
        this.kind,
        this.#numericalDomain,
      ),
    ),
  );

  realScaleType = $derived.by(() => combineRealScaleType(this.settings, this.#chart.hasBar, this.#chart.chartName));

  niceTicks = $derived.by(stable(sameEntries, () => combineNiceTicks(this.domain, this.settings, this.realScaleType)));

  #domainWithNiceTicks = $derived.by(
    stable(sameEntries, () => combineAxisDomainWithNiceTicks(this.settings, this.domain, this.niceTicks, this.kind)),
  );

  range = $derived.by(
    stable(sameEntries, () => {
      const { layout, offset, props } = this.#chart;
      const { padding, type } = this.settings;
      const calculated =
        typeof padding === 'string'
          ? combineCalculatedPadding(
              combineSmallestDistanceBetweenValues(this.#applied, type),
              layout,
              props.barCategoryGap,
              offset,
              padding,
            )
          : 0;
      return this.kind === 'xAxis'
        ? combineXAxisRange(offset, padding as XAxisSettings['padding'], calculated)
        : combineYAxisRange(offset, layout, padding as YAxisSettings['padding'], calculated);
    }),
  );

  rangeWithReverse = $derived.by(stable(sameEntries, () => combineAxisRangeWithReverse(this.settings, this.range)));

  scale = $derived.by(() =>
    rechartsScaleFactory(
      combineConfiguredScale(this.settings, this.realScaleType, this.#domainWithNiceTicks, this.rangeWithReverse),
    ),
  );

  withScale = $derived(this.scale && { ...this.settings, scale: this.scale });

  duplicateDomain = $derived.by(() =>
    combineDuplicateDomain(this.#chart.layout, this.#applied, this.settings, this.kind),
  );

  categoricalDomain = $derived.by(() =>
    combineCategoricalDomain(this.#chart.layout, this.#applied, this.settings, this.kind),
  );

  /** Ticks of the axis itself, before overlapping labels are taken out. */
  ticks = $derived.by(() =>
    combineAxisTicks(
      this.#chart.layout,
      this.settings,
      this.realScaleType,
      this.scale,
      this.niceTicks,
      this.range,
      this.duplicateDomain,
      this.categoricalDomain,
      this.kind,
    ),
  );

  /** Positions of the data points along this axis. */
  itemTicks = $derived.by(() =>
    combineGraphicalItemTicks(
      this.#chart.layout,
      this.settings,
      this.scale,
      this.range,
      this.duplicateDomain,
      this.categoricalDomain,
      this.kind,
    ),
  );

  /** Positions that the pointer snaps to when this is the axis of the tooltip. */
  tooltipTicks = $derived.by(() =>
    combineTicksOfTooltipAxis(
      this.#chart.layout,
      this.settings,
      this.realScaleType,
      this.scale,
      this.rangeWithReverse,
      this.duplicateDomain,
      this.categoricalDomain,
      this.kind,
    ),
  );

  /** Font of the tick labels as the browser resolved it. Unknown until the first labels are in the document. */
  tickFont = $state.raw<CSSProperties | undefined>(undefined);

  #measurer: TextMeasurer = $derived.by(() => {
    const font = this.tickFont ?? this.#chart.font;
    return this.#chart.live && font ? getTextMeasurer(font) : createTextEstimator();
  });

  #withoutOverlap(ticks: readonly TickItem[] | null | undefined) {
    const { settings } = this;
    // The first render of a chart that did not come from the server: nobody sees it, and measuring starts right after.
    if (BROWSER && !this.#chart.live && !this.#chart.isHydrating) return [];
    const { width, height } = this.#chart;
    return getTicks(
      {
        angle: settings.angle,
        interval: settings.interval,
        minTickGap: settings.minTickGap,
        orientation: settings.orientation,
        tick: settings.tick ?? true,
        tickFormatter: settings.tickFormatter,
        ticks: (ticks as readonly CartesianTickItem[] | null | undefined) ?? null,
        unit: settings.unit,
        viewBox: { x: 0, y: 0, width, height },
      },
      undefined,
      undefined,
      this.#measurer,
    );
  }

  /** The ticks whose labels fit next to each other. */
  shownTicks = $derived.by(() => this.#withoutOverlap(this.ticks));

  /** Where the grid draws its lines. `values` replaces the ticks of the axis. */
  gridLines(values: readonly (number | string)[] | undefined, syncWithTicks: boolean): number[] {
    const { layout, offset } = this.#chart;
    const ticks = getTicksOfAxis(
      {
        axisType: this.kind,
        categoricalDomain: this.categoricalDomain,
        duplicateDomain: this.duplicateDomain,
        isCategorical: isCategoricalAxis(layout, this.kind),
        niceTicks: this.niceTicks,
        range: this.range,
        realScaleType: this.realScaleType,
        scale: this.scale,
        tickCount: this.settings.tickCount,
        ticks: values?.length ? values : this.settings.ticks,
        type: this.settings.type,
      },
      true,
    );
    const [start, size] = this.kind === 'xAxis' ? [offset.left, offset.width] : [offset.top, offset.height];
    return getCoordinatesOfGrid(this.#withoutOverlap(ticks), start, start + size, syncWithTicks);
  }

  position = $derived.by(() => {
    const { offset, height, width, xAxes, yAxes } = this.#chart;
    return this.kind === 'xAxis'
      ? combineXAxisPosition(offset, height, xAxes, this.settings as XAxisSettings)
      : combineYAxisPosition(offset, width, yAxes, this.settings as YAxisSettings);
  });
}

/** Recharts tells the ids 0 and '0' apart. */
export const axisKey = (kind: string, id: AxisId) => `${kind}:${typeof id}:${id}`;
