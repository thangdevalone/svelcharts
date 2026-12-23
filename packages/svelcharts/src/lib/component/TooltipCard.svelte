<script lang="ts" module>
  import type { DefaultTooltipContentProps } from './DefaultTooltipContent.svelte';

  export interface TooltipCardProps extends DefaultTooltipContentProps {
    /** The mark in the colour of the series, in front of its name. */
    indicator?: 'dot' | 'line' | 'dashed' | 'none';
    /** Leaves out the heading. */
    hideLabel?: boolean;
  }
</script>

<script lang="ts">
  import { isNumOrStr } from '../core/util/DataUtils.js';
  import { toStyleString, type StyleObject } from '../core/util/style.js';
  import { findChart } from '../state/ChartState.svelte.js';
  import { getTooltipEntries } from './tooltipEntries.js';

  let {
    payload = [],
    label,
    separator = '',
    formatter,
    labelFormatter,
    itemSorter,
    wrapperClassName,
    labelClassName,
    contentStyle,
    itemStyle,
    labelStyle,
    accessibilityLayer = false,
    indicator = 'dot',
    hideLabel = false,
  }: TooltipCardProps = $props();

  const chart = findChart();
  const entries = $derived(getTooltipEntries(payload, { itemSorter, formatter }));
  const labelText = $derived(label == null ? '' : labelFormatter ? labelFormatter(label, payload) : label);

  /** Every colour can be set with a CSS variable. Without one it comes from the theme. */
  const box = $derived.by((): StyleObject => {
    const theme = chart?.isThemed ? chart.theme : undefined;
    const background = theme?.tooltip?.contentStyle?.backgroundColor ?? '#fff';
    const color = theme?.typography?.color ?? '#14161f';
    return {
      display: 'grid',
      gap: 5,
      minWidth: 128,
      padding: '8px 10px',
      border: `1px solid var(--tooltip-border, color-mix(in srgb, ${color} 14%, transparent))`,
      borderRadius: `var(--tooltip-radius, ${chart?.theme?.shape?.tooltipRadius ?? 8}px)`,
      color: `var(--tooltip-color, ${color})`,
      background: `var(--tooltip-background, ${background})`,
      boxShadow: 'var(--tooltip-shadow, 0 8px 24px -6px rgb(0 0 0 / 0.18))',
      fontSize: 12,
      lineHeight: 1.35,
      whiteSpace: 'nowrap',
    };
  });
  const row = { display: 'flex', alignItems: 'center', gap: 8 };
  const marks: Record<'dot' | 'line' | 'dashed', (color: string) => StyleObject> = {
    dot: (color) => ({ width: 10, height: 10, borderRadius: 2, background: color }),
    line: (color) => ({ width: 4, alignSelf: 'stretch', borderRadius: 2, background: color }),
    dashed: (color) => ({ width: 0, alignSelf: 'stretch', borderLeft: `2px dashed ${color}` }),
  };
</script>

<div
  class={['svelcharts-tooltip-card', wrapperClassName]}
  style={toStyleString({ ...box, ...contentStyle })}
  role={accessibilityLayer ? 'status' : undefined}
  aria-live={accessibilityLayer ? 'assertive' : undefined}
>
  {#if !hideLabel && labelText !== ''}
    <div
      class={['recharts-tooltip-label', labelClassName]}
      style={toStyleString({ fontWeight: 600, ...labelStyle } as StyleObject)}
    >
      {labelText}
    </div>
  {/if}
  {#each entries as item, i (i)}
    <div class="recharts-tooltip-item" style={toStyleString({ ...row, ...itemStyle } as StyleObject)}>
      {#if indicator !== 'none'}
        {#if item.color?.startsWith('url(')}
          <!-- CSS cannot paint with a gradient or pattern of the chart. -->
          <svg class="svelcharts-tooltip-indicator" aria-hidden="true" width="10" height="10" style="flex:none">
            <rect width="10" height="10" rx="2" fill={item.color} />
          </svg>
        {:else}
          <span
            class="svelcharts-tooltip-indicator"
            aria-hidden="true"
            style={toStyleString({ flex: 'none', ...marks[indicator](item.color ?? 'currentColor') } as StyleObject)}
          ></span>
        {/if}
      {/if}
      {#if isNumOrStr(item.name)}
        <span class="recharts-tooltip-item-name" style="flex:1;opacity:var(--tooltip-name-opacity, 0.62)">
          {item.name}{separator}
        </span>
      {/if}
      <span
        class="recharts-tooltip-item-value"
        style="margin-left:auto;padding-left:10px;font-weight:600;font-variant-numeric:tabular-nums"
      >
        {typeof item.value === 'number' ? item.value.toLocaleString('en') : item.value}{item.unit}
      </span>
    </div>
  {/each}
</div>
