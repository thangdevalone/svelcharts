<!-- Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/shape/Symbols.tsx -->
<svelte:options namespace="svg" />

<script lang="ts" module>
  import type { SizeType } from '../core/shape/Symbols.js';
  import type { SymbolType } from '../core/util/types.js';
  import type { SvgProps } from '../types.js';

  export type { SizeType, SymbolType };
  export interface SymbolsProps extends Omit<SvgProps<SVGPathElement>, 'children'> {
    type?: SymbolType;
    cx?: number;
    cy?: number;
    size?: number;
    /** Whether `size` is the area of the symbol or its diameter. */
    sizeType?: SizeType;
  }
</script>

<script lang="ts">
  import { symbol } from 'd3-shape';
  import { calculateAreaSize, getSymbolFactory } from '../core/shape/Symbols.js';
  import { isNumber } from '../core/util/DataUtils.js';
  import { toStyleString } from '../core/util/style.js';
  import { toSvgAttributes } from '../core/util/svgAttributes.js';

  let {
    type = 'circle',
    cx,
    cy,
    size = 64,
    sizeType = 'area',
    class: className,
    style,
    ...others
  }: SymbolsProps = $props();

  const d = $derived(
    symbol()
      .type(getSymbolFactory(type))
      .size(calculateAreaSize(size, sizeType, type))() ?? undefined,
  );
</script>

{#if isNumber(cx) && isNumber(cy) && isNumber(size)}
  <path
    {...toSvgAttributes(others)}
    class={['recharts-symbols', className]}
    style={toStyleString(style)}
    transform="translate({cx}, {cy})"
    {d}
  />
{/if}
