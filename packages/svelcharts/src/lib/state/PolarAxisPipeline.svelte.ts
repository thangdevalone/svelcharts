import type { AxisId } from '../core/state/cartesianAxisSlice.js';
import type { GraphicalItemSettings } from '../core/state/graphicalItemsSlice.js';
import type { AngleAxisSettings, RadiusAxisSettings } from '../core/state/polarAxisSlice.js';
import {
  combineAppliedValues,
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
  combineStackGroups,
  combineStackOffsetTypeOfAxis,
  getDomainDefinition,
  itemAxisPredicate,
  type AxisRange,
} from '../core/state/selectors/axisSelectors.js';
import { combineAxisRangeWithReverse } from '../core/state/selectors/combiners/combineAxisRangeWithReverse.js';
import { combineCheckedDomain } from '../core/state/selectors/combiners/combineCheckedDomain.js';
import { combineConfiguredScale } from '../core/state/selectors/combiners/combineConfiguredScale.js';
import { combineDisplayedStackedData } from '../core/state/selectors/combiners/combineDisplayedStackedData.js';
import { combineRealScaleType } from '../core/state/selectors/combiners/combineRealScaleType.js';
import {
  combineUniqueAngleTicks,
  implicitAngleAxis,
  implicitRadiusAxis,
} from '../core/state/selectors/polarAxisSelectors.js';
import { combineTicksOfTooltipAxis } from '../core/state/selectors/tooltipSelectors.js';
import { isStackedGraphicalItem } from '../core/state/types/StackedGraphicalItem.js';
import { getAxisTypeBasedOnLayout } from '../core/util/getAxisTypeBasedOnLayout.js';
import { numericalDomainSpecifiedWithoutRequiringData } from '../core/util/isDomainSpecifiedByUser.js';
import { rechartsScaleFactory } from '../core/util/scale/RechartsScale.js';
import { axisKey, sameEntries } from './AxisPipeline.svelte.js';
import type { PolarChartState } from './PolarChartState.svelte.js';
import { stable } from './reactivity.svelte.js';

export type PolarAxisKind = 'angleAxis' | 'radiusAxis';

const noErrorBars = {};

/** What AxisPipeline is for the x and y axis: every step from the data to the ticks, for the axes of a round chart. */
export class PolarAxisPipeline {
  readonly kind: PolarAxisKind;
  readonly id: AxisId;
  #chart: PolarChartState;
  #predicate: ReturnType<typeof itemAxisPredicate>;

  constructor(chart: PolarChartState, kind: PolarAxisKind, id: AxisId) {
    this.#chart = chart;
    this.kind = kind;
    this.id = id;
    this.#predicate = itemAxisPredicate(kind, id);
  }

  settings: AngleAxisSettings | RadiusAxisSettings = $derived.by(() => {
    const declared = this.#chart.axisSettings.get(axisKey(this.kind, this.id));
    if (declared) return declared as AngleAxisSettings | RadiusAxisSettings;
    const implicit = this.kind === 'angleAxis' ? implicitAngleAxis : implicitRadiusAxis;
    const type = getAxisTypeBasedOnLayout(this.#chart.polarLayout, this.kind, implicit.type) ?? 'category';
    return { ...implicit, id: this.id, type };
  });

  items: readonly GraphicalItemSettings[] = $derived.by(
    stable(sameEntries, () =>
      combineGraphicalItemsSettings(this.#chart.itemSettings, this.settings, this.#predicate as never),
    ),
  );

  displayedData = $derived.by(() => combineDisplayedData(combineGraphicalItemsData(this.items), this.#chart.chartData));

  #applied = $derived.by(() =>
    combineAppliedValues(this.displayedData, this.settings, this.items, this.#chart.polarLayout, this.kind),
  );

  #domainDefinition = $derived.by(() => getDomainDefinition(this.settings));

  #domainFromUser = $derived.by(() =>
    numericalDomainSpecifiedWithoutRequiringData(this.#domainDefinition, this.settings.allowDataOverflow),
  );

  #stackedItems = $derived(this.items.filter(isStackedGraphicalItem));

  stackGroups = $derived.by(() =>
    combineStackGroups(
      combineDisplayedStackedData(this.#stackedItems, this.#chart.chartData, this.#chart.tooltipAxis.settings as never),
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
          this.items,
          noErrorBars,
          this.kind,
          this.#chart.displayedData,
          this.#chart.polarLayout,
        ),
        undefined,
        this.#chart.polarLayout,
        this.kind,
      ),
    ),
  );

  domain = $derived.by(
    stable(sameEntries, () =>
      combineAxisDomain(
        this.settings,
        this.#chart.polarLayout,
        this.displayedData,
        this.#applied,
        combineStackOffsetTypeOfAxis(this.#chart.props.stackOffset, this.#chart.itemSettings, this.#predicate as never),
        this.kind,
        this.#numericalDomain,
      ),
    ),
  );

  realScaleType = $derived.by(() =>
    combineRealScaleType(
      this.settings,
      this.#chart.items.some((item) => item.kind === 'radialBar'),
      this.#chart.chartName,
    ),
  );

  niceTicks = $derived.by(stable(sameEntries, () => combineNiceTicks(this.domain, this.settings, this.realScaleType)));

  #checkedDomain = $derived.by(
    stable(sameEntries, () =>
      combineCheckedDomain(
        this.realScaleType,
        combineAxisDomainWithNiceTicks(this.settings, this.domain, this.niceTicks, this.kind),
      ),
    ),
  );

  range: AxisRange = $derived.by(
    stable(sameEntries as (a: AxisRange, b: AxisRange) => boolean, (): AxisRange => {
      const { startAngle, endAngle, innerRadius, outerRadius } = this.#chart.polarViewBox;
      return this.kind === 'angleAxis' ? [startAngle, endAngle] : [innerRadius, outerRadius];
    }),
  );

  rangeWithReverse = $derived.by(stable(sameEntries, () => combineAxisRangeWithReverse(this.settings, this.range)));

  scale = $derived.by(() =>
    rechartsScaleFactory(
      combineConfiguredScale(this.settings, this.realScaleType, this.#checkedDomain, this.rangeWithReverse),
    ),
  );

  withScale = $derived(this.scale && { ...this.settings, scale: this.scale });

  #duplicateDomain = $derived.by(() =>
    combineDuplicateDomain(this.#chart.polarLayout, this.#applied, this.settings, this.kind),
  );

  #categoricalDomain = $derived.by(() =>
    combineCategoricalDomain(this.#chart.polarLayout, this.#applied, this.settings, this.kind),
  );

  ticks = $derived.by(() =>
    combineAxisTicks(
      this.#chart.polarLayout,
      this.settings,
      this.realScaleType,
      this.scale,
      this.niceTicks,
      this.rangeWithReverse,
      this.#duplicateDomain,
      this.#categoricalDomain,
      this.kind,
    ),
  );

  /** What the axis and the grid draw. On a full circle, the first and the last tick can be in the same place. */
  shownTicks = $derived.by(() => (this.kind === 'angleAxis' ? combineUniqueAngleTicks(this.ticks) : this.ticks) ?? []);

  /** Positions of the data points along this axis. */
  itemTicks = $derived.by(() =>
    combineGraphicalItemTicks(
      this.#chart.polarLayout,
      this.settings,
      this.scale,
      this.rangeWithReverse,
      this.#duplicateDomain,
      this.#categoricalDomain,
      this.kind,
    ),
  );

  /** Positions that the pointer snaps to when this is the axis of the tooltip. */
  tooltipTicks = $derived.by(() =>
    combineTicksOfTooltipAxis(
      this.#chart.polarLayout,
      this.settings,
      this.realScaleType,
      this.scale,
      this.rangeWithReverse,
      this.#duplicateDomain,
      this.#categoricalDomain,
      this.kind,
    ),
  );
}
