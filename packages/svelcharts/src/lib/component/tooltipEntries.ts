import { defaultFormatter, lodashLikeSortBy, type Formatter } from '../core/component/DefaultTooltipContent.js';
import type { TooltipPayload } from '../core/state/tooltipSlice.js';
import type { DefaultTooltipContentProps } from './DefaultTooltipContent.svelte';

/** Sorts whole data entries: the rows of a candle stay together, and in their order. */
function sortEntries(payload: TooltipPayload, itemSorter: DefaultTooltipContentProps['itemSorter']): TooltipPayload {
  if (!payload.some((entry) => entry?.row)) return lodashLikeSortBy(payload, itemSorter);
  const groups = new Map<TooltipPayload[number], TooltipPayload[number][]>();
  let first = payload[0]!;
  for (const entry of payload) {
    if (!entry.row) groups.set((first = entry), []);
    groups.get(first)!.push(entry);
  }
  return lodashLikeSortBy([...groups.keys()], itemSorter).flatMap((entry) => groups.get(entry)!);
}

/** The rows of a tooltip: sorted, formatted, and without those that are left out. */
export function getTooltipEntries(
  payload: TooltipPayload,
  { itemSorter, formatter }: Pick<DefaultTooltipContentProps, 'itemSorter' | 'formatter'>,
) {
  return sortEntries(payload, itemSorter).flatMap((entry, i) => {
    if (!entry || entry.type === 'none') return [];
    const format = entry.formatter ?? formatter ?? defaultFormatter;
    const formatted = (format as Formatter)(entry.value, entry.name, entry, i, payload);
    if (formatted == null) return [];
    const [value, name] = Array.isArray(formatted) ? formatted : [formatted, entry.name];
    return [{ value, name, unit: entry.unit ?? '', color: entry.color, entry }];
  });
}
