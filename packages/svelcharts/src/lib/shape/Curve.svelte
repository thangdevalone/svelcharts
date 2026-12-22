<!-- Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/shape/Curve.tsx -->
<svelte:options namespace="svg" />

<script lang="ts" module>
  import type { BaseLineType, CurveType } from '../core/shape/Curve.js';
  import type { LayoutType, NullableCoordinate } from '../core/util/types.js';
  import type { SvgProps } from '../types.js';

  export type { CurveType };
  export interface CurveProps extends Omit<SvgProps<SVGPathElement>, 'children'> {
    /** Interpolation between the points: a name, or a curve factory of d3-shape. */
    type?: CurveType;
    points?: ReadonlyArray<NullableCoordinate>;
    /** Draws an area between the points and this line. */
    baseLine?: BaseLineType;
    layout?: LayoutType;
    /** Draws through missing points instead of leaving a gap. */
    connectNulls?: boolean;
    /** Path data to use when there are no points. */
    path?: string;
    ref?: SVGPathElement | null;
  }
</script>

<script lang="ts">
  import { getPath } from '../core/shape/Curve.js';
  import { toStyleString } from '../core/util/style.js';
  import { toSvgAttributes } from '../core/util/svgAttributes.js';
  import { findChart } from '../state/ChartState.svelte.js';

  let {
    type,
    points,
    baseLine,
    layout,
    connectNulls,
    path,
    ref = $bindable(null),
    class: className,
    style,
    ...others
  }: CurveProps = $props();

  const chart = findChart();
  const d = $derived(
    points?.length ? getPath({ type, points, baseLine, layout: layout ?? chart?.layout, connectNulls }) : path,
  );
</script>

{#if points?.length || path}
  <path
    bind:this={ref}
    {...toSvgAttributes(others)}
    class={['recharts-curve', className]}
    style={toStyleString(style)}
    d={d ?? undefined}
  />
{/if}
