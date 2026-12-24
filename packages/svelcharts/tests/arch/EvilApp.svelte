<!-- Every chart with data that tries to run code. -->
<script lang="ts">
  import * as c from 'svelcharts-src/index.js';
  import { GlobeChart, MapChart, MapDots, MapLines, MapMarkers, MapRegions } from 'svelcharts-src/map/index.js';
  let { evil }: { evil: Record<string, unknown> } = $props();
  const {
    BarChart,
    Bar,
    LineChart,
    Line,
    AreaChart,
    Area,
    ScatterChart,
    Scatter,
    PieChart,
    Pie,
    RadarChart,
    Radar,
    PolarAngleAxis,
    RadialBarChart,
    RadialBar,
    Treemap,
    FunnelChart,
    Funnel,
    Sankey,
    SunburstChart,
    ComposedChart,
    Candlestick,
    BoxPlot,
    Heatmap,
    CalendarHeatmap,
    XAxis,
    YAxis,
    Tooltip,
    Legend,
    LabelList,
  } = c;
  const bad = $derived(evil.name as string);
  const row = $derived({ ...evil, v: 5, w: 3, open: 1, close: 3, high: 4, low: 0, box: [1, 2, 3, 9] });
  const data = $derived([row, { ...row, v: 7 }, { ...row, v: 2 }]) as never[];
  const s = { width: 300, height: 200 };
  const still = { isAnimationActive: false };
</script>

<BarChart {...s} {data} title={bad} desc={bad}>
  <XAxis dataKey="name" /><YAxis unit={bad} /><Tooltip defaultIndex={0} {...still} /><Legend /><Bar
    dataKey="v"
    name={bad}
    {...still}
    activeBar
    label={{ dataKey: 'name' } as never}
    background
  />
</BarChart>
<BarChart {...s} {data}>
  <XAxis dataKey="name" /><Tooltip variant="card" defaultIndex={0} {...still} /><Bar dataKey="v" name={bad} {...still}>
    <LabelList dataKey="name" />
  </Bar>
</BarChart>
<LineChart {...s} {data}>
  <XAxis dataKey="name" /><Tooltip defaultIndex={0} {...still} /><Line dataKey="v" {...still} dot activeDot label />
</LineChart>
<AreaChart {...s} {data}><Tooltip defaultIndex={0} {...still} /><Area dataKey="v" {...still} dot label /></AreaChart>
<ScatterChart {...s}>
  <XAxis type="number" dataKey="v" /><YAxis type="number" dataKey="w" /><Scatter {data} {...still} />
</ScatterChart>
<PieChart {...s}><Tooltip defaultIndex={0} {...still} /><Legend /><Pie {data} dataKey="v" label {...still} /></PieChart>
<RadarChart {...s} {data}><PolarAngleAxis dataKey="name" /><Radar dataKey="v" dot {...still} /></RadarChart>
<RadialBarChart {...s} {data}><Legend /><RadialBar dataKey="v" background label {...still} /></RadialBarChart>
<Treemap {...s} {data} dataKey="v" {...still} />
<FunnelChart {...s}><Tooltip defaultIndex={0} {...still} /><Funnel {data} dataKey="v" {...still} label /></FunnelChart>
<Sankey {...s} label data={{ nodes: [row, row], links: [{ ...row, source: 0, target: 1, value: 3 }] } as never} />
<SunburstChart {...s} data={{ ...row, children: [{ ...row, value: 3 }] } as never} />
<ComposedChart {...s} {data}><XAxis dataKey="name" /><Candlestick {...still} /></ComposedChart>
<ComposedChart {...s} {data}><XAxis dataKey="name" /><BoxPlot dataKey="box" {...still} /></ComposedChart>
<Heatmap {...s} {data} xKey="name" yKey="w" dataKey="v" label {...still} />
<CalendarHeatmap {...s} data={[{ ...row, date: '2026-01-02', value: 3 }] as never} {...still} />
<MapChart {...s}>
  <MapRegions data={[{ ...row, id: 'VNM', value: 3 }]} /><MapDots data={[{ ...row, id: 'VNM', value: 3 }]} /><MapMarkers
    label
    {...still}
    data={[{ ...row, lon: 105, lat: 21 }]}
  /><MapLines {...still} data={[{ ...row, from: [105, 21], to: [13, 52] }]} />
</MapChart>
<GlobeChart {...s}>
  <MapRegions data={[{ ...row, id: 'VNM', value: 3 }]} /><MapMarkers
    label
    {...still}
    data={[{ ...row, lon: 105, lat: 21 }]}
  />
</GlobeChart>
