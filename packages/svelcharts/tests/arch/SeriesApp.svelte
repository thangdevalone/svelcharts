<!-- One chart with every kind of series, chosen by props. -->
<script lang="ts" module>
  import type { BarShapeProps } from 'svelcharts-src/index.js';

  export type SeriesKind = 'bar' | 'stack' | 'area' | 'range' | 'scatter' | 'composed' | 'references';
  export interface SeriesAppProps {
    kind?: SeriesKind;
    data?: Record<string, unknown>[];
    animate?: boolean;
    shared?: boolean;
    hide?: boolean;
    activeBar?: boolean | { fill: string };
    shape?: boolean;
    onclick?: (...args: unknown[]) => void;
    onmouseenter?: (...args: unknown[]) => void;
  }
</script>

<script lang="ts">
  import {
    Area,
    AreaChart,
    Bar,
    BarChart,
    BarStack,
    ComposedChart,
    ErrorBar,
    Label,
    LabelList,
    Line,
    ReferenceArea,
    ReferenceDot,
    ReferenceLine,
    Scatter,
    ScatterChart,
    Tooltip,
    XAxis,
    YAxis,
    ZAxis,
  } from 'svelcharts-src/index.js';

  let {
    kind = 'bar',
    data = [
      { name: 'A', uv: 400, pv: 240, range: [100, 300], error: 30 },
      { name: 'B', uv: 300, pv: 139, range: [200, 250], error: 20 },
      { name: 'C', uv: 200, pv: 980, range: [50, 400], error: 10 },
      { name: 'D', uv: 278, pv: 390, range: [0, 100], error: 50 },
    ],
    animate = false,
    shared = true,
    hide = false,
    activeBar = false,
    shape = false,
    onclick,
    onmouseenter,
  }: SeriesAppProps = $props();

  const size = { width: 500, height: 300 };
  const motion = $derived({ isAnimationActive: animate });
</script>

{#snippet triangle({ x, y, width, height, isActive, index }: BarShapeProps)}
  <path class="custom" data-index={index} data-active={isActive} d="M{x},{y + height}h{width}L{x + width / 2},{y}Z" />
{/snippet}

{#if kind === 'bar'}
  <BarChart {data} {...size}>
    <XAxis dataKey="name" label="Name" />
    <YAxis />
    <Tooltip {shared} isAnimationActive={false} />
    <Bar
      dataKey="uv"
      fill="red"
      {hide}
      {activeBar}
      shape={shape ? triangle : undefined}
      background
      label={{ position: 'top' }}
      {onclick}
      {onmouseenter}
      {...motion}
    >
      <ErrorBar dataKey="error" {...motion} />
    </Bar>
    <Bar dataKey="pv" fill="blue" {...motion} />
  </BarChart>
{:else if kind === 'stack'}
  <BarChart {data} {...size}>
    <XAxis dataKey="name" />
    <YAxis />
    <BarStack radius={8}>
      <Bar dataKey="uv" fill="red" {hide} {...motion} />
      <Bar dataKey="pv" fill="blue" {...motion}><LabelList dataKey="name" /></Bar>
    </BarStack>
  </BarChart>
{:else if kind === 'area'}
  <AreaChart {data} {...size}>
    <XAxis dataKey="name" />
    <YAxis />
    <Tooltip isAnimationActive={false} />
    <Area dataKey="uv" stackId="a" {hide} {...motion} />
    <Area dataKey="pv" stackId="a" {...motion} />
  </AreaChart>
{:else if kind === 'range'}
  <AreaChart {data} {...size}>
    <YAxis />
    <Tooltip isAnimationActive={false} />
    <Area dataKey="range" {...motion} />
  </AreaChart>
{:else if kind === 'scatter'}
  <ScatterChart {...size}>
    <XAxis dataKey="uv" type="number" name="uv" />
    <YAxis dataKey="pv" type="number" name="pv" />
    <ZAxis dataKey="error" range={[50, 500]} />
    <Tooltip isAnimationActive={false} />
    <Scatter {data} fill="red" activeShape={{ fill: 'gold' }} {hide} {onclick} {...motion} />
  </ScatterChart>
{:else if kind === 'composed'}
  <ComposedChart {data} {...size}>
    <XAxis dataKey="name" />
    <YAxis />
    <Tooltip isAnimationActive={false} />
    <Area dataKey="uv" {...motion} />
    <Bar dataKey="pv" barSize={20} {...motion} />
    <Line dataKey="uv" stroke="green" {...motion} />
    <Scatter dataKey="pv" fill="red" {...motion} />
  </ComposedChart>
{:else}
  <ComposedChart {data} {...size}>
    <XAxis dataKey="name" />
    <YAxis />
    <Bar dataKey="uv" {...motion} />
    {#if !hide}<ReferenceLine y={900} ifOverflow="extendDomain" label="Limit" />{/if}
    <ReferenceArea x1="B" x2="C" label={{ value: 'Sale', position: 'insideTop' }} />
    <ReferenceDot x="A" y={100}><Label value="Dot" position="top" /></ReferenceDot>
  </ComposedChart>
{/if}
