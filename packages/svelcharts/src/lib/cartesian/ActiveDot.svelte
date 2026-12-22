<!-- Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/component/ActivePoints.tsx. Not public. -->
<svelte:options namespace="svg" />

<script lang="ts">
  import { getDotSymbol } from '../core/shape/DotSymbol.js';
  import { getOwnStyles } from '../core/theme/dataEntryStyles.js';
  import type { DataKey, DotType } from '../core/util/types.js';
  import Dot from '../shape/Dot.svelte';
  import Symbols from '../shape/Symbols.svelte';
  import type { LineDot, LineDotProps } from './Line.svelte';

  interface Props {
    point: { x: number | null; y: number | null; value?: unknown; payload?: unknown; index: number };
    dot: LineDot;
    dataKey: DataKey<any> | undefined; // eslint-disable-line @typescript-eslint/no-explicit-any
    color: string | undefined;
    clipPath?: string;
    /** What a theme changes for an active dot. */
    look?: (option: unknown, entry: unknown) => object | undefined;
  }
  let { point, dot, dataKey, color, clipPath, look }: Props = $props();

  const symbol = $derived(getDotSymbol(dot as DotType));
  const attributes = $derived({
    cx: point.x!,
    cy: point.y!,
    r: 4,
    fill: (getOwnStyles(point.payload as never)?.fill as string | undefined) ?? color ?? 'none',
    strokeWidth: 2,
    stroke: '#fff',
    ...(look?.(dot, point.payload) as Partial<LineDotProps> | undefined),
    ...(typeof dot === 'object' ? (dot as Partial<LineDotProps>) : undefined),
  });
</script>

<g class="recharts-layer recharts-active-dot" clip-path={clipPath}>
  {#if typeof dot === 'function'}
    {@render dot({ ...attributes, index: point.index, dataKey, value: point.value, payload: point.payload })}
  {:else if symbol}
    <Symbols {...attributes} class="recharts-dot" type={symbol} size={2 * Number(attributes.r)} sizeType="diameter" />
  {:else}
    <Dot {...attributes} />
  {/if}
</g>
