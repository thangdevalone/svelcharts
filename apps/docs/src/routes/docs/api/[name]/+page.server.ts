import { error } from '@sveltejs/kit';
import { components, readApi, readTypes } from '#lib/api.server.js';
import { highlight, renderMarkdown, type Section } from '#lib/server.js';

const usage: Record<string, string> = {
  LineChart: `<LineChart {data} width={560} height={260} title="Orders per day">
  <Line dataKey="orders" />
</LineChart>`,
  BarChart: `<BarChart {data} width={560} height={260} barCategoryGap="20%">
  <XAxis dataKey="day" />
  <Bar dataKey="orders" fill="#ff3e00" />
</BarChart>`,
  AreaChart: `<AreaChart {data} width={560} height={260}>
  <XAxis dataKey="day" />
  <Area dataKey="orders" />
</AreaChart>`,
  ScatterChart: `<ScatterChart width={560} height={260}>
  <XAxis type="number" dataKey="area" />
  <YAxis type="number" dataKey="price" />
  <Scatter data={houses} fill="#ff3e00" />
</ScatterChart>`,
  ComposedChart: `<ComposedChart {data} width={560} height={260}>
  <XAxis dataKey="month" />
  <Bar dataKey="orders" fill="#ffb59c" />
  <Line dataKey="returns" />
</ComposedChart>`,
  PieChart: `<PieChart width={300} height={260}>
  <Pie data={spending} dataKey="value" innerRadius="60%" />
</PieChart>`,
  RadarChart: `<RadarChart {data} width={300} height={260}>
  <PolarGrid />
  <PolarAngleAxis dataKey="skill" />
  <Radar dataKey="points" fill="#ff3e00" fillOpacity={0.3} />
</RadarChart>`,
  RadialBarChart: `<RadialBarChart {data} width={300} height={260} innerRadius="40%">
  <RadialBar dataKey="share" background />
</RadialBarChart>`,
  FunnelChart: `<FunnelChart width={400} height={260}>
  <Funnel data={steps} dataKey="people" nameKey="step" label />
</FunnelChart>`,
  Treemap: `<Treemap data={folders} dataKey="size" width={500} height={280} />`,
  Sankey: `<Sankey data={{ nodes, links }} width={500} height={300} label />`,
  SunburstChart: `<SunburstChart data={regions} width={300} height={300} />`,
  Heatmap: `<Heatmap {data} xKey="hour" yKey="day" dataKey="visitors" colors="#ff3e00" width={500} height={260} />`,
  CalendarHeatmap: `<CalendarHeatmap data={[{ date: '2026-03-01', value: 4 }, …]} width={900} height={150} />`,
  MapChart: `<MapChart width={800} height={400} projection="equalEarth" area="world">
  <MapRegions data={[{ id: 'VNM', value: 90 }]} />
  <Tooltip />
</MapChart>`,
  GlobeChart: `<GlobeChart width={400} height={400} rotate={[105, 15]} autoRotate={6}>
  <MapDots />
  <MapMarkers data={[{ name: 'Hanoi', lon: 105.8, lat: 21 }]} pulse />
</GlobeChart>`,
  MapDots: `<MapDots spacing={7} data={[{ id: 'Vietnam', value: 90 }]} colors="#ff3e00" />`,
  MapRegions: `<MapRegions data={[{ id: 'VNM', value: 90 }]} colors="#ff3e00" />`,
  MapMarkers: `<MapMarkers data={[{ name: 'Hanoi', lon: 105.8, lat: 21 }]} pulse />`,
  MapLines: `<MapLines data={[{ from: [105.8, 21], to: [13.4, 52.5] }]} />`,
  Candlestick: `<Candlestick upColor="seagreen" downColor="crimson" />`,
  BoxPlot: `<BoxPlot dataKey="values" fill="#ff3e00" maxBarSize={40} />`,
  ColorLegend: `<ColorLegend colors="#ff3e00" domain={[0, 100]} />`,
  Pie: `<Pie data={spending} dataKey="value" innerRadius="60%" paddingAngle={2} cornerRadius={6} />`,
  Radar: `<Radar dataKey="points" stroke="#ff3e00" fill="#ff3e00" fillOpacity={0.3} />`,
  RadialBar: `<RadialBar dataKey="share" background cornerRadius={8} />`,
  Funnel: `<Funnel data={steps} dataKey="people" nameKey="step" lastShapeType="rectangle" />`,
  Cell: `<Bar dataKey="value">
  {#each data as entry (entry.name)}<Cell fill={entry.value < 0 ? 'red' : 'green'} />{/each}
</Bar>`,
  PolarAngleAxis: `<PolarAngleAxis dataKey="skill" />`,
  PolarRadiusAxis: `<PolarRadiusAxis angle={90} domain={[0, 100]} />`,
  PolarGrid: `<PolarGrid gridType="circle" />`,
  Sector: `<Sector cx={80} cy={80} innerRadius={40} outerRadius={70} startAngle={0} endAngle={120} cornerRadius={6} />`,
  Trapezoid: `<Trapezoid x={10} y={10} upperWidth={120} lowerWidth={70} height={40} />`,
  Polygon: `<Polygon points={[{ x: 10, y: 60 }, { x: 40, y: 10 }, { x: 70, y: 60 }]} />`,
  ThemeProvider: `<ThemeProvider theme={darkTheme}>…</ThemeProvider>`,
  Bar: `<Bar dataKey="orders" fill="#ff3e00" radius={[4, 4, 0, 0]} />`,
  BarStack: `<BarStack radius={6}>
  <Bar dataKey="done" fill="#ffab2e" />
  <Bar dataKey="open" fill="#8a94a8" />
</BarStack>`,
  Area: `<Area dataKey="orders" type="monotone" stroke="#ff3e00" fill="#ff3e00" />`,
  Scatter: `<Scatter data={houses} name="Houses" fill="#ff3e00" shape="diamond" />`,
  ZAxis: `<ZAxis dataKey="age" range={[60, 400]} />`,
  ReferenceLine: `<ReferenceLine y={10} stroke="red" strokeDasharray="4 4" label="Limit" />`,
  ReferenceArea: `<ReferenceArea x1="Mar" x2="May" fill="gold" label="Sale" />`,
  ReferenceDot: `<ReferenceDot x="Apr" y={148} r={6} fill="red" />`,
  ErrorBar: `<Bar dataKey="mean">
  <ErrorBar dataKey="error" />
</Bar>`,
  Brush: `<Brush dataKey="day" startIndex={10} endIndex={30} />`,
  ZIndexLayer: `<ZIndexLayer zIndex={700}>…</ZIndexLayer>`,
  Label: `<YAxis><Label value="Growth" angle={-90} position="insideLeft" /></YAxis>`,
  LabelList: `<Bar dataKey="value">
  <LabelList dataKey="name" position="top" />
</Bar>`,
  Rectangle: `<Rectangle x={10} y={10} width={80} height={40} radius={6} fill="#ff3e00" />`,
  ResponsiveContainer: `<ResponsiveContainer width="100%" height={300}>
  <LineChart {data}>…</LineChart>
</ResponsiveContainer>`,
  Line: `<Line dataKey="orders" type="monotone" stroke="#ff3e00" strokeWidth={2} dot={false} />`,
  XAxis: `<XAxis dataKey="day" padding={{ left: 20, right: 20 }} />`,
  YAxis: `<YAxis domain={[0, 100]} unit="%" />`,
  CartesianGrid: `<CartesianGrid vertical={false} strokeDasharray="3 3" />`,
  Tooltip: '<Tooltip formatter={(value) => `${value} kg`} />',
  TooltipCard: `<Tooltip smooth>
  {#snippet content(props)}
    <TooltipCard {...props} indicator="line" />
  {/snippet}
</Tooltip>`,
  Legend: `<Legend verticalAlign="top" align="right" />`,
  Text: `<Text x={40} y={20} width={80} textAnchor="middle" value="Breaks into lines" />`,
  Curve: `<Curve type="monotone" points={[{ x: 0, y: 40 }, { x: 50, y: 10 }, { x: 100, y: 30 }]} stroke="#ff3e00" />`,
  LineDrawShape: `<Line dataKey="orders">
  {#snippet shape(props)}<LineDrawShape {...props} strokeOpacity={0.5} />{/snippet}
</Line>`,
  AreaRevealShape: `<Area dataKey="orders">
  {#snippet shape(props)}<AreaRevealShape {...props} fillOpacity={0.2} />{/snippet}
</Area>`,
  Symbols: `<Symbols type="star" cx={20} cy={20} size={100} fill="#ff3e00" />`,
  Dot: `<Dot cx={20} cy={20} r={5} fill="#ff3e00" />`,
  Cross: `<Cross x={50} y={50} width={100} height={100} stroke="#8a94a8" />`,
  Layer: `<Layer class="my-group">…</Layer>`,
  Surface: `<Surface width={100} height={100}>…</Surface>`,
};
const guides: Record<string, string> = {
  Heatmap: 'heatmaps',
  CalendarHeatmap: 'heatmaps',
  ColorLegend: 'heatmaps',
  MapChart: 'maps',
  GlobeChart: 'maps',
  MapDots: 'maps',
  MapRegions: 'maps',
  MapMarkers: 'maps',
  MapLines: 'maps',
  Candlestick: 'candles',
  BoxPlot: 'candles',
  BarChart: 'bars',
  Bar: 'bars',
  BarStack: 'bars',
  AreaChart: 'areas',
  Area: 'areas',
  ScatterChart: 'scatter',
  Scatter: 'scatter',
  ZAxis: 'scatter',
  Brush: 'zoom',
  ZIndexLayer: 'hooks',
  ...Object.fromEntries(
    [
      'PieChart',
      'Pie',
      'RadarChart',
      'Radar',
      'RadialBarChart',
      'RadialBar',
      'PolarAngleAxis',
      'PolarRadiusAxis',
      'PolarGrid',
    ].map((name) => [name, 'pies']),
  ),
  ...Object.fromEntries(
    ['FunnelChart', 'Funnel', 'Treemap', 'Sankey', 'SunburstChart'].map((name) => [name, 'diagrams']),
  ),
  ThemeProvider: 'themes',
  Cell: 'bars',
  ReferenceLine: 'labels',
  ReferenceArea: 'labels',
  ReferenceDot: 'labels',
  ErrorBar: 'labels',
  Label: 'labels',
  LabelList: 'labels',
  LineChart: 'events',
  ResponsiveContainer: 'sizing',
  Line: 'lines',
  LineDrawShape: 'animation',
  AreaRevealShape: 'animation',
  XAxis: 'axes',
  YAxis: 'axes',
  CartesianGrid: 'axes',
  Tooltip: 'tooltip',
  TooltipCard: 'tooltip',
  Legend: 'legend',
};

const functions = `
## registerScale

Makes a scale of \`d3-scale\` available by name. Call it once, before the chart is drawn.

\`\`\`ts
import { registerScale } from 'svelcharts';
import { scaleTime } from 'd3-scale';

registerScale('time', scaleTime);
\`\`\`

## registerSymbol

Makes a symbol of \`d3-shape\`, or one of your own, available by name for \`<Symbols>\`, \`dot\`, \`legendType\` and the \`shape\` of a \`Scatter\`.

\`\`\`ts
import { registerSymbol } from 'svelcharts';
import { symbolDiamond2 } from 'd3-shape';

registerSymbol('diamond2', symbolDiamond2);
\`\`\`

## interpolate

For your own \`animationInterpolateFn\`: the number between two others. When one of them is missing, the result is the second.

\`\`\`ts
interpolate(10, 20, 0.5); // 15
\`\`\`

## matchByIndex

For \`animationMatchBy\`, and its default: pairs old and new points by their position. When their number changes, the positions are stretched.

## matchAppend

For \`animationMatchBy\`: for data that grows at the end. The points that were there stay in place.

\`\`\`svelte
<Line dataKey="value" animationMatchBy={matchAppend} />
\`\`\`

## matchByDataKey

For \`animationMatchBy\`: pairs points that have the same value in a field. Takes a name, a path or a function.

\`\`\`svelte
<Line dataKey="value" animationMatchBy={matchByDataKey('timestamp')} />
\`\`\`

## useXAxisScale and others

Functions that tell your own components about the chart around them. See [your own parts](/docs/hooks/).

## getNiceTickValues

Calculates round ticks as the axes do.

\`\`\`ts
getNiceTickValues([0, 97], 5); // [0, 25, 50, 75, 100]
\`\`\`
`;

export const entries = () => [...components.map(([name]) => ({ name })), { name: 'functions' }, { name: 'types' }];

export const load = async ({ params: { name } }) => {
  const types = readTypes();
  const typeNames = types.map((type) => type.name);
  if (name === 'functions') {
    const { sections } = await renderMarkdown(functions);
    return {
      name,
      title: 'Functions',
      summary:
        'Functions exported by svelcharts: register scales, pair points in animations, and read the scales and the active point of a chart.',
      sections,
      typeNames,
    };
  }
  if (name === 'types') {
    const sections: Section[] = [];
    for (const type of types) {
      sections.push({ type: 'html', html: `<h2 id="${type.name}" class="small">${type.name}</h2>` });
      sections.push({ type: 'code', ...(await highlight(type.source, 'ts')) });
    }
    return {
      name,
      title: 'Types',
      summary:
        'TypeScript types that the props of svelcharts refer to, from tooltip payloads to chart events and themes.',
      sections,
      typeNames,
    };
  }
  const component = readApi().find((entry) => entry.name === name);
  if (!component) error(404, 'Not found');
  return {
    title: name,
    ...component,
    usage: await highlight(usage[name]!),
    guide: guides[name],
    typeNames,
  };
};
