// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/synchronisation/useChartSynchronisation.tsx
import { noInteraction } from '../core/state/tooltipSlice.js';
import type { SyncMethod } from '../core/synchronisation/types.js';
import type { CartesianViewBoxRequired, Coordinate, DataKey, TickItem } from '../core/util/types.js';
import type { ChartState, DataRange } from './ChartState.svelte.js';

export type SyncId = string | number;

/** What a chart tells the others about its active point. */
export interface TooltipMessage {
  active: boolean;
  index: string | null;
  label: string | number | undefined;
  coordinate: Coordinate | undefined;
  dataKey: DataKey<any> | undefined; // eslint-disable-line @typescript-eslint/no-explicit-any
  graphicalItemId: string | undefined;
  source: CartesianViewBoxRequired;
}

/** Charts with the same id. Only filled in the browser, so requests on the server cannot mix. */
const groups = new Map<SyncId, Set<ChartState>>();

export function joinGroup(id: SyncId, chart: ChartState): () => void {
  let group = groups.get(id);
  if (!group) groups.set(id, (group = new Set()));
  group.add(chart);
  return () => {
    group.delete(chart);
    if (group.size === 0) groups.delete(id);
  };
}

const others = (id: SyncId, chart: ChartState) => [...(groups.get(id) ?? [])].filter((other) => other !== chart);

export function sendTooltip(id: SyncId, chart: ChartState, message: TooltipMessage): void {
  for (const other of others(id, chart)) receiveTooltip(other, message);
}

export function sendRange(id: SyncId, chart: ChartState, range: DataRange): void {
  for (const other of others(id, chart)) other.selectRange(range);
}

function receiveTooltip(chart: ChartState, message: TooltipMessage): void {
  const { layout, plotArea, tooltip } = chart;
  const { index, coordinate, source } = message;
  const ticks = chart.tooltipAxis.tooltipTicks ?? [];
  const method = chart.syncMethod;
  const tick = message.active ? findTick(ticks, method, message) : undefined;
  if (!message.active || !coordinate || (!tick && method !== 'index')) {
    tooltip.sync = noInteraction;
    return;
  }

  // The same place in relation to the plot area, and exactly on the data point along the axis.
  const scaled = {
    x: plotArea.x + (source.width ? (coordinate.x - source.x) / source.width : 0) * plotArea.width,
    y: plotArea.y + (source.height ? (coordinate.y - source.y) / source.height : 0) * plotArea.height,
  };
  if (tick) scaled[layout === 'horizontal' ? 'x' : 'y'] = tick.coordinate;
  tooltip.sync = {
    active: true,
    index: tick ? String(tick.index) : index,
    dataKey: message.dataKey,
    graphicalItemId: message.graphicalItemId,
    coordinate: scaled,
  };
}

function findTick(ticks: readonly TickItem[], method: SyncMethod, message: TooltipMessage): TickItem | undefined {
  if (typeof method === 'function') {
    const index = message.index == null ? undefined : Number(message.index);
    const found = method(ticks, {
      activeTooltipIndex: index,
      isTooltipActive: message.active,
      activeIndex: index,
      activeLabel: message.label,
      activeDataKey: message.dataKey,
      activeCoordinate: message.coordinate,
    });
    return ticks[found];
  }
  if (method === 'value') return ticks.find((tick) => String(tick.value) === String(message.label));
  return ticks.find((tick) => String(tick.index) === String(message.index));
}
