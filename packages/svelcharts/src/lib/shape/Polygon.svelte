<!-- Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/shape/Polygon.tsx -->
<svelte:options namespace="svg" />

<script lang="ts" module>
  import type { Coordinate } from '../core/util/types.js';
  import type { SvgProps } from '../types.js';

  export interface PolygonProps extends Omit<SvgProps<SVGPathElement>, 'points' | 'children'> {
    points?: ReadonlyArray<Coordinate>;
    /** Draws a band between the points and these. */
    baseLinePoints?: ReadonlyArray<Coordinate>;
    /** Draws through missing points instead of leaving a gap. */
    connectNulls?: boolean;
  }
</script>

<script lang="ts">
  import { getRanglePath, getSinglePolygonPath } from '../core/shape/Polygon.js';
  import { toStyleString } from '../core/util/style.js';
  import { toSvgAttributes } from '../core/util/svgAttributes.js';

  let { points, baseLinePoints, connectNulls, class: className, style, ...others }: PolygonProps = $props();

  const attributes = $derived(toSvgAttributes(others));
  const css = $derived(toStyleString(style));
  const hasStroke = $derived(others.stroke && others.stroke !== 'none');
  const outline = $derived(points?.length ? getSinglePolygonPath(points, connectNulls) : undefined);
  const range = $derived(
    points?.length && baseLinePoints?.length ? getRanglePath(points, baseLinePoints, connectNulls) : undefined,
  );
  /** A shape with a gap in it has no inside. */
  const fillOf = (path: string) => (path.endsWith('Z') ? (others.fill as string | undefined) : 'none');
</script>

{#if range && baseLinePoints}
  <g class={['recharts-polygon', className]}>
    <path {...attributes} style={css} fill={fillOf(range)} stroke="none" d={range} />
    {#if hasStroke}
      <path {...attributes} style={css} fill="none" d={outline} />
      <path {...attributes} style={css} fill="none" d={getSinglePolygonPath(baseLinePoints, connectNulls)} />
    {/if}
  </g>
{:else if outline}
  <path {...attributes} class={['recharts-polygon', className]} style={css} fill={fillOf(outline)} d={outline} />
{/if}
