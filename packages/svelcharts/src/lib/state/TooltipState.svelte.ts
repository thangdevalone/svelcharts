import { sortBy } from '../core/util/sortBy.js';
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
import type { GraphicalItemSettings } from '../core/state/graphicalItemsSlice.js';
import type { TooltipTrigger } from '../core/chart/types.js';
import type { Coordinate, DataKey, RelativePointer } from '../core/util/types.js';
import { ITEM_ID, ITEM_INDEX } from './itemEvents.js';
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

/** One shape of a series: a bar or a point. */
export interface ItemTarget {
  id: string;
  index: number | string;
  dataKey: DataKey<any> | undefined; // eslint-disable-line @typescript-eslint/no-explicit-any
  coordinate: Coordinate | undefined;
}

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
  itemHover = $state.raw<TooltipInteractionState>(noInteraction);
  itemClick = $state.raw<TooltipInteractionState>(noInteraction);
  /** What another chart with the same `syncId` shows. */
  sync = $state.raw<TooltipInteractionState>(noInteraction);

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
    itemInteraction: { hover: this.itemHover, click: this.itemClick },
    keyboardInteraction: this.keyboard,
    syncInteraction: { ...initialState.syncInteraction, ...this.sync },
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

  /** Set where an index is no number: all of them, in the order of the arrow keys. */
  get #names(): readonly string[] | undefined {
    return this.#configurations[0]?.indexes;
  }
  indexAt(position: number): string {
    return this.#names?.[position] ?? String(position);
  }
  positionOf(index: TooltipIndex): number {
    return this.#names?.indexOf(index ?? '') ?? Number(index);
  }

  /** How many stops there are for the arrow keys. */
  get pointCount(): number {
    if (this.#names) return this.#names.length;
    const { tooltipTicks, displayedData } = this.#chart.tooltipAxis;
    // Single shapes: the keys go through the first series.
    if (this.eventType === 'item') {
      return (
        ((this.#configurations[0]?.dataDefinedOnItem as readonly unknown[] | undefined) ?? displayedData).length ?? 0
      );
    }
    return tooltipTicks?.length || displayedData.length;
  }

  /** What the index counts. A funnel can have data of its own, which no axis knows about. */
  #displayedData = $derived.by(() => {
    const { displayedData } = this.#chart.tooltipAxis;
    if (this.eventType === 'axis' || displayedData.length > 0) return displayedData;
    const { graphicalItemId } = this.#interaction;
    const active = this.#chart.items.find(({ settings }) => (settings as GraphicalItemSettings).id === graphicalItemId);
    return (active?.settings as GraphicalItemSettings | undefined)?.data ?? displayedData;
  });

  /** A primitive: while the pointer stays near the same data point, nothing below runs again. */
  index: TooltipIndex = $derived.by(() => {
    const axis = this.#chart.tooltipAxis;
    const index = combineActiveTooltipIndex(
      this.#interaction,
      this.#displayedData as never,
      axis.settings.dataKey as never,
      axis.domain,
    );
    // Data can shrink while the pointer rests on its last point.
    const count = this.eventType === 'axis' ? this.pointCount : this.#displayedData.length;
    return index != null && Number(index) >= count ? null : index;
  });

  isActive = $derived(this.#interaction.active && this.index != null);
  graphicalItemId = $derived(this.#interaction.graphicalItemId);
  /** Only set when single shapes react to the pointer, and not whole categories. */
  activeDataKey = $derived(this.#interaction.dataKey);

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
        this.#chart.options.tooltipPayloadSearcher ?? arrayTooltipSearcher,
        this.eventType,
      ) ?? [],
  );

  activeDataPoints: readonly unknown[] = $derived.by(() =>
    this.isActive ? [...new Set(this.payload.map((entry) => entry.payload).filter((point) => point != null))] : [],
  );

  coordinate: Coordinate | undefined = $derived.by(
    stable(samePoint, () => {
      const { coordinate } = this.#interaction;
      const index = this.keyboard.active ? this.keyboard.index : this.settings.defaultIndex;
      return (coordinate ?? this.coordinateOf(index)) as Coordinate | undefined;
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
      this.#chart.polarViewBox,
    ) as Coordinate | undefined;
  }

  #orderedTicks = $derived.by(() => sortBy(this.#chart.tooltipAxis.tooltipTicks, (tick) => tick.coordinate));

  /** The data point next to a position in the chart. `undefined` outside of the plot area. */
  locate(pointer: RelativePointer) {
    const { layout, tooltipAxis, offset } = this.#chart;
    return combineActiveProps(
      pointer,
      layout,
      this.#chart.polarViewBox,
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

  enterItem(target: ItemTarget) {
    this.#deactivateKeyboard();
    this.itemHover = interactionWith(target);
  }

  /** Finds the shape under a finger, which sends no `mouseenter`. */
  touchItem(element: Element | null) {
    const shape = element?.closest(`[${ITEM_ID}]`);
    if (!shape) return;
    const [id, name] = [shape.getAttribute(ITEM_ID)!, shape.getAttribute(ITEM_INDEX)!];
    const item = this.#chart.items.find((other) => (other.settings as GraphicalItemSettings).id === id);
    if (item && this.#names) {
      const coordinate = (item.tooltip as TooltipPayloadConfiguration).getPosition(name);
      this.enterItem({ id, index: name, dataKey: (item.settings as GraphicalItemSettings).dataKey, coordinate });
      return;
    }
    const index = Number(name);
    const shapes = item?.geometry as
      readonly { originalDataIndex?: number; tooltipPosition?: Coordinate }[] | undefined;
    const target = shapes?.find((shape, i) => (shape.originalDataIndex ?? i) === index);
    if (!item || !target) return;
    const { dataKey } = item.settings as GraphicalItemSettings;
    this.enterItem({ id, index, dataKey, coordinate: target.tooltipPosition });
  }

  leaveItem() {
    if (this.itemHover.active) this.itemHover = { ...this.itemHover, active: false };
  }

  clickItem(target: ItemTarget) {
    this.#deactivateKeyboard();
    this.itemClick = interactionWith(target);
  }

  setKeyboard(active: boolean, index: TooltipIndex | undefined) {
    this.keyboard = { ...noInteraction, active, index, coordinate: this.coordinateOf(index) };
  }

  #deactivateKeyboard() {
    if (this.keyboard.active) this.keyboard = { ...this.keyboard, active: false };
  }

  /** Whether the tooltip can stop at this index. After zooming or with a narrow domain some points are out of view. */
  isReachable(index: number): boolean {
    if (this.#names) return index >= 0 && index < this.#names.length;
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

const interactionWith = ({ id, index, dataKey, coordinate }: ItemTarget): TooltipInteractionState => ({
  active: true,
  index: String(index),
  dataKey,
  graphicalItemId: id,
  coordinate,
});
