import { BROWSER } from 'esm-env';
import { getTicks } from '../core/cartesian/getTicks.js';
import type { CSSProperties } from '../core/platform.js';
import type {
  AxisId,
  BaseCartesianAxis,
  XAxisSettings,
  YAxisSettings,
  ZAxisSettings,
} from '../core/state/cartesianAxisSlice.js';
import type { GraphicalItemSettings } from '../core/state/graphicalItemsSlice.js';
import {
  combineAllAppliedValues,
  combineAreasDomain,
  combineAxisDomain,
  combineAxisDomainWithNiceTicks,
  combineAxisTicks,
  combineCategoricalDomain,
  combineDisplayedData,
  combineDomainOfAllAppliedNumericalValuesIncludingErrorValues,
  combineDomainOfStackGroups,
  combineDotsDomain,
  combineDuplicateDomain,
  combineGraphicalItemsData,
  combineGraphicalItemsSettings,
  combineGraphicalItemTicks,
  combineLinesDomain,
  combineNiceTicks,
  combineNumericalDomain,
  combineNumericTicksDomain,
  combineStackGroups,
  combineStackOffsetTypeOfAxis,
  filterGraphicalNotStackedItems,
  filterReferenceElements,
  getDomainDefinition,
  implicitXAxis,
  implicitYAxis,
  implicitZAxis,
  itemAxisPredicate,
  mergeDomains,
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
/** The z axis has a scale like the others, for the size of points, but no place in the chart. */
export type AxisKind = CartesianAxisKind | 'zAxis';

const implicitAxes = { xAxis: implicitXAxis, yAxis: implicitYAxis, zAxis: implicitZAxis as never };

export const sameEntries = (a: readonly unknown[] | undefined, b: readonly unknown[] | undefined) =>
  a === b || (a != null && b != null && a.length === b.length && a.every((value, i) => Object.is(value, b[i])));

/**
 * Everything derived from one axis, from the data to the ticks. Each step only calls a function of Recharts.
 * Deriveds are lazy: an axis that nobody reads costs nothing.
 */
export class AxisPipeline {
  readonly kind: CartesianAxisKind;
  readonly id: AxisId;
  #chart: ChartState;
  #isZ: boolean;
  #predicate: ReturnType<typeof itemAxisPredicate>;

  constructor(chart: ChartState, kind: AxisKind, id: AxisId) {
    this.#chart = chart;
    this.#isZ = kind === 'zAxis';
    // Only the parts about places in the chart differ for the z axis, and nothing asks it for those.
    this.kind = kind as CartesianAxisKind;
    this.id = id;
    this.#predicate = itemAxisPredicate(kind, id);
  }

  /** `undefined` when the user declared no such axis. It then has default settings and takes no space. */
  declared = $derived.by(() => {
    const key = axisKey(this.kind, this.id);
    // Inside of a brush, the axes of the chart around it apply.
    return this.#chart.axisSettings.get(key) ?? this.#chart.mainChart?.axisSettings.get(key);
  });

  settings: XAxisSettings | YAxisSettings = $derived.by(
    () => this.declared ?? { ...implicitAxes[this.kind as AxisKind], id: this.id },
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
      combineDisplayedStackedData(
        this.#stackedItems,
        this.#chart.chartData,
        this.#chart.tooltipAxis.settings as BaseCartesianAxis,
      ),
      this.#stackedItems,
      this.#chart.props.stackOffset,
      this.#chart.props.reverseStackOrder,
    ),
  );

  #referenceDomain = $derived.by(() => {
    const { references } = this.#chart;
    if (references.length === 0) return undefined;
    const own = filterReferenceElements(references, this.kind, this.id);
    const { kind } = this;
    return mergeDomains(
      combineDotsDomain(
        own.filter((settings) => settings.element === 'dot'),
        kind,
      ),
      combineAreasDomain(
        own.filter((settings) => settings.element === 'area'),
        kind,
      ),
      combineLinesDomain(
        own.filter((settings) => settings.element === 'line'),
        kind,
      ),
    );
  });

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
              this.#chart.errorBars,
            ),
        combineDomainOfAllAppliedNumericalValuesIncludingErrorValues(
          this.displayedData,
          this.settings,
          filterGraphicalNotStackedItems(this.items),
          this.#chart.errorBars,
          this.kind,
          this.#chart.displayedData,
          this.#chart.layout,
        ),
        this.#referenceDomain,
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
      if (this.#isZ) return (this.settings as unknown as ZAxisSettings).range as [number, number];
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

  /** The scale of d3 behind `scale`. */
  configuredScale = $derived.by(() =>
    combineConfiguredScale(this.settings, this.realScaleType, this.#domainWithNiceTicks, this.rangeWithReverse),
  );

  scale = $derived.by(() => rechartsScaleFactory(this.configuredScale));

  /** Values in the data, in the order of the axis. */
  sortedValues = $derived.by(() =>
    this.#applied.map((item) => item.value).sort((a, b) => Number(a! > b!) - Number(a! < b!)),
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

  /** What a grid has to know about the axis. */
  gridAxis(values: readonly (number | string)[] | undefined) {
    return {
      axisType: this.kind,
      categoricalDomain: this.categoricalDomain,
      duplicateDomain: this.duplicateDomain,
      isCategorical: isCategoricalAxis(this.#chart.layout, this.kind),
      niceTicks: this.niceTicks,
      range: this.range,
      realScaleType: this.realScaleType,
      scale: this.scale,
      tickCount: this.settings.tickCount,
      ticks: values?.length ? values : this.settings.ticks,
      type: this.settings.type,
    };
  }

  /** Where the grid draws its lines. `values` replaces the ticks of the axis. */
  gridLines(values: readonly (number | string)[] | undefined, syncWithTicks: boolean): number[] {
    const { offset } = this.#chart;
    const ticks = getTicksOfAxis(this.gridAxis(values), true);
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
