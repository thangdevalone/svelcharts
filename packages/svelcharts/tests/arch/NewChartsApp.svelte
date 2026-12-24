<!-- The charts that Recharts does not have, chosen by `kind`. -->
<script lang="ts" module>
  import type { MapLinesProps } from 'svelcharts-src/map/index.js';

  export const kinds = [
    'candles',
    'boxes',
    'boxesVertical',
    'heatmap',
    'calendar',
    'regions',
    'dots',
    'globe',
    'globeDots',
  ] as const;
  export type NewChartKind = (typeof kinds)[number];
  export interface NewChartsAppProps {
    kind: NewChartKind;
    data?: unknown[];
    animate?: boolean;
    zoomable?: boolean;
    flow?: MapLinesProps['flow'];
    flowDirection?: MapLinesProps['flowDirection'];
    names?: Record<string, string>;
    onclick?: (...args: unknown[]) => void;
  }
</script>

<script lang="ts">
  import {
    BarChart,
    BoxPlot,
    CalendarHeatmap,
    Candlestick,
    ComposedChart,
    Heatmap,
    Line,
    Tooltip,
    XAxis,
    YAxis,
  } from 'svelcharts-src/index.js';
  import { GlobeChart, MapChart, MapDots, MapLines, MapMarkers, MapRegions } from 'svelcharts-src/map/index.js';

  let {
    kind,
    data,
    animate = false,
    zoomable = false,
    flow,
    flowDirection,
    names,
    onclick,
  }: NewChartsAppProps = $props();

  const size = { width: 500, height: 300 };
  const motion = $derived({ isAnimationActive: animate, animationDuration: 60 });
  const prices = [
    { day: 'Mon', open: 10, high: 16, low: 8, close: 14 },
    { day: 'Tue', open: 14, high: 15, low: 6, close: 7 },
    { day: 'Wed', open: 7, high: 9, low: 7, close: 7 },
  ];
  const groups = [
    { name: 'A', values: [1, 2, 3, 4, 5, 6, 7, 8, 9, 30] },
    { name: 'B', values: { min: 2, q1: 4, median: 5, q3: 7, max: 12 } },
  ];
  const fields = [
    { x: 'a', y: 'top', value: 1 },
    { x: 'b', y: 'top', value: 9 },
    { x: 'a', y: 'end', value: 4 },
  ];
  const days = [
    { date: '2026-01-05', value: 3 },
    { date: '2026-03-20', value: 8 },
  ];
  const countries = [
    { id: 'VNM', value: 9 },
    { id: 'br', value: 3 },
    { id: 'Singapore', value: 1 },
  ];
  const places = [{ name: 'Hanoi', lon: 105.8, lat: 21, people: 8 }];
</script>

{#if kind === 'candles'}
  <ComposedChart {...size} data={data ?? prices}>
    <XAxis dataKey="day" />
    <YAxis />
    <Tooltip />
    <Line dataKey="close" name="a line" stroke="blue" {...motion} />
    <Candlestick {names} {...motion} onclick={onclick as never} />
  </ComposedChart>
{:else if kind === 'boxes' || kind === 'boxesVertical'}
  <BarChart {...size} layout={kind === 'boxes' ? 'horizontal' : 'vertical'} data={data ?? groups}>
    {#if kind === 'boxes'}
      <XAxis dataKey="name" />
      <YAxis />
    {:else}
      <XAxis type="number" />
      <YAxis type="category" dataKey="name" />
    {/if}
    <Tooltip />
    <BoxPlot dataKey="values" {names} {...motion} />
  </BarChart>
{:else if kind === 'heatmap'}
  <Heatmap {...size} data={data ?? fields} xKey="x" yKey="y" colors="red" label {...motion} onclick={onclick as never}>
    <Tooltip />
  </Heatmap>
{:else if kind === 'calendar'}
  <CalendarHeatmap {...size} data={data ?? days} {...motion}><Tooltip /></CalendarHeatmap>
{:else if kind === 'globe' || kind === 'globeDots'}
  <GlobeChart {...size} autoRotate={animate ? 40 : 0} rotate={[105, 15]}>
    {#if kind === 'globe'}
      <MapRegions data={data ?? countries} colors="red" onclick={onclick as never} />
    {:else}
      <MapDots data={data ?? countries} colors="red" />
    {/if}
    <MapLines
      data={data ?? [{ name: 'Route', from: [105.8, 21], to: [13.4, 52.5] }, {}]}
      {...motion}
      {flow}
      {flowDirection}
    />
    <MapMarkers data={data ?? places} {...motion} />
    <Tooltip />
  </GlobeChart>
{:else}
  <MapChart {...size} {zoomable}>
    {#if kind === 'regions'}
      <MapRegions data={data ?? countries} colors="red" onclick={onclick as never} />
    {:else}
      <MapDots data={data ?? countries} colors="red" onclick={onclick as never} />
    {/if}
    <MapLines
      data={data ?? [{ name: 'Route', from: [105.8, 21], to: [13.4, 52.5] }, {}]}
      {...motion}
      {flow}
      {flowDirection}
    />
    <MapMarkers data={data ?? places} dataKey="people" label pulse {...motion} />
    <Tooltip />
  </MapChart>
{/if}
