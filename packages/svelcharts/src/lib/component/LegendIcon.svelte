<!-- Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/component/DefaultLegendContent.tsx. Not public. -->
<svelte:options namespace="svg" />

<script lang="ts">
  import type { Component } from 'svelte';
  import { getIconDotColors, getStrokeDasharray, type LegendPayload } from '../core/component/DefaultLegendContent.js';
  import { getSymbolHalfWidth } from '../core/shape/Symbols.js';
  import type { LegendType, SymbolType } from '../core/util/types.js';
  import type { FillDefinitionProps } from '../fill/fills.js';
  import Symbols from '../shape/Symbols.svelte';

  let { entry, type, inactiveColor }: { entry: LegendPayload; type?: LegendType; inactiveColor: string } = $props();

  const color = $derived(entry.inactive ? inactiveColor : entry.color);
  const uid = $props.id();
  /** The same gradient or pattern as in the chart, in the size of the icon. */
  const Definition = $derived(
    entry.inactive ? undefined : (entry.fill?.definition as Component<FillDefinitionProps> | undefined),
  );
  const paint = $derived(Definition ? `url(#${uid}-fill)` : color);
  const dot = $derived(entry.dot && { ...entry.dot, ...getIconDotColors(entry.dot, entry, inactiveColor) });
  const gap = $derived(entry.dot ? getSymbolHalfWidth(entry.dot.symbol, 20, 'diameter') : 0);
  const hasDotStroke = $derived(dot?.stroke != null && dot.stroke !== 'none');
</script>

{#if Definition}<defs><Definition id="{uid}-fill" {color} bounds={{ width: 32, height: 32 }} /></defs>{/if}

{#if type === 'plainline'}
  <line
    class="recharts-legend-icon"
    stroke-width="4"
    fill="none"
    stroke={color}
    stroke-dasharray={getStrokeDasharray(entry.payload)}
    x1="0"
    y1="16"
    x2="32"
    y2="16"
  />
{:else if type === 'line' && dot}
  <g class="recharts-legend-icon">
    <path stroke-width="4" fill="none" stroke={color} d="M0,16H{16 - gap}M{16 + gap},16H32" />
    <Symbols
      type={dot.symbol}
      cx={16}
      cy={16}
      size={20}
      sizeType="diameter"
      fill={dot.fill ?? 'none'}
      stroke={dot.stroke ?? color}
      strokeWidth={3}
      strokeLinejoin="round"
    />
  </g>
{:else if type === 'line'}
  <path
    class="recharts-legend-icon"
    stroke-width="4"
    fill="none"
    stroke={color}
    d="M0,16h{32 / 3}A{32 / 6},{32 / 6},0,1,1,{64 / 3},16H32M{64 / 3},16A{32 / 6},{32 / 6},0,1,1,{32 / 3},16"
  />
{:else if type === 'rect'}
  <path class="recharts-legend-icon" stroke="none" fill={paint} d="M0,4h32v24h-32z" />
{:else if type && type !== 'none' && dot?.symbol === type}
  <Symbols
    type={dot.symbol}
    cx={16}
    cy={16}
    size={hasDotStroke ? 29 : 32}
    sizeType="diameter"
    fill={dot.fill ?? color}
    {...hasDotStroke ? { stroke: dot.stroke, strokeWidth: 3, strokeLinejoin: 'round' } : undefined}
  />
{:else if type && type !== 'none'}
  <Symbols type={type as SymbolType} cx={16} cy={16} size={32} sizeType="diameter" fill={paint} />
{/if}
