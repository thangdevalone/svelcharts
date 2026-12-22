<!-- Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/component/DefaultTooltipContent.tsx -->
<script lang="ts" module>
  import type { Formatter, TooltipItemSorter } from '../core/component/DefaultTooltipContent.js';
  import type { TooltipPayload } from '../core/state/tooltipSlice.js';
  import type { StyleObject } from '../core/util/style.js';

  export interface DefaultTooltipContentProps {
    payload?: TooltipPayload;
    label?: string | number;
    /** Between name and value. */
    separator?: string;
    /** Returns the value to show, or `[value, name]`. `null` leaves the entry out. */
    formatter?: Formatter;
    labelFormatter?: (label: string | number, payload: TooltipPayload) => string | number;
    itemSorter?: TooltipItemSorter;
    wrapperClassName?: string;
    labelClassName?: string;
    contentStyle?: StyleObject;
    itemStyle?: StyleObject;
    labelStyle?: StyleObject;
    /** Announces changes to screen readers. */
    accessibilityLayer?: boolean;
  }
</script>

<script lang="ts">
  import { defaultFormatter, lodashLikeSortBy } from '../core/component/DefaultTooltipContent.js';
  import { isNumOrStr } from '../core/util/DataUtils.js';
  import { toStyleString } from '../core/util/style.js';
  import { findChart } from '../state/ChartState.svelte.js';

  const defaultContentStyle = {
    margin: 0,
    padding: 10,
    backgroundColor: '#fff',
    border: '1px solid #ccc',
    whiteSpace: 'nowrap',
  };

  let {
    payload = [],
    label,
    separator = ' : ',
    formatter,
    labelFormatter,
    itemSorter,
    wrapperClassName,
    labelClassName,
    contentStyle,
    itemStyle,
    labelStyle,
    accessibilityLayer = false,
  }: DefaultTooltipContentProps = $props();

  const chart = findChart();
  const look = $derived.by(() => {
    const theme = chart?.theme;
    const { contentStyle, itemStyle, labelStyle } = theme?.tooltip ?? {};
    const radius = theme?.shape?.tooltipRadius;
    const round = radius === undefined ? undefined : { borderRadius: radius };
    const typography = theme?.typography;
    if (chart?.isThemed) return { typography, contentStyle: { ...contentStyle, ...round }, itemStyle, labelStyle };
    // Without the colours of a theme, the box looks as in Recharts, except for what the theme names.
    return {
      typography,
      contentStyle: { ...defaultContentStyle, ...contentStyle, ...round },
      itemStyle: { display: 'block', paddingTop: 4, paddingBottom: 4, color: '#000', ...itemStyle },
      labelStyle: { margin: 0, ...labelStyle },
    };
  }) as Readonly<Record<'typography' | 'contentStyle' | 'itemStyle' | 'labelStyle', StyleObject | undefined>>;

  const entries = $derived(
    lodashLikeSortBy(payload, itemSorter).flatMap((entry, i) => {
      if (!entry || entry.type === 'none') return [];
      const format = entry.formatter ?? formatter ?? defaultFormatter;
      const formatted = (format as Formatter)(entry.value, entry.name, entry, i, payload);
      if (formatted == null) return [];
      const [value, name] = Array.isArray(formatted) ? formatted : [formatted, entry.name];
      return [{ value, name, unit: entry.unit ?? '', color: entry.color }];
    }),
  );
  const labelText = $derived(label == null ? '' : labelFormatter ? labelFormatter(label, payload) : label);
</script>

<div
  class={['recharts-default-tooltip', wrapperClassName]}
  style={toStyleString({ ...look.typography, ...look.contentStyle, ...contentStyle })}
  role={accessibilityLayer ? 'status' : undefined}
  aria-live={accessibilityLayer ? 'assertive' : undefined}
>
  <p
    class={['recharts-tooltip-label', labelClassName]}
    style={toStyleString({ ...look.typography, ...look.labelStyle, ...labelStyle })}
  >
    {labelText}
  </p>
  {#if payload.length > 0}
    <ul class="recharts-tooltip-item-list" style="padding:0;margin:0">
      {#each entries as { value, name, unit, color }, i (i)}
        <li
          class="recharts-tooltip-item"
          style={toStyleString({
            ...look.typography,
            ...look.itemStyle,
            ...(color ? { color } : undefined),
            ...itemStyle,
          })}
        >
          {#if isNumOrStr(name)}<span class="recharts-tooltip-item-name">{name}</span><span
              class="recharts-tooltip-item-separator"
            >
              {separator}
            </span>{/if}<span class="recharts-tooltip-item-value">{value}</span><span
            class="recharts-tooltip-item-unit"
          >
            {unit}
          </span>
        </li>
      {/each}
    </ul>
  {/if}
</div>
