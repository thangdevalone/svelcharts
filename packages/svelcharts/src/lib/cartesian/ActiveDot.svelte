<!-- Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/component/ActivePoints.tsx. Not public. -->
<svelte:options namespace="svg" />

<script lang="ts">
  import { getDotSymbol } from '../core/shape/DotSymbol.js';
  import { getOwnStyles } from '../core/theme/dataEntryStyles.js';
  import type { DataKey, DotType } from '../core/util/types.js';
  import Paint from '../fill/Paint.svelte';
  import { toFillColor } from '../fill/paints.js';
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
  const ownColor = $derived((getOwnStyles(point.payload as never)?.fill as string | undefined) ?? color ?? 'none');
  const attributes = $derived({
    cx: point.x!,
    cy: point.y!,
    r: 4,
    fill: ownColor,
    strokeWidth: 2,
    stroke: '#fff',
    ...(look?.(dot, point.payload) as Partial<LineDotProps> | undefined),
    ...(typeof dot === 'object' ? (dot as Partial<LineDotProps>) : undefined),
  });
  const size = $derived(2 * Number(attributes.r));
</script>

<g class="recharts-layer recharts-active-dot" clip-path={clipPath}>
  <Paint fill={attributes.fill} color={toFillColor(attributes.fill) ?? ownColor} bounds={{ width: size, height: size }}>
    {#snippet children(fill)}
      {#if typeof dot === 'function'}
        {@render dot({ ...attributes, fill, index: point.index, dataKey, value: point.value, payload: point.payload })}
      {:else if symbol}
        <Symbols {...attributes} {fill} class="recharts-dot" type={symbol} {size} sizeType="diameter" />
      {:else}
        <Dot {...attributes} {fill} />
      {/if}
    {/snippet}
  </Paint>
</g>
