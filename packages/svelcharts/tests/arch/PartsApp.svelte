<!-- Gradients and patterns in the smaller parts, handlers of entries and shapes, and a symbol of its own. -->
<script lang="ts" module>
  import type { ChartTheme } from 'svelcharts-src/index.js';

  export interface PartsAppProps {
    theme?: ChartTheme | null;
    around?: ChartTheme;
    ownLegend?: boolean;
    log?: (...args: unknown[]) => void;
  }
</script>

<script lang="ts">
  import {
    Bar,
    Brush,
    CartesianGrid,
    ComposedChart,
    gradients,
    Legend,
    Line,
    linearGradient,
    pattern,
    patterns,
    PolarGrid,
    Radar,
    RadarChart,
    ReferenceArea,
    ReferenceDot,
    registerSymbol,
    Sankey,
    SunburstChart,
    Symbols,
    ThemeProvider,
    Tooltip,
    Treemap,
    XAxis,
    YAxis,
  } from 'svelcharts-src/index.js';
  import ThemeProbe from './ThemeProbe.svelte';

  let { theme, around, ownLegend = false, log }: PartsAppProps = $props();

  registerSymbol('slab', { draw: (path, size) => path.rect(-size / 2, -1, size, 2) });

  const size = { width: 400, height: 300 };
  const still = { isAnimationActive: false };
  const stripes = { color: 'teal', definition: pattern(patterns.diagonal) };
  const fade = { color: 'crimson', definition: linearGradient(gradients.fadeDown) };
  const data = [
    { name: 'A', uv: 100, pv: 50 },
    { name: 'B', uv: 200, pv: 150 },
    { name: 'C', uv: 80, pv: 30 },
  ];
  const flows = {
    nodes: [{ name: 'A' }, { name: 'B', fill: fade }],
    links: [{ source: 0, target: 1, value: 3, cost: 70 }],
  };
</script>

{#snippet place({ verticalAlign, align }: { verticalAlign?: string; align?: string })}
  <p class="place">{verticalAlign} {align}</p>
{/snippet}

<ThemeProvider theme={around}>
  <ComposedChart class="mixed" {data} {...size} {theme}>
    <CartesianGrid fill={fade} horizontalFill={[stripes, 'gold']} />
    <XAxis
      dataKey="name"
      ontouchstart={(tick, index, event) => log?.('tick', tick.value, index, event.touches.length)}
    />
    <YAxis />
    <Legend
      verticalAlign="top"
      content={ownLegend ? place : undefined}
      onclick={(entry, index, event) => log?.('click', entry.value, index, event.type)}
      ondblclick={(entry, index, event) => log?.('dblclick', entry.value, index, event.type)}
      onpointerdown={(entry, index, event) => log?.('pointer', entry.value, index, event.pointerType)}
    />
    <Bar
      dataKey="uv"
      ontouchstart={(bar, index, event) => log?.('bar', bar.payload.name, index, event.touches.length)}
      {...still}
    />
    <Line dataKey="pv" fill={fade} dot={{ r: 6, fill: stripes }} {...still} />
    <ReferenceArea x1="A" x2="B" fill={stripes} />
    <ReferenceDot x="C" y={100} fill={fade} />
    <Brush fill={stripes} />
    <ThemeProbe />
  </ComposedChart>
  <RadarChart {data} {...size}>
    <PolarGrid fill={fade} />
    <Radar dataKey="uv" fill={stripes} {...still} />
  </RadarChart>
  <Treemap data={data.map((entry) => ({ ...entry }))} dataKey="uv" fill={stripes} {...size} {...still} />
  <Sankey class="flows" data={flows} dataKey="cost" node={{ fill: stripes }} {...size}>
    <Tooltip {...still} />
  </Sankey>
  <SunburstChart data={{ children: [{ name: 'A', value: 1, fill: fade }] }} fill={stripes} {...size} />
</ThemeProvider>
<svg><Symbols class="slab" type="slab" size={30} cx={0} cy={0} /></svg>
