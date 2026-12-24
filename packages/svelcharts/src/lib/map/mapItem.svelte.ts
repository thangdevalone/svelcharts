import type { Snippet } from 'svelte';
import type { GraphicalItemSettings } from '../core/state/graphicalItemsSlice.js';
import type { TooltipPayloadConfiguration, TooltipRow } from '../core/state/tooltipSlice.js';
import { DefaultZIndexes } from '../core/zIndex/DefaultZIndexes.js';
import { getChart } from '../state/ChartState.svelte.js';
import { bindItemEvents, type ItemTooltip } from '../state/itemEvents.js';
import { useItem, useView } from '../state/register.svelte.js';

/** Something on a map that has a tooltip. */
export interface MapEntry {
  key: string;
  x: number;
  y: number;
  payload: unknown;
  rows: TooltipRow[];
}
export type MapHandlers<Item> = Partial<
  Record<'onclick' | 'onmouseenter' | 'onmouseleave', ((item: Item, event: MouseEvent) => void) | undefined>
>;

/** Registers a part of a map, for its layer and its tooltip. */
export function useMapItem<Item>(options: {
  kind: string;
  zIndex?: keyof typeof DefaultZIndexes;
  entries: () => MapEntry[];
  handlers: () => MapHandlers<Item>;
  view: Snippet;
}) {
  const chart = getChart('MapChart');
  const entries = $derived(new Map(options.entries().map((entry) => [entry.key, entry])));
  const item = useItem<GraphicalItemSettings>(options.kind, {
    settings: (id) => ({ id, data: undefined, dataKey: 'value', hide: false }),
    tooltip: (id): TooltipPayloadConfiguration => ({
      dataDefinedOnItem: Object.fromEntries(entries),
      getPosition: (index) => entries.get(index),
      indexes: [...entries.keys()],
      // What has turned to the back of a globe has no tooltip any more.
      getRows: (entry) => (entry as MapEntry | undefined)?.rows,
      settings: {
        dataKey: 'value',
        nameKey: undefined,
        name: undefined,
        hide: false,
        type: undefined,
        unit: '',
        graphicalItemId: id,
      },
    }),
  });
  useView(item.id, () => DefaultZIndexes[options.zIndex ?? 'area'], options.view);

  // What is taken out of the page below the mouse, because the reader has zoomed, never tells that the mouse has left.
  $effect(() => {
    const { itemHover } = chart.tooltip;
    if (itemHover.active && itemHover.graphicalItemId === item.id && !entries.has(String(itemHover.index)))
      chart.tooltip.leaveItem();
  });

  const target = (key: string) => {
    const entry = entries.get(key);
    return { id: item.id, index: key, dataKey: 'value', coordinate: entry && { x: entry.x, y: entry.y } };
  };
  return {
    id: item.id,
    chart,
    isActive: (key: string) =>
      chart.tooltip.isActive && chart.tooltip.index === key && chart.tooltip.graphicalItemId === item.id,
    listen(key: string, shape: Item) {
      const handlers: Record<string, unknown> = {};
      for (const [name, handler] of Object.entries(options.handlers()))
        if (handler) handlers[name] = (_: unknown, __: number, event: MouseEvent) => handler(shape, event);
      const itemTooltip: ItemTooltip = {
        id: () => item.id,
        enter: () => chart.tooltip.enterItem(target(key)),
        leave: () => chart.tooltip.leaveItem(),
        click: () => chart.tooltip.clickItem(target(key)),
      };
      return bindItemEvents(
        Object.keys(handlers).length > 0 ? (handlers as never) : undefined,
        entries.has(key) ? itemTooltip : undefined,
        shape,
        0,
        key,
      );
    },
  };
}
