import sortBy from 'es-toolkit/compat/sortBy';
import type { AxisId } from '../core/state/cartesianAxisSlice.js';
import { arrayTooltipSearcher } from '../core/state/optionsSlice.js';
import { combineActiveLabel } from '../core/state/selectors/combiners/combineActiveLabel.js';
import { combineActiveTooltipIndex } from '../core/state/selectors/combiners/combineActiveTooltipIndex.js';
import { combineCoordinateForDefaultIndex } from '../core/state/selectors/combiners/combineCoordinateForDefaultIndex.js';
import { combineTooltipInteractionState } from '../core/state/selectors/combiners/combineTooltipInteractionState.js';
import { combineTooltipPayload } from '../core/state/selectors/combiners/combineTooltipPayload.js';
import { combineTooltipPayloadConfigurations } from '../core/state/selectors/combiners/combineTooltipPayloadConfigurations.js';
import { combineActiveProps } from '../core/state/selectors/selectors.js';
import { combineTooltipEventType } from '../core/state/selectors/selectTooltipEventType.js';
import {
  initialState,
  noInteraction,
  type TooltipIndex,
  type TooltipInteractionState,
  type TooltipPayload,
  type TooltipPayloadConfiguration,
  type TooltipState as RechartsTooltipState,
} from '../core/state/tooltipSlice.js';
import type { TooltipTrigger } from '../core/chart/types.js';
import type { Coordinate, RelativePointer } from '../core/util/types.js';
import type { ChartState } from './ChartState.svelte.js';
import { stable } from './reactivity.svelte.js';

export interface TooltipSettings {
  shared: boolean | undefined;
  trigger: TooltipTrigger;
  axisId: AxisId;
  active: boolean | undefined;
  defaultIndex: TooltipIndex | undefined;
}

const defaultSettings: TooltipSettings = {
  shared: undefined,
  trigger: 'hover',
  axisId: 0,
  active: false,
  defaultIndex: undefined,
};

const samePoint = (a: Coordinate | undefined, b: Coordinate | undefined) => a?.x === b?.x && a?.y === b?.y;

/**
 * Which data point is active, and what follows from it. Nothing that draws the chart reads from here, so moving the
 * pointer cannot cause scales or points to be calculated again.
 */
export class TooltipState {
  #chart: ChartState;

  axisHover = $state.raw<TooltipInteractionState>(noInteraction);
  axisClick = $state.raw<TooltipInteractionState>(noInteraction);
  keyboard = $state.raw<TooltipInteractionState>(noInteraction);

  constructor(chart: ChartState) {
    this.#chart = chart;
  }

  settings: TooltipSettings = $derived.by(
    () =>
      (this.#chart.extras.findLast((extra) => extra.kind === 'tooltip')?.settings as TooltipSettings | undefined) ??
      defaultSettings,
  );

  #configurations: readonly TooltipPayloadConfiguration[] = $derived.by(() =>
    this.#chart.items.flatMap((item) => (item.tooltip as TooltipPayloadConfiguration | undefined) ?? []),
  );

  /** In the shape that the functions of Recharts expect. */
  #state: RechartsTooltipState = $derived.by(() => ({
    ...initialState,
    axisInteraction: { hover: this.axisHover, click: this.axisClick },
    keyboardInteraction: this.keyboard,
    tooltipItemPayloads: this.#configurations,
    settings: this.settings,
  }));

  eventType = $derived.by(() => {
    const { defaultTooltipEventType, validateTooltipEventTypes } = this.#chart.options;
    return combineTooltipEventType(this.settings.shared, defaultTooltipEventType, validateTooltipEventTypes);
  });

  #interaction = $derived.by(() =>
    combineTooltipInteractionState(this.#state, this.eventType, this.settings.trigger, this.settings.defaultIndex),
  );

  /** A primitive: while the pointer stays near the same data point, nothing below runs again. */
  index: TooltipIndex = $derived.by(() => {
    const axis = this.#chart.tooltipAxis;
    const index = combineActiveTooltipIndex(
      this.#interaction,
      axis.displayedData,
      axis.settings.dataKey as never,
      axis.domain,
    );
    // Data can shrink while the pointer rests on its last point.
    const count = axis.tooltipTicks?.length ?? axis.displayedData.length;
    return index != null && Number(index) >= count ? null : index;
  });

  isActive = $derived(this.#interaction.active && this.index != null);
  graphicalItemId = $derived(this.#interaction.graphicalItemId);

  #activeConfigurations = $derived.by(() =>
    combineTooltipPayloadConfigurations(this.#state, this.eventType, this.settings.trigger, this.settings.defaultIndex),
  );

  label = $derived.by(() => combineActiveLabel(this.#chart.tooltipAxis.tooltipTicks, this.index));

  payload: TooltipPayload = $derived.by(
    () =>
      combineTooltipPayload(
        this.eventType === 'axis' ? this.#configurations : this.#activeConfigurations,
        this.index,
        this.#chart.chartData,
        this.#chart.tooltipAxis.settings.dataKey,
        this.label,
        arrayTooltipSearcher,
        this.eventType,
      ) ?? [],
  );

  activeDataPoints: readonly unknown[] = $derived.by(() =>
    this.isActive ? [...new Set(this.payload.map((entry) => entry.payload).filter((point) => point != null))] : [],
  );

  coordinate: Coordinate | undefined = $derived.by(
    stable(samePoint, () => {
      const { coordinate } = this.#interaction;
      return (coordinate ?? this.coordinateOf(this.settings.defaultIndex)) as Coordinate | undefined;
    }),
  );

  coordinateOf(index: TooltipIndex | undefined): Coordinate | undefined {
    const { width, height, layout, offset, tooltipAxis } = this.#chart;
    return combineCoordinateForDefaultIndex(
      width,
      height,
      layout,
      offset,
      tooltipAxis.tooltipTicks,
      index,
      this.#activeConfigurations,
      undefined,
    ) as Coordinate | undefined;
  }

  #orderedTicks = $derived.by(() => sortBy(this.#chart.tooltipAxis.tooltipTicks, (tick) => tick.coordinate));

  /** The data point next to a position in the chart. `undefined` outside of the plot area. */
  locate(pointer: RelativePointer) {
    const { layout, tooltipAxis, offset } = this.#chart;
    return combineActiveProps(
      pointer,
      layout,
      undefined,
      tooltipAxis.kind,
      tooltipAxis.rangeWithReverse,
      tooltipAxis.tooltipTicks,
      this.#orderedTicks,
      offset,
    );
  }

  hover(pointer: RelativePointer) {
    if (this.eventType !== 'axis') return;
    const active = this.locate(pointer);
    if (active?.activeIndex == null) {
      this.leave();
      return;
    }
    this.#deactivateKeyboard();
    this.axisHover = interactionAt(active.activeIndex, active.activeCoordinate);
  }

  click(pointer: RelativePointer) {
    const active = this.locate(pointer);
    if (active?.activeIndex == null) return;
    this.#deactivateKeyboard();
    this.axisClick = interactionAt(active.activeIndex, active.activeCoordinate);
  }

  /** Keeps the position, so that the tooltip moves on from there when the pointer comes back. */
  leave() {
    if (this.axisHover.active) this.axisHover = { ...this.axisHover, active: false };
  }

  setKeyboard(active: boolean, index: TooltipIndex | undefined) {
    this.keyboard = { ...noInteraction, active, index, coordinate: this.coordinateOf(index) };
  }

  #deactivateKeyboard() {
    if (this.keyboard.active) this.keyboard = { ...this.keyboard, active: false };
  }

  /** Whether the tooltip can stop at this index. After zooming or with a narrow domain some points are out of view. */
  isReachable(index: number): boolean {
    const { displayedData, settings, domain } = this.#chart.tooltipAxis;
    const interaction = { ...noInteraction, index: String(index) };
    return combineActiveTooltipIndex(interaction, displayedData, settings.dataKey as never, domain) != null;
  }
}

const interactionAt = (index: TooltipIndex, coordinate: Coordinate | undefined): TooltipInteractionState => ({
  ...noInteraction,
  active: true,
  index,
  coordinate,
});
