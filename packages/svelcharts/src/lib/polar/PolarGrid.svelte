<!-- Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/polar/PolarGrid.tsx -->
<svelte:options namespace="svg" />

<script lang="ts" module>
  import type { Fill } from '../fill/fills.js';
  import type { AxisId } from '../core/state/cartesianAxisSlice.js';
  import type { Percent } from '../core/util/types.js';
  import type { SvgProps } from '../types.js';

  export interface PolarGridProps extends Omit<SvgProps<SVGElement>, 'fill' | 'children'> {
    /** The rings: straight between the angles, or round. */
    gridType?: 'polygon' | 'circle';
    /** Lines from the center outwards. */
    radialLines?: boolean;
    /** Where those lines are, in degrees. By default at the ticks of the angle axis. */
    polarAngles?: ReadonlyArray<number>;
    /** Radii of the rings, in pixels or as a percentage. By default at the ticks of the radius axis. */
    polarRadius?: ReadonlyArray<number | Percent>;
    /** Fills the largest ring. */
    fill?: Fill;
    stroke?: string;
    angleAxisId?: AxisId;
    radiusAxisId?: AxisId;
    zIndex?: number;
  }
</script>

<script lang="ts">
  import { getGridPolygonPath } from '../core/polar/polarAxes.js';
  import { getPercentValue } from '../core/util/DataUtils.js';
  import { polarToCartesian } from '../core/util/PolarUtils.js';
  import { toStyleString } from '../core/util/style.js';
  import { toSvgAttributes } from '../core/util/svgAttributes.js';
  import { DefaultZIndexes } from '../core/zIndex/DefaultZIndexes.js';
  import Paint from '../fill/Paint.svelte';
  import { getLook } from '../theme/looks.js';
  import { MARKER } from '../state/documentOrder.js';
  import { getPolarChart } from '../state/PolarChartState.svelte.js';
  import { useView } from '../state/register.svelte.js';

  let {
    gridType = 'polygon',
    radialLines = true,
    polarAngles,
    polarRadius,
    fill: ownFill,
    stroke: ownStroke,
    strokeWidth: ownStrokeWidth,
    angleAxisId = 0,
    radiusAxisId = 0,
    zIndex = DefaultZIndexes.grid,
    class: className,
    style,
    ...others
  }: PolarGridProps = $props();

  const uid = $props.id();
  const chart = getPolarChart('PolarGrid');
  useView(uid, () => zIndex, grid);

  const look = $derived(
    getLook(
      chart.theme,
      'grid',
      { ...others, fill: ownFill, stroke: ownStroke, strokeWidth: ownStrokeWidth },
      { fill: 'none', stroke: '#ccc', strokeWidth: 1 },
    ),
  );
  const circle = $derived(chart.polarViewBox);
  const angles = $derived(
    polarAngles ?? chart.polarAxis('angleAxis', angleAxisId).shownTicks.map((tick) => tick.coordinate),
  );
  const radii = $derived(
    polarRadius?.map((radius) => getPercentValue(radius, circle.outerRadius)) ??
      chart.polarAxis('radiusAxis', radiusAxisId).shownTicks.map((tick) => tick.coordinate),
  );
  const attributes = $derived(toSvgAttributes({ ...others, ...look }));
  const css = $derived(toStyleString(style));
</script>

<g {...{ [MARKER]: uid }}></g>

{#snippet ring(radius: number, fill: string)}
  {#if gridType === 'circle'}
    <circle
      {...attributes}
      class={['recharts-polar-grid-concentric-circle', className]}
      style={css}
      {fill}
      cx={circle.cx}
      cy={circle.cy}
      r={radius}
    />
  {:else}
    <path
      {...attributes}
      class={['recharts-polar-grid-concentric-polygon', className]}
      style={css}
      {fill}
      d={getGridPolygonPath(radius, circle.cx, circle.cy, angles)}
    />
  {/if}
{/snippet}

{#snippet lines(fill = 'none')}
  {#if radii.length > 0 && (gridType === 'circle' || angles.length > 0)}
    <g class="recharts-polar-grid-concentric">
      {#if fill !== 'none'}
        {@render ring(
          radii.reduce((a, b) => Math.max(a, b)),
          fill,
        )}
      {/if}
      {#each radii as radius, i (i)}{@render ring(radius, 'none')}{/each}
    </g>
  {/if}
  {#if radialLines && angles.length > 0}
    <g class="recharts-polar-grid-angle">
      {#each angles as angle, i (i)}
        {const start = $derived(polarToCartesian(circle.cx, circle.cy, circle.innerRadius, angle))}
        {const end = $derived(polarToCartesian(circle.cx, circle.cy, circle.outerRadius, angle))}
        <line {...attributes} style={css} {fill} x1={start.x} y1={start.y} x2={end.x} y2={end.y} />
      {/each}
    </g>
  {/if}
{/snippet}

{#snippet grid()}
  {#if circle.outerRadius > 0}
    <g class="recharts-polar-grid">
      <Paint fill={ownFill ?? chart.theme?.grid?.fill} color={look.fill} children={lines} />
    </g>
  {/if}
{/snippet}
