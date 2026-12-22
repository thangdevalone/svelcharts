<!-- Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/shape/Sector.tsx -->
<svelte:options namespace="svg" />

<script lang="ts" module>
  import type { SvgProps } from '../types.js';

  export interface SectorProps extends Omit<SvgProps<SVGPathElement>, 'cx' | 'cy' | 'children'> {
    cx?: number;
    cy?: number;
    /** Zero draws a slice of a pie, more leaves a hole. */
    innerRadius?: number;
    outerRadius?: number;
    /** In degrees: 0 is on the right, and it goes counterclockwise. */
    startAngle?: number;
    endAngle?: number;
    /** Rounds the corners. In narrow sectors, as far as there is room. */
    cornerRadius?: number | string;
    /** Turns sectors that are too narrow for round corners into circles. */
    forceCornerRadius?: boolean;
    /** Lets the corners reach over the edges, so that the straight sides keep their length. */
    cornerIsExternal?: boolean;
  }
</script>

<script lang="ts">
  import { getSectorPathOf } from '../core/shape/Sector.js';
  import { toStyleString } from '../core/util/style.js';
  import { toSvgAttributes } from '../core/util/svgAttributes.js';

  let {
    cx = 0,
    cy = 0,
    innerRadius = 0,
    outerRadius = 0,
    startAngle = 0,
    endAngle = 0,
    cornerRadius = 0,
    forceCornerRadius = false,
    cornerIsExternal = false,
    class: className,
    style,
    ...others
  }: SectorProps = $props();

  const d = $derived(
    getSectorPathOf({
      cx,
      cy,
      innerRadius,
      outerRadius,
      startAngle,
      endAngle,
      cornerRadius,
      forceCornerRadius,
      cornerIsExternal,
    }),
  );
</script>

{#if d}
  <path {...toSvgAttributes(others)} class={['recharts-sector', className]} style={toStyleString(style)} {d} />
{/if}
