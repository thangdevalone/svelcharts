<!-- Not in Recharts. -->
<svelte:options namespace="svg" />

<script lang="ts" module>
  import type { Snippet } from 'svelte';
  import type { DataKey } from '../core/util/types.js';
  import type { BarProps, BarShapeProps } from './Bar.svelte';
  import type { BoxStats } from './boxStats.js';

  export type { BoxStats };
  /** What a `shape` snippet receives. */
  export interface BoxShapeProps extends BarShapeProps {
    stats: BoxStats;
    /** Converts a value to pixels, along the value axis. */
    place: (value: number) => number;
  }
  export interface BoxPlotProps extends Omit<
    BarProps,
    | 'dataKey'
    | 'shape'
    | 'fill'
    | 'stackId'
    | 'minPointSize'
    | 'radius'
    | 'activeBar'
    | 'background'
    | 'label'
    | 'animationInterpolateFn'
  > {
    /** A list of numbers in a data entry, or an object with `min`, `q1`, `median`, `q3`, `max` and `outliers`. */
    dataKey: DataKey<any>; // eslint-disable-line @typescript-eslint/no-explicit-any
    /** How far the whiskers reach at most, in lengths of the box. `Infinity` draws them to the last value. */
    whiskers?: number;
    fill?: string;
    fillOpacity?: number;
    /** Colour of the lines. Defaults to the one of the box. */
    stroke?: string;
    strokeWidth?: number;
    radius?: number;
    /** Length of the lines at the ends, as a share of the width of the box. */
    capWidth?: number;
    /** Radius of the points beyond the whiskers. 0 hides them. */
    outlierRadius?: number;
    /** Names of the numbers in the tooltip. */
    names?: { max?: string; q3?: string; median?: string; q1?: string; min?: string; outliers?: string };
    /** Draws a box. */
    shape?: Snippet<[BoxShapeProps]>;
  }
</script>

<script lang="ts">
  import { getRectanglePath } from '../core/shape/Rectangle.js';
  import { getValueByDataKey } from '../core/util/ChartUtils.js';
  import { useChartLayout, useXAxisScale, useYAxisScale } from '../hooks.svelte.js';
  import Bar from './Bar.svelte';
  import { readBoxStats } from './boxStats.js';
  import { openFromMiddle, placeInSpan, setSpan } from './spanContext.js';

  let {
    dataKey: valuesKey,
    whiskers = 1.5,
    fill,
    fillOpacity = 0.25,
    stroke,
    strokeWidth = 1.5,
    radius = 3,
    capWidth = 0.5,
    outlierRadius = 2.5,
    names,
    shape,
    name,
    xAxisId = 0,
    yAxisId = 0,
    children,
    ...others
  }: BoxPlotProps = $props();

  const layout = useChartLayout();
  const isVertical = $derived(layout.current === 'vertical');
  const xScale = useXAxisScale(() => xAxisId);
  const yScale = useYAxisScale(() => yAxisId);
  const scale = $derived(isVertical ? xScale.current : yScale.current);

  const readStats = $derived((entry: unknown) => readBoxStats(getValueByDataKey(entry, valuesKey), whiskers));
  /** From the lowest to the highest value that is drawn, so that the axis has room for all of them. */
  function getRange({ min, max, outliers = [] }: BoxStats): [number, number] {
    let [low, high] = [min, max];
    if (outlierRadius > 0) {
      for (const value of outliers) {
        if (value < low) low = value;
        if (value > high) high = value;
      }
    }
    return [low, high];
  }
  const dataKey = $derived((entry: unknown) => {
    const stats = readStats(entry);
    return stats && getRange(stats);
  });

  setSpan({
    rows: (entry) => {
      const stats = readStats(entry);
      if (!stats) return undefined;
      const { min, q1, median, q3, max, outliers } = stats;
      return [
        { name: names?.max ?? 'Max', value: max },
        { name: names?.q3 ?? 'Upper quartile', value: q3 },
        { name: names?.median ?? 'Median', value: median },
        { name: names?.q1 ?? 'Lower quartile', value: q1 },
        { name: names?.min ?? 'Min', value: min },
        ...(outliers?.length ? [{ name: names?.outliers ?? 'Outliers', value: outliers.length }] : []),
      ];
    },
  });

  /** Whiskers with their ends, and the line of the median. */
  function getLines({ x, y, width, height }: BarShapeProps, stats: BoxStats, place: (value: number) => number): string {
    const [min, q1, median, q3, max] = [stats.min, stats.q1, stats.median, stats.q3, stats.max].map(place) as [
      number,
      number,
      number,
      number,
      number,
    ];
    const [start, breadth] = isVertical ? [y, height] : [x, width];
    const middle = start + breadth / 2;
    const cap = (breadth * capWidth) / 2;
    const along = (from: number, to: number) => (isVertical ? `M${from},${middle}H${to}` : `M${middle},${from}V${to}`);
    const across = (at: number, from: number, to: number) =>
      isVertical ? `M${at},${from}V${to}` : `M${from},${at}H${to}`;
    return (
      along(min, q1) +
      along(q3, max) +
      across(min, middle - cap, middle + cap) +
      across(max, middle - cap, middle + cap) +
      across(median, start, start + breadth)
    );
  }
  function getBox({ x, y, width, height }: BarShapeProps, { q1, q3 }: BoxStats, place: (value: number) => number) {
    const from = Math.min(place(q1), place(q3));
    const size = Math.abs(place(q3) - place(q1));
    const corner = Math.min(radius, size / 2);
    return isVertical
      ? getRectanglePath(from, y, size, height, corner)
      : getRectanglePath(x, from, width, size, corner);
  }
  /** Lines without a length and with round ends: all points are one path. */
  function getPoints({ x, y, width, height }: BarShapeProps, stats: BoxStats, place: (value: number) => number) {
    return (stats.outliers ?? [])
      .map((value) => (isVertical ? `M${place(value)},${y + height / 2}h0` : `M${x + width / 2},${place(value)}h0`))
      .join('');
  }
</script>

<Bar
  {...others}
  {dataKey}
  name={name ?? (typeof valuesKey === 'function' ? undefined : valuesKey)}
  {xAxisId}
  {yAxisId}
  {fill}
  {stroke}
  animationInterpolateFn={openFromMiddle}
  shape={box}
  {children}
/>

{#snippet box(props: BarShapeProps)}
  {const stats = $derived(readStats(props.payload))}
  {#if stats}
    {const place = $derived(placeInSpan(props, isVertical, scale, ...getRange(stats)))}
    {#if shape}
      {@render shape({ ...props, stats, place })}
    {:else}
      {const color = $derived(props.fill ?? '#3182bd')}
      {const line = $derived(stroke ?? color)}
      <path
        class="svelcharts-box"
        d={getBox(props, stats, place)}
        fill={color}
        fill-opacity={fillOpacity}
        stroke={line}
        stroke-width={strokeWidth}
      />
      <path
        class="svelcharts-whiskers"
        d={getLines(props, stats, place)}
        fill="none"
        stroke={line}
        stroke-width={strokeWidth}
      />
      {#if outlierRadius > 0 && stats.outliers?.length}
        <path
          class="svelcharts-outliers"
          d={getPoints(props, stats, place)}
          fill="none"
          stroke={line}
          stroke-width={outlierRadius * 2}
          stroke-linecap="round"
        />
      {/if}
    {/if}
  {/if}
{/snippet}
