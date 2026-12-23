<!-- Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/cartesian/CartesianGrid.tsx -->
<svelte:options namespace="svg" />

<script lang="ts" module>
  import type { Snippet } from 'svelte';
  import type { AxisId } from '../core/state/cartesianAxisSlice.js';
  import type { AxisPropsNeededForTicksGenerator } from '../core/util/ChartUtils.js';
  import type { ChartOffsetInternal } from '../core/util/types.js';
  import type { Fill } from '../fill/fills.js';
  import type { SvgProps } from '../types.js';

  export interface GridLineProps {
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    index: number;
  }
  /** False hides the lines, an object sets their attributes, a snippet draws them. */
  export type GridLineType = boolean | SvgProps<SVGLineElement> | Snippet<[GridLineProps]>;

  /** Returns the pixel positions of the lines. `syncWithTicks` asks for none at the edges of the plot area. */
  export type HorizontalCoordinatesGenerator = (
    props: { yAxis: AxisPropsNeededForTicksGenerator; width: number; height: number; offset: ChartOffsetInternal },
    syncWithTicks: boolean,
  ) => number[];
  export type VerticalCoordinatesGenerator = (
    props: { xAxis: AxisPropsNeededForTicksGenerator; width: number; height: number; offset: ChartOffsetInternal },
    syncWithTicks: boolean,
  ) => number[];

  export interface CartesianGridProps extends Omit<SvgProps<SVGLineElement>, 'fill' | 'strokeDasharray' | 'children'> {
    /** Defaults to the plot area. */
    x?: number;
    y?: number;
    width?: number;
    height?: number;
    horizontal?: GridLineType;
    vertical?: GridLineType;
    /** Pixel positions of the lines, instead of those of the ticks. */
    horizontalPoints?: number[];
    verticalPoints?: number[];
    /** Calculates the positions from the axis and the size of the chart. */
    horizontalCoordinatesGenerator?: HorizontalCoordinatesGenerator;
    verticalCoordinatesGenerator?: VerticalCoordinatesGenerator;
    /** Values on the axes to draw lines at, instead of the ticks. */
    horizontalValues?: number[] | string[];
    verticalValues?: number[] | string[];
    /** What is behind the lines. */
    fill?: Fill;
    /** Fills of the stripes between the lines, repeated as needed. */
    horizontalFill?: Fill[];
    verticalFill?: Fill[];
    /** Draws lines at the ticks only, and none at the edges of the plot area. */
    syncWithTicks?: boolean;
    strokeDasharray?: string | number | ReadonlyArray<number>;
    xAxisId?: AxisId;
    yAxisId?: AxisId;
    zIndex?: number;
  }
</script>

<script lang="ts">
  import { isNumber } from '../core/util/DataUtils.js';
  import { isPositiveNumber } from '../core/util/isWellBehavedNumber.js';
  import { toSvgAttributes } from '../core/util/svgAttributes.js';
  import { DefaultZIndexes } from '../core/zIndex/DefaultZIndexes.js';
  import Paint from '../fill/Paint.svelte';
  import { toFillColor } from '../fill/paints.js';
  import { getLook } from '../theme/looks.js';
  import { getChart } from '../state/ChartState.svelte.js';
  import { useView } from '../state/register.svelte.js';

  let {
    x: xProp,
    y: yProp,
    width: widthProp,
    height: heightProp,
    horizontal = true,
    vertical = true,
    horizontalPoints,
    verticalPoints,
    horizontalCoordinatesGenerator,
    verticalCoordinatesGenerator,
    horizontalValues,
    verticalValues,
    horizontalFill = [],
    verticalFill = [],
    syncWithTicks = false,
    fill: ownFill,
    fillOpacity: ownFillOpacity,
    stroke: ownStroke,
    strokeDasharray: ownStrokeDasharray,
    ry,
    xAxisId = 0,
    yAxisId = 0,
    zIndex = DefaultZIndexes.grid,
    class: className,
    ...others
  }: CartesianGridProps = $props();

  const chart = getChart('CartesianGrid');
  useView('grid', () => zIndex, grid);

  const look = $derived(
    getLook(
      chart.theme,
      'grid',
      {
        ...others,
        fill: ownFill,
        fillOpacity: ownFillOpacity,
        stroke: ownStroke,
        strokeDasharray: ownStrokeDasharray,
      },
      { fill: 'none', stroke: '#ccc' },
    ),
  );
  const { fill, fillOpacity } = $derived(look);
  const wholeFill = $derived(ownFill ?? chart.theme?.grid?.fill);
  const x = $derived(isNumber(xProp) ? xProp : chart.offset.left);
  const y = $derived(isNumber(yProp) ? yProp : chart.offset.top);
  const width = $derived(isNumber(widthProp) ? widthProp : chart.offset.width);
  const height = $derived(isNumber(heightProp) ? heightProp : chart.offset.height);

  const room = () => ({ width: chart.width, height: chart.height, offset: chart.offset });
  const rows = $derived.by(() => {
    if (horizontalPoints?.length) return horizontalPoints;
    const sync = horizontalValues?.length ? true : syncWithTicks;
    const axis = chart.axis('yAxis', yAxisId);
    return horizontalCoordinatesGenerator
      ? horizontalCoordinatesGenerator({ ...room(), yAxis: axis.gridAxis(horizontalValues) }, sync)
      : axis.gridLines(horizontalValues, sync);
  });
  const columns = $derived.by(() => {
    if (verticalPoints?.length) return verticalPoints;
    const sync = verticalValues?.length ? true : syncWithTicks;
    const axis = chart.axis('xAxis', xAxisId);
    return verticalCoordinatesGenerator
      ? verticalCoordinatesGenerator({ ...room(), xAxis: axis.gridAxis(verticalValues) }, sync)
      : axis.gridLines(verticalValues, sync);
  });

  const lineAttributes = $derived(
    toSvgAttributes({
      ...others,
      width,
      height,
      ...look,
      fill: 'none',
    }),
  );

  /** Splits a side of the plot area at the lines. The first stripe starts at 0, as in Recharts. */
  function toStripes(points: readonly number[], start: number, size: number, colors: readonly Fill[]) {
    if (colors.length === 0) return [];
    const edges = points.map((point) => Math.round(point)).sort((a, b) => a - b);
    if (start !== edges[0]) edges.unshift(0);
    return edges
      .map((from, i) => ({ from, size: (edges[i + 1] ?? start + size) - from, color: colors[i % colors.length] }))
      .filter((stripe) => stripe.size > 0);
  }
  const attributesOf = (option: GridLineType) => (typeof option === 'object' ? toSvgAttributes(option) : undefined);
</script>

{#snippet lineSet(option: GridLineType, lines: GridLineProps[])}
  {#each lines as line, i (i)}
    {#if typeof option === 'function'}
      {@render option(line)}
    {:else}
      <line
        {...lineAttributes}
        {...attributesOf(option)}
        class={className}
        x1={line.x1}
        y1={line.y1}
        x2={line.x2}
        y2={line.y2}
      />
    {/if}
  {/each}
{/snippet}

{#snippet background(own: Fill | undefined, color: string | undefined, box: Record<string, unknown>)}
  <Paint fill={own} {color}>
    {#snippet children(paint)}
      <rect
        {...box}
        stroke="none"
        fill={paint}
        fill-opacity={fillOpacity as number}
        class="recharts-cartesian-grid-bg"
      />
    {/snippet}
  </Paint>
{/snippet}

{#snippet grid()}
  {#if isPositiveNumber(width) && isPositiveNumber(height)}
    <g class="recharts-cartesian-grid">
      {#if typeof wholeFill === 'object' || (fill && fill !== 'none')}
        {@render background(wholeFill, fill, { x, y, ry, width, height })}
      {/if}
      {#if horizontal && horizontalFill.length > 0}
        <g class="recharts-cartesian-gridstripes-horizontal">
          {#each toStripes(rows, y, height, horizontalFill) as { from, size, color }, i (i)}
            {@render background(color, toFillColor(color), { x, y: from, width, height: size })}
          {/each}
        </g>
      {/if}
      {#if vertical && verticalFill.length > 0}
        <g class="recharts-cartesian-gridstripes-vertical">
          {#each toStripes(columns, x, width, verticalFill) as { from, size, color }, i (i)}
            {@render background(color, toFillColor(color), { x: from, y, width: size, height })}
          {/each}
        </g>
      {/if}
      {#if horizontal && rows.length > 0}
        <g class="recharts-cartesian-grid-horizontal">
          {@render lineSet(
            horizontal,
            rows.map((at, index) => ({ x1: x, y1: at, x2: x + width, y2: at, index })),
          )}
        </g>
      {/if}
      {#if vertical && columns.length > 0}
        <g class="recharts-cartesian-grid-vertical">
          {@render lineSet(
            vertical,
            columns.map((at, index) => ({ x1: at, y1: y, x2: at, y2: y + height, index })),
          )}
        </g>
      {/if}
    </g>
  {/if}
{/snippet}
