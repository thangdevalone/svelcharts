<!-- Not in Recharts. -->
<svelte:options namespace="svg" />

<script lang="ts" module>
  import type { Snippet } from 'svelte';
  import type { DataKey } from '../core/util/types.js';
  import type { BarProps, BarShapeProps } from './Bar.svelte';

  /** What a `shape` snippet receives. The prices are in pixels, along the value axis. */
  export interface CandleShapeProps extends BarShapeProps {
    openAt: number;
    closeAt: number;
    highAt: number;
    lowAt: number;
    isUp: boolean;
  }
  export interface CandlestickProps extends Omit<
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
    /** Where the four prices are in a data entry. */
    openKey?: DataKey<any>; // eslint-disable-line @typescript-eslint/no-explicit-any
    highKey?: DataKey<any>; // eslint-disable-line @typescript-eslint/no-explicit-any
    lowKey?: DataKey<any>; // eslint-disable-line @typescript-eslint/no-explicit-any
    closeKey?: DataKey<any>; // eslint-disable-line @typescript-eslint/no-explicit-any
    /** Colour when the price has gone up, or stayed the same. */
    upColor?: string;
    downColor?: string;
    /** Draws only the outline of candles that went up, so that they differ by more than their colour. */
    hollow?: boolean;
    /** Thickness of the thin line, in pixels. */
    wickWidth?: number;
    radius?: number;
    /** Names of the prices in the tooltip. */
    names?: { open?: string; high?: string; low?: string; close?: string };
    /** Draws a candle. */
    shape?: Snippet<[CandleShapeProps]>;
  }
</script>

<script lang="ts">
  import { getRectanglePath } from '../core/shape/Rectangle.js';
  import { getValueByDataKey } from '../core/util/ChartUtils.js';
  import { useChartLayout, useXAxisScale, useYAxisScale } from '../hooks.svelte.js';
  import Bar from './Bar.svelte';
  import { openFromMiddle, placeInSpan, setSpan } from './spanContext.js';

  let {
    openKey = 'open',
    highKey = 'high',
    lowKey = 'low',
    closeKey = 'close',
    upColor = '#0c9a6f',
    downColor = '#e5484d',
    hollow = false,
    wickWidth = 1,
    radius = 1,
    names,
    shape,
    name = 'Price',
    xAxisId = 0,
    yAxisId = 0,
    children,
    ...others
  }: CandlestickProps = $props();

  const layout = useChartLayout();
  const isVertical = $derived(layout.current === 'vertical');
  const xScale = useXAxisScale(() => xAxisId);
  const yScale = useYAxisScale(() => yAxisId);
  const scale = $derived(isVertical ? xScale.current : yScale.current);

  interface Prices {
    open: number;
    high: number;
    low: number;
    close: number;
  }
  /** A day without trade has no candle. The range always holds the body, even if the data says otherwise. */
  const readPrices = $derived((entry: unknown): Prices | undefined => {
    const [open, high, low, close] = [openKey, highKey, lowKey, closeKey].map((key) => {
      const value: unknown = getValueByDataKey(entry, key);
      return value == null || value === '' ? NaN : Number(value);
    }) as [number, number, number, number];
    if (![open, high, low, close].every(Number.isFinite)) return undefined;
    return { open, high: Math.max(open, high, low, close), low: Math.min(open, high, low, close), close };
  });
  const dataKey = $derived((entry: unknown) => {
    const prices = readPrices(entry);
    return prices && [prices.low, prices.high];
  });
  const colorOf = (entry: unknown, { open, close }: Prices) =>
    (entry as { fill?: string }).fill ?? (close >= open ? upColor : downColor);

  setSpan({
    rows: (entry) => {
      const prices = readPrices(entry);
      if (!prices) return undefined;
      const color = colorOf(entry, prices);
      return [
        { name: names?.open ?? 'Open', value: prices.open, color },
        { name: names?.high ?? 'High', value: prices.high, color },
        { name: names?.low ?? 'Low', value: prices.low, color },
        { name: names?.close ?? 'Close', value: prices.close, color },
      ];
    },
  });

  /** The whole candle is one path, so that thousands of them stay light. */
  function getPath(box: BarShapeProps, bodyFrom: number, bodyTo: number): string {
    const [start, end] = isVertical ? [box.x, box.x + box.width] : [box.y, box.y + box.height];
    const from = Math.min(bodyFrom, bodyTo);
    // A price that did not change is still a line.
    const size = Math.max(Math.abs(bodyTo - bodyFrom), 1);
    if (isVertical) {
      const middle = box.y + box.height / 2;
      const body = getRectanglePath(from, box.y, size, box.height, Math.min(radius, size / 2));
      return `M${start},${middle}H${from}M${from + size},${middle}H${Math.max(end, from + size)}${body}`;
    }
    const middle = box.x + box.width / 2;
    const body = getRectanglePath(box.x, from, box.width, size, Math.min(radius, size / 2));
    return `M${middle},${start}V${from}M${middle},${from + size}V${Math.max(end, from + size)}${body}`;
  }
</script>

<Bar
  {...others}
  {dataKey}
  {name}
  {xAxisId}
  {yAxisId}
  fill={upColor}
  animationInterpolateFn={openFromMiddle}
  shape={candle}
  {children}
/>

{#snippet candle(props: BarShapeProps)}
  {const prices = $derived(readPrices(props.payload))}
  {#if prices}
    {const place = $derived(placeInSpan(props, isVertical, scale, prices.low, prices.high))}
    {#if shape}
      {@render shape({
        ...props,
        openAt: place(prices.open),
        closeAt: place(prices.close),
        highAt: place(prices.high),
        lowAt: place(prices.low),
        isUp: prices.close >= prices.open,
        fill: colorOf(props.payload, prices),
      })}
    {:else}
      {const color = $derived(colorOf(props.payload, prices))}
      <path
        class="svelcharts-candle"
        d={getPath(props, place(prices.open), place(prices.close))}
        fill={hollow && prices.close >= prices.open ? 'none' : color}
        stroke={color}
        stroke-width={wickWidth}
        pointer-events="all"
      />
    {/if}
  {/if}
{/snippet}
