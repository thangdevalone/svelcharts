<!-- One round chart of every kind, chosen by props. -->
<script lang="ts" module>
  import type { PieSectorShapeProps, RadialBarShapeProps } from 'svelcharts-src/index.js';

  export type PolarKind = 'pie' | 'pies' | 'radar' | 'range' | 'radialBar' | 'centricBar';
  export interface PolarAppProps {
    kind?: PolarKind;
    data?: Record<string, unknown>[];
    animate?: boolean;
    shared?: boolean;
    hide?: boolean;
    active?: boolean | { fill: string };
    shape?: boolean;
    extra?: boolean;
    onclick?: (...args: unknown[]) => void;
    onmouseenter?: (...args: unknown[]) => void;
    onAnimationEnd?: () => void;
  }
</script>

<script lang="ts">
  import {
    Label,
    LabelList,
    Legend,
    Pie,
    PieChart,
    PolarAngleAxis,
    PolarGrid,
    PolarRadiusAxis,
    Radar,
    RadarChart,
    RadialBar,
    RadialBarChart,
    Tooltip,
  } from 'svelcharts-src/index.js';

  let {
    kind = 'pie',
    data = [
      { name: 'A', value: 100, other: 40, range: [10, 50] },
      { name: 'B', value: 200, other: 80, range: [20, 30] },
      { name: 'C', value: 100, other: 20, range: [5, 90] },
    ],
    animate = false,
    shared = true,
    hide = false,
    active = false,
    shape = false,
    extra = false,
    onclick,
    onmouseenter,
    onAnimationEnd,
  }: PolarAppProps = $props();

  const size = { width: 400, height: 300 };
  const motion = $derived({ isAnimationActive: animate });
</script>

{#snippet star({ cx, cy, index, isActive }: PieSectorShapeProps | RadialBarShapeProps)}
  <circle class="custom" data-index={index} data-active={isActive} {cx} {cy} r="5" />
{/snippet}

{#if kind === 'pie'}
  <PieChart {data} {...size}>
    <Tooltip isAnimationActive={false} />
    <Pie
      fill="red"
      innerRadius={40}
      paddingAngle={2}
      cornerRadius={4}
      label
      {hide}
      activeShape={active}
      shape={shape ? star : undefined}
      {onclick}
      {onmouseenter}
      {onAnimationEnd}
      {...motion}
    >
      <LabelList dataKey="name" position="insideStart" />
      <Label value="Total" position="center" />
      {#if extra}<Label value="Extra" position="outside" />{/if}
    </Pie>
  </PieChart>
{:else if kind === 'pies'}
  <PieChart {...size}>
    <Tooltip isAnimationActive={false} />
    {#if extra}<Legend />{/if}
    <Pie {data} outerRadius={50} fill="red" activeShape={active} {...motion} />
    <Pie {data} innerRadius={70} fill="blue" activeShape={active} {...motion} />
  </PieChart>
{:else if kind === 'radar' || kind === 'range'}
  <RadarChart {data} {...size}>
    <PolarGrid />
    <PolarAngleAxis dataKey="name" {onclick} />
    <PolarRadiusAxis label="Points" />
    <Tooltip isAnimationActive={false} />
    {#if extra}<Radar dataKey="other" fill="blue" {...motion} />{/if}
    <Radar dataKey={kind === 'range' ? 'range' : 'value'} fill="red" stroke="red" dot label {hide} {...motion} />
  </RadarChart>
{:else}
  <RadialBarChart {data} {...size} innerRadius={20} layout={kind === 'radialBar' ? 'radial' : 'centric'}>
    <PolarGrid gridType="circle" />
    <Tooltip {shared} isAnimationActive={false} />
    <RadialBar
      dataKey="value"
      fill="red"
      background
      label
      {hide}
      activeShape={active}
      shape={shape ? star : undefined}
      {onclick}
      {onmouseenter}
      {...motion}
    />
    {#if extra}<RadialBar dataKey="other" fill="blue" {...motion} />{/if}
  </RadialBarChart>
{/if}
