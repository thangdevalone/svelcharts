<!-- Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/shape/Dot.tsx. Gradient and pattern fills come later. -->
<svelte:options namespace="svg" />

<script lang="ts" module>
  import type { SvgProps } from '../types.js';

  export interface DotProps extends Omit<SvgProps<SVGCircleElement>, 'children'> {
    /** The x-coordinate of the center in pixels. */
    cx?: number;
    /** The y-coordinate of the center in pixels. */
    cy?: number;
    /** The radius in pixels. */
    r?: number | string;
  }
</script>

<script lang="ts">
  import { isNumber } from '../core/util/DataUtils.js';
  import { toSvgAttributes } from '../core/util/svgAttributes.js';
  import { toStyleString } from '../core/util/style.js';

  let { cx, cy, r, class: className, style, ...others }: DotProps = $props();
</script>

{#if isNumber(cx) && isNumber(cy) && isNumber(r)}
  <circle {...toSvgAttributes(others)} class={['recharts-dot', className]} style={toStyleString(style)} {cx} {cy} {r} />
{/if}
