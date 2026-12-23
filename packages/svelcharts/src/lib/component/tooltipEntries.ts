import { defaultFormatter, lodashLikeSortBy, type Formatter } from '../core/component/DefaultTooltipContent.js';
import type { TooltipPayload } from '../core/state/tooltipSlice.js';
import type { DefaultTooltipContentProps } from './DefaultTooltipContent.svelte';

/** The rows of a tooltip: sorted, formatted, and without those that are left out. */
export function getTooltipEntries(
  payload: TooltipPayload,
  { itemSorter, formatter }: Pick<DefaultTooltipContentProps, 'itemSorter' | 'formatter'>,
) {
  return lodashLikeSortBy(payload, itemSorter).flatMap((entry, i) => {
    if (!entry || entry.type === 'none') return [];
    const format = entry.formatter ?? formatter ?? defaultFormatter;
    const formatted = (format as Formatter)(entry.value, entry.name, entry, i, payload);
    if (formatted == null) return [];
    const [value, name] = Array.isArray(formatted) ? formatted : [formatted, entry.name];
    return [{ value, name, unit: entry.unit ?? '', color: entry.color, entry }];
  });
}
