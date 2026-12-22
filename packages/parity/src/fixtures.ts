import { node, type Fixture, type FixtureNode } from './fixture.js';

const surface = (...children: ReturnType<typeof node>[]) => node('Surface', { width: 300, height: 200 }, ...children);

const shapes: Fixture[] = [
  {
    name: 'Dot',
    root: surface(node('Dot', { cx: 50, cy: 60, r: 8, fill: 'tomato', stroke: 'black', strokeWidth: 2 })),
  },
  {
    name: 'Dot with invalid coordinates',
    root: surface(
      node('Dot', { cx: NaN, cy: 1, r: 1 }),
      node('Dot', { cy: 1, r: 1 }),
      node('Dot', { cx: 9, cy: 9, r: 1 }),
    ),
  },
  {
    name: 'Cross',
    root: surface(node('Cross', { x: 80, y: 70, top: 10, left: 20, width: 200, height: 150, stroke: 'navy' })),
  },
  { name: 'Cross with defaults', root: surface(node('Cross', { x: 5, y: 5, stroke: 'navy' })) },
  {
    name: 'Layer with a transform and inherited paint',
    root: surface(
      node(
        'Layer',
        { className: 'outer', transform: 'translate(20,30) rotate(15)', fill: 'green', fillOpacity: 0.5 },
        node('Dot', { cx: 10, cy: 10, r: 5 }),
        node('Layer', { style: { opacity: 0.4 } }, node('Dot', { cx: 30, cy: 10, r: 5, strokeDasharray: '3 1' })),
      ),
    ),
  },
  {
    name: 'Surface with a viewBox',
    root: node(
      'Surface',
      { width: 300, height: 200, viewBox: { x: 10, y: 10, width: 150, height: 100 }, style: { marginTop: 7 } },
      node('Dot', { cx: 50, cy: 60, r: 8 }),
    ),
  },
];

const data = [
  { name: 'A', uv: 400, pv: 240, day: 1, share: 0.123 },
  { name: 'B', uv: 300, pv: 139, day: 2, share: 0.5 },
  { name: 'C', uv: 200, pv: 980, day: 5, share: 0.75 },
  { name: 'D', uv: 278, pv: 390, day: 6, share: 0.2 },
  { name: 'E', uv: 189, pv: 480, day: 10, share: 0.9 },
];
const withGaps = [
  { name: 'A', uv: 400 },
  { name: 'B', uv: null },
  { name: 'C', uv: 200 },
  { name: 'D' },
  { name: 'E', uv: '189' },
  { name: 'F', uv: -50 },
];
const many = Array.from({ length: 60 }, (_, i) => ({ name: `Item ${i ** 2}`, uv: ((i * 37) % 97) - 20 }));

const still = { isAnimationActive: false };
const line = (props?: Record<string, unknown>) => node('Line', { dataKey: 'uv', ...still, ...props });
const xAxis = (props?: Record<string, unknown>) => node('XAxis', { dataKey: 'name', ...props });
const yAxis = (props?: Record<string, unknown>) => node('YAxis', props);
const lineChart = (name: string, props: Record<string, unknown>, ...children: FixtureNode[]): Fixture => ({
  name: `LineChart: ${name}`,
  root: node('LineChart', { width: 500, height: 300, data, ...props }, ...children),
});

const charts: Fixture[] = [
  {
    name: 'LineChart',
    root: node(
      'LineChart',
      { width: 500, height: 300, data },
      node('CartesianGrid', { strokeDasharray: '3 3' }),
      xAxis(),
      yAxis(),
      line({ type: 'monotone', stroke: '#8884d8' }),
      line({ type: 'monotone', dataKey: 'pv', stroke: '#82ca9d' }),
    ),
  },
  lineChart('nothing but a line', {}, line()),
  lineChart('without axes but with a grid', {}, node('CartesianGrid'), line()),
  lineChart('margins', { margin: { top: 30, left: 10 } }, xAxis(), yAxis(), line()),
  lineChart(
    'vertical layout',
    { layout: 'vertical' },
    node('CartesianGrid'),
    xAxis({ type: 'number', dataKey: undefined }),
    yAxis({ type: 'category', dataKey: 'name' }),
    line({ type: 'monotone' }),
  ),
  lineChart('gaps', { data: withGaps }, node('CartesianGrid'), xAxis(), yAxis(), line()),
  lineChart('gaps connected', { data: withGaps }, xAxis(), yAxis(), line({ connectNulls: true, type: 'natural' })),
  lineChart('one point', { data: data.slice(0, 1) }, node('CartesianGrid'), xAxis(), yAxis(), line({ dot: false })),
  lineChart('no data', { data: [] }, node('CartesianGrid'), xAxis(), yAxis(), line()),
  lineChart('many labels', { data: many }, node('CartesianGrid'), xAxis(), yAxis(), line({ dot: false })),
  ...['preserveStart', 'preserveStartEnd', 'equidistantPreserveStart', 'equidistantPreserveEnd', 0, 4].map((interval) =>
    lineChart(`interval ${interval}`, { data: many }, xAxis({ interval }), yAxis({ interval }), line({ dot: false })),
  ),
  lineChart('rotated labels', { data: many }, xAxis({ angle: -45, textAnchor: 'end', height: 70 }), yAxis(), line()),
  lineChart(
    'numeric x axis',
    {},
    node('CartesianGrid'),
    xAxis({ dataKey: 'day', type: 'number', domain: ['dataMin - 1', 'dataMax + 1'], tickCount: 8 }),
    yAxis({ domain: [0, 500], allowDataOverflow: true }),
    line({ dataKey: 'pv' }),
  ),
  lineChart(
    'several axes',
    {},
    node('CartesianGrid', { yAxisId: 'right' }),
    xAxis(),
    xAxis({ xAxisId: 'top', orientation: 'top', hide: false }),
    yAxis(),
    yAxis({ yAxisId: 'inner', orientation: 'left', width: 40, dataKey: 'share' }),
    yAxis({ yAxisId: 'right', orientation: 'right', unit: '%', tickCount: 3 }),
    line(),
    line({ yAxisId: 'right', dataKey: 'pv', xAxisId: 'top' }),
    line({ yAxisId: 'inner', dataKey: 'share' }),
  ),
  lineChart(
    'mirrored and reversed axes',
    {},
    xAxis({ mirror: true, reversed: true, padding: { left: 20, right: 40 } }),
    yAxis({ mirror: true, reversed: true, padding: { top: 15, bottom: 25 } }),
    line(),
  ),
  lineChart(
    'styled axes',
    {},
    xAxis({
      stroke: 'teal',
      tickLine: { stroke: 'red', strokeWidth: 2 },
      axisLine: false,
      tickSize: 10,
      tickMargin: 8,
    }),
    yAxis({ tick: { fill: 'purple', fontSize: 9 }, tickLine: false, strokeWidth: 3, axisLine: { stroke: 'blue' } }),
    line(),
  ),
  lineChart(
    'formatted and wrapped labels',
    { data: data.map((entry) => ({ ...entry, name: `Category number ${entry.name}` })) },
    xAxis({ interval: 0, tickFormatter: (value: string) => value.toUpperCase() }),
    yAxis({ tickFormatter: (value: number) => `${value} thousand units`, width: 80 }),
    line(),
  ),
  lineChart('hidden axes', {}, node('CartesianGrid'), xAxis({ hide: true }), yAxis({ hide: true }), line()),
  lineChart('explicit ticks', {}, node('CartesianGrid'), xAxis(), yAxis({ ticks: [0, 50, 333, 600] }), line()),
  lineChart('log scale', {}, node('CartesianGrid'), xAxis(), yAxis({ scale: 'log', domain: [100, 1000] }), line()),
  lineChart('snap125 ticks', {}, xAxis(), yAxis({ niceTicks: 'snap125', tickCount: 7 }), line({ dataKey: 'pv' })),
  lineChart(
    'automatic axis width',
    { data: data.map((entry) => ({ ...entry, uv: entry.uv * 100000 })) },
    xAxis(),
    yAxis({ width: 'auto' }),
    line(),
  ),
  lineChart(
    'grid options',
    {},
    node('CartesianGrid', {
      verticalFill: ['#eee', '#ddd'],
      horizontalFill: ['#fee', '#efe'],
      fillOpacity: 0.3,
      syncWithTicks: true,
      strokeDasharray: [4, 2],
    }),
    xAxis(),
    yAxis(),
    line(),
  ),
  lineChart(
    'grid values',
    {},
    node('CartesianGrid', { horizontalValues: [100, 250], fill: '#fafafa' }),
    yAxis(),
    line(),
  ),
  ...['step', 'stepBefore', 'basis', 'bump', 'monotoneX'].map((type) =>
    lineChart(`curve ${type}`, {}, line({ type, strokeWidth: 3, strokeDasharray: '5 5' })),
  ),
  lineChart('hidden line', {}, xAxis(), yAxis(), line({ hide: true }), line({ dataKey: 'pv' })),
  lineChart('styled dots', {}, line({ dot: { r: 6, fill: 'gold', strokeWidth: 2 }, stroke: 'navy', fill: 'red' })),
  lineChart('symbol dots', {}, line({ dot: 'diamond' }), line({ dataKey: 'pv', dot: { symbol: 'star', r: 7 } })),
  lineChart(
    'colours in the data',
    { data: data.map((entry, i) => (i % 2 ? { ...entry, fill: 'lime' } : entry)) },
    line(),
  ),
  lineChart('data of its own', {}, xAxis(), yAxis(), line(), line({ data: data.slice(1, 4), dataKey: 'pv' })),
  lineChart(
    'duplicate categories',
    { data: data.map((entry) => ({ ...entry, name: 'same' })) },
    xAxis(),
    yAxis(),
    line(),
  ),
  lineChart(
    'legend',
    {},
    xAxis(),
    yAxis(),
    node('Legend'),
    line({ name: 'Visits' }),
    line({ dataKey: 'pv', hide: true }),
  ),
  lineChart(
    'legend at the side',
    {},
    yAxis(),
    node('Legend', { layout: 'vertical', align: 'right', verticalAlign: 'middle' }),
    line(),
    line({ dataKey: 'pv' }),
  ),
  lineChart('legend by position', {}, yAxis(), node('Legend', { position: 'top', offset: 8 }), line()),
  lineChart('tooltip that starts open', {}, xAxis(), yAxis(), node('Tooltip', { defaultIndex: 2, ...still }), line()),
  lineChart(
    'tooltip with a styled cursor',
    { layout: 'vertical' },
    xAxis({ type: 'number', dataKey: undefined }),
    yAxis({ type: 'category', dataKey: 'name' }),
    node('Tooltip', { defaultIndex: 1, cursor: { stroke: 'red', strokeWidth: 2 }, ...still }),
    line({ activeDot: { r: 9 } }),
  ),
];

const bar = (props?: Record<string, unknown>, ...children: FixtureNode[]) =>
  node('Bar', { dataKey: 'uv', fill: '#8884d8', ...still, ...props }, ...children);
const barChart = (name: string, props: Record<string, unknown>, ...children: FixtureNode[]): Fixture => ({
  name: `BarChart: ${name}`,
  root: node('BarChart', { width: 500, height: 300, data, ...props }, ...children),
});
const pv = { dataKey: 'pv', fill: '#82ca9d' };
const vertical = [xAxis({ type: 'number', dataKey: undefined }), yAxis({ type: 'category', dataKey: 'name' })];
const mixed = [
  { name: 'A', uv: 400, pv: -240, range: [100, 300] },
  { name: 'B', uv: -300, pv: 139, range: [-50, 20] },
  { name: 'C', uv: 2, pv: 0, range: [200, 200] },
  { name: 'D', uv: null, pv: 390, range: [0, 400] },
];
const tooltip = (props?: Record<string, unknown>) => node('Tooltip', { ...still, ...props });

const bars: Fixture[] = [
  {
    name: 'Rectangle',
    root: surface(
      node('Rectangle', { x: 10, y: 10, width: 80, height: 40, fill: 'tomato' }),
      node('Rectangle', { x: 100, y: 10, width: 80, height: 40, radius: 8 }),
      node('Rectangle', { x: 10, y: 180, width: 80, height: -40, radius: [10, 0, 30, 4] }),
      node('Rectangle', { x: 200, y: 180, width: -60, height: -40, radius: 100, stroke: 'navy' }),
      node('Rectangle', { x: 200, y: 10, width: 0, height: 40 }),
    ),
  },
  barChart('one series', {}, xAxis(), yAxis(), node('CartesianGrid'), bar()),
  barChart('several series and a legend', {}, xAxis(), yAxis(), node('Legend'), bar(), bar(pv)),
  barChart('without axes', {}, bar(), bar(pv)),
  barChart('vertical', { layout: 'vertical' }, ...vertical, bar(), bar(pv)),
  barChart(
    'stacked',
    {},
    xAxis(),
    yAxis(),
    bar({ stackId: 'a' }),
    bar({ ...pv, stackId: 'a' }),
    bar({ dataKey: 'day' }),
  ),
  barChart('stacked vertical', { layout: 'vertical' }, ...vertical, bar({ stackId: 1 }), bar({ ...pv, stackId: 1 })),
  ...['sign', 'expand', 'silhouette', 'wiggle', 'positive'].map((stackOffset) =>
    barChart(
      `stackOffset ${stackOffset}`,
      { stackOffset, data: mixed },
      xAxis(),
      yAxis(),
      bar({ stackId: 'a' }),
      bar({ ...pv, stackId: 'a' }),
    ),
  ),
  barChart(
    'stacked in reverse',
    { reverseStackOrder: true },
    xAxis(),
    yAxis(),
    bar({ stackId: 'a' }),
    bar({ ...pv, stackId: 'a' }),
  ),
  barChart('negative, missing and tiny values', { data: mixed }, xAxis(), yAxis(), bar(), bar(pv)),
  barChart('ranges', { data: mixed }, xAxis(), yAxis(), bar({ dataKey: 'range' })),
  barChart(
    'minPointSize in a stack',
    { data: mixed },
    xAxis(),
    yAxis(),
    bar({ stackId: 'a', minPointSize: 20 }),
    bar({ ...pv, stackId: 'a', minPointSize: 10 }),
  ),
  barChart('gaps', { barGap: 0, barCategoryGap: 3 }, xAxis(), yAxis(), bar(), bar(pv)),
  barChart('gaps in percent', { barGap: '10%', barCategoryGap: '30%' }, xAxis(), yAxis(), bar(), bar(pv)),
  barChart('barSize', { barSize: 12 }, xAxis(), yAxis(), bar(), bar({ ...pv, barSize: 25 })),
  barChart('barSize in percent', {}, xAxis(), yAxis(), bar({ barSize: '5%' }), bar({ ...pv, barSize: '8%' })),
  barChart('barSize too large', { barSize: 200 }, xAxis(), yAxis(), bar(), bar(pv)),
  barChart('maxBarSize', { maxBarSize: 20 }, xAxis(), yAxis(), bar(), bar({ ...pv, maxBarSize: 10 })),
  barChart('rounded', {}, xAxis(), yAxis(), bar({ radius: [10, 10, 0, 0], stroke: 'navy', strokeWidth: 3 })),
  barChart(
    'background',
    {},
    xAxis(),
    yAxis(),
    bar({ background: true }),
    bar({ ...pv, background: { fill: '#dff', radius: 4 } }),
  ),
  barChart(
    'two axes',
    {},
    xAxis(),
    yAxis({ yAxisId: 'l' }),
    yAxis({ yAxisId: 'r', orientation: 'right' }),
    bar({ yAxisId: 'l' }),
    bar({ ...pv, yAxisId: 'r' }),
  ),
  barChart(
    'two category axes',
    {},
    xAxis(),
    xAxis({ xAxisId: 'b', hide: true }),
    yAxis(),
    bar(),
    bar({ ...pv, xAxisId: 'b', barSize: 10 }),
  ),
  barChart(
    'numeric axis',
    {},
    xAxis({ dataKey: 'day', type: 'number', domain: ['dataMin', 'dataMax'] }),
    yAxis(),
    bar(),
  ),
  barChart(
    'numeric axis with padding for the bars',
    {},
    xAxis({ dataKey: 'day', type: 'number', padding: 'gap' }),
    yAxis(),
    bar(),
  ),
  barChart('padding without a gap', {}, xAxis({ dataKey: 'day', type: 'number', padding: 'no-gap' }), yAxis(), bar()),
  barChart('overflow is cut off', {}, xAxis(), yAxis({ domain: [0, 250], allowDataOverflow: true }), bar()),
  barChart('domain that excludes zero', {}, xAxis(), yAxis({ domain: [150, 450] }), bar()),
  barChart('reversed axes', {}, xAxis({ reversed: true }), yAxis({ reversed: true }), bar()),
  barChart('hidden series', {}, xAxis(), yAxis(), node('Legend'), bar(), bar({ ...pv, hide: true })),
  barChart(
    'colours in the data',
    { data: data.map((entry, i) => (i % 2 ? { ...entry, fill: 'tomato', stroke: 'navy' } : entry)) },
    xAxis(),
    yAxis(),
    tooltip({ defaultIndex: 1 }),
    bar(),
  ),
  barChart('object as shape', {}, xAxis(), yAxis(), bar({ shape: { fill: 'gold', radius: 5, stroke: 'black' } })),
  barChart('tooltip', {}, xAxis(), yAxis(), tooltip({ defaultIndex: 2 }), bar(), bar(pv)),
  barChart(
    'tooltip vertical',
    { layout: 'vertical' },
    ...vertical,
    tooltip({ defaultIndex: 1, cursor: { fill: 'red', opacity: 0.2 } }),
    bar(),
  ),
  barChart('BarStack', {}, xAxis(), yAxis(), node('BarStack', { radius: 12 }, bar(), bar(pv)), bar({ dataKey: 'day' })),
  barChart('60 entries', { data: many }, xAxis(), yAxis(), bar()),
  barChart('no data', { data: [] }, xAxis(), yAxis(), bar()),
];

const area = (props?: Record<string, unknown>, ...children: FixtureNode[]) =>
  node('Area', { dataKey: 'uv', ...still, ...props }, ...children);
const areaChart = (name: string, props: Record<string, unknown>, ...children: FixtureNode[]): Fixture => ({
  name: `AreaChart: ${name}`,
  root: node('AreaChart', { width: 500, height: 300, data, ...props }, ...children),
});
const stackedAreas = [area({ stackId: 'a' }), area({ ...pv, stackId: 'a' })];
const areas: Fixture[] = [
  areaChart('one series', {}, xAxis(), yAxis(), node('CartesianGrid'), area()),
  areaChart(
    'several series and a legend',
    {},
    xAxis(),
    yAxis(),
    node('Legend'),
    area(),
    area({ ...pv, stroke: 'green' }),
  ),
  areaChart('stacked', {}, xAxis(), yAxis(), ...stackedAreas),
  areaChart('expand', { stackOffset: 'expand' }, xAxis(), yAxis(), ...stackedAreas),
  areaChart('stacked vertical', { layout: 'vertical' }, ...vertical, ...stackedAreas),
  areaChart('curve', {}, xAxis(), yAxis(), area({ type: 'monotone', strokeWidth: 3, fillOpacity: 0.2 })),
  areaChart('dots', {}, xAxis(), yAxis(), area({ dot: true }), area({ ...pv, dot: { r: 6, fill: 'white' } })),
  areaChart('gaps', { data: withGaps }, xAxis(), yAxis(), area()),
  areaChart('connectNulls', { data: withGaps }, xAxis(), yAxis(), area({ connectNulls: true })),
  areaChart(
    'gaps in a stack',
    { data: mixed },
    xAxis(),
    yAxis(),
    area({ stackId: 'a' }),
    area({ ...pv, stackId: 'a', connectNulls: true }),
  ),
  areaChart('ranges', { data: mixed }, xAxis(), yAxis(), tooltip({ defaultIndex: 1 }), area({ dataKey: 'range' })),
  areaChart('ranges vertical', { data: mixed, layout: 'vertical' }, ...vertical, area({ dataKey: 'range' })),
  areaChart('negative values', { data: mixed }, xAxis(), yAxis(), area(), area({ ...pv, baseValue: 'dataMin' })),
  areaChart(
    'baseValue of the chart',
    { baseValue: 200 },
    xAxis(),
    yAxis(),
    area(),
    area({ ...pv, baseValue: 'dataMax' }),
  ),
  areaChart('without a stroke', {}, xAxis(), yAxis(), node('Legend'), area({ stroke: 'none', fill: 'gold' })),
  areaChart(
    'overflow is cut off',
    {},
    xAxis(),
    yAxis({ domain: [0, 250], allowDataOverflow: true }),
    area({ dot: true }),
  ),
  areaChart('tooltip', {}, xAxis(), yAxis(), tooltip({ defaultIndex: 2 }), ...stackedAreas),
  areaChart('one point', { data: data.slice(0, 1) }, xAxis(), yAxis(), area()),
  areaChart('no data', { data: [] }, xAxis(), yAxis(), area()),
];

const points = [
  { x: 100, y: 200, z: 200 },
  { x: 120, y: 100, z: 260 },
  { x: 170, y: 300, z: 400 },
  { x: 140, y: 250, z: 280 },
  { x: 150, y: 400, z: 500, fill: 'tomato' },
  { x: 110, y: 280, z: null },
];
const scatter = (props?: Record<string, unknown>, ...children: FixtureNode[]) =>
  node('Scatter', { data: points, fill: '#8884d8', ...still, ...props }, ...children);
const numbers = [
  xAxis({ type: 'number', dataKey: 'x', name: 'stature', unit: 'cm' }),
  yAxis({ type: 'number', dataKey: 'y' }),
];
const scatterChart = (name: string, props: Record<string, unknown>, ...children: FixtureNode[]): Fixture => ({
  name: `ScatterChart: ${name}`,
  root: node('ScatterChart', { width: 500, height: 300, ...props }, ...children),
});
const symbolTypes = ['circle', 'cross', 'diamond', 'square', 'star', 'triangle', 'wye'];
const scatters: Fixture[] = [
  scatterChart('one series', {}, ...numbers, node('CartesianGrid'), scatter()),
  scatterChart('data of the chart', { data: points }, ...numbers, scatter({ data: undefined })),
  scatterChart('sizes', {}, ...numbers, node('ZAxis', { dataKey: 'z', range: [60, 400] }), scatter()),
  scatterChart(
    'sizes with a domain',
    {},
    ...numbers,
    node('ZAxis', { type: 'number', dataKey: 'z', range: [10, 900], domain: [0, 1000] }),
    scatter(),
  ),
  scatterChart('fixed size', {}, ...numbers, node('ZAxis', { range: [300, 300] }), scatter()),
  scatterChart(
    'symbols and a legend',
    {},
    ...numbers,
    node('Legend'),
    ...symbolTypes.map((shape, i) =>
      scatter({
        shape,
        name: shape,
        data: points.map((point) => ({ ...point, y: point.y + i * 20 })),
        legendType: shape,
      }),
    ),
  ),
  scatterChart('attributes', {}, ...numbers, scatter({ stroke: 'navy', strokeWidth: 2, fillOpacity: 0.3 })),
  scatterChart('object as shape', {}, ...numbers, scatter({ shape: { type: 'star', stroke: 'black' } })),
  scatterChart('line', {}, ...numbers, scatter({ line: true })),
  scatterChart(
    'fitted line',
    {},
    ...numbers,
    scatter({ line: { stroke: 'red', strokeWidth: 2 }, lineType: 'fitting' }),
  ),
  scatterChart('categories', {}, xAxis(), yAxis(), scatter({ data, dataKey: 'uv' })),
  scatterChart('vertical', { layout: 'vertical' }, ...numbers, scatter()),
  scatterChart(
    'overflow is cut off',
    {},
    numbers[0]!,
    yAxis({ dataKey: 'y', domain: [0, 250], allowDataOverflow: true }),
    scatter(),
  ),
  scatterChart(
    'hidden series',
    {},
    ...numbers,
    node('Legend'),
    scatter({ name: 'a' }),
    scatter({ name: 'b', hide: true }),
  ),
  scatterChart('tooltip', {}, ...numbers, tooltip({ defaultIndex: 2 }), scatter()),
  scatterChart('no data', { data: [] }, ...numbers, scatter({ data: [] })),
];

const composedChart = (name: string, props: Record<string, unknown>, ...children: FixtureNode[]): Fixture => ({
  name: `ComposedChart: ${name}`,
  root: node('ComposedChart', { width: 500, height: 300, data, ...props }, ...children),
});
const composed: Fixture[] = [
  composedChart(
    'all kinds of series',
    {},
    node('CartesianGrid'),
    xAxis(),
    yAxis(),
    node('Legend'),
    tooltip({ defaultIndex: 1 }),
    area(),
    bar({ ...pv, barSize: 20 }),
    // Recharts paints the dots of a line after all scatters. Here they follow the markup, so the order is chosen to agree.
    scatter({ data: undefined, dataKey: 'pv', fill: 'red' }),
    line({ dataKey: 'day', stroke: 'red' }),
  ),
  composedChart('point scale', {}, xAxis({ scale: 'point' }), yAxis(), area(), line({ dataKey: 'pv' })),
  composedChart('band scale without bars', {}, xAxis({ scale: 'band' }), yAxis(), area(), line({ dataKey: 'pv' })),
  composedChart(
    'stacks of both kinds',
    {},
    xAxis(),
    yAxis(),
    ...stackedAreas,
    bar({ stackId: 'b' }),
    bar({ ...pv, stackId: 'b' }),
  ),
  composedChart('vertical', { layout: 'vertical' }, ...vertical, area(), bar(pv), line({ stroke: 'red' })),
];

const labelPositions = [
  ...['top', 'bottom', 'left', 'right', 'center', 'middle', 'centerTop', 'centerBottom'],
  ...['inside', 'outside', 'insideTop', 'insideBottom', 'insideLeft', 'insideRight'],
  ...['insideTopLeft', 'insideTopRight', 'insideBottomLeft', 'insideBottomRight'],
];
const withErrors = data.map((entry, i) => ({ ...entry, error: i === 1 ? [20, 60] : i * 25 }));
const label = (props?: Record<string, unknown>) => node('Label', { value: 'A label', ...props });
const labels: Fixture[] = [
  lineChart(
    'labels of the plot area',
    {},
    xAxis(),
    yAxis(),
    line(),
    ...labelPositions.map((position) => label({ position, value: position })),
  ),
  lineChart(
    'titles of the axes',
    {},
    xAxis({ label: { value: 'Month', position: 'insideBottom', offset: 0 }, height: 50 }),
    yAxis({ label: { value: 'Visits', angle: -90, position: 'insideLeft' } }),
    line(),
  ),
  lineChart('titles as text', {}, xAxis({ label: 'Month' }), yAxis({ label: 'Visits' }), line()),
  lineChart(
    'titles as children',
    {},
    node('XAxis', { dataKey: 'name', height: 60 }, label({ position: 'bottom', offset: -20, fill: 'red' })),
    node('YAxis', {}, label()),
    line(),
  ),
  lineChart(
    'automatic size with titles',
    {},
    xAxis({ height: 'auto', label: 'Month' }),
    yAxis({ width: 'auto', label: { value: 'Visits', angle: -90 } }),
    line(),
  ),
  lineChart(
    'values',
    {},
    xAxis(),
    yAxis(),
    line({ label: true }),
    line({ dataKey: 'pv', label: { fill: 'red', fontSize: 20, position: 'top' } }),
  ),
  lineChart(
    'LabelList',
    {},
    xAxis(),
    yAxis(),
    node(
      'Line',
      { dataKey: 'uv', ...still },
      node('LabelList', { dataKey: 'name', position: 'top', offset: 12, id: 'names' }),
    ),
  ),
  ...['top', 'center', 'inside', 'insideTop'].map((position) =>
    barChart(
      `values at ${position}`,
      {},
      xAxis(),
      yAxis(),
      bar({ label: { position } }),
      bar({ ...pv, label: { position, fill: 'black' } }),
    ),
  ),
  barChart('values', {}, xAxis(), yAxis(), bar({ label: true })),
  barChart('values vertical', { layout: 'vertical' }, ...vertical, bar({ label: { position: 'right' } })),
  barChart(
    'values of stacks',
    {},
    xAxis(),
    yAxis(),
    bar({ stackId: 'a', label: true }),
    bar({ ...pv, stackId: 'a', label: { position: 'top' } }),
  ),
  barChart(
    'values of cut off bars',
    {},
    xAxis(),
    yAxis({ domain: [300, 500], allowDataOverflow: true }),
    bar({ label: true }),
  ),
  barChart(
    'names wrap to the width of the bars',
    { data: data.map((entry) => ({ ...entry, name: `${entry.name} long name here` })) },
    yAxis(),
    bar({}, node('LabelList', { dataKey: 'name', position: 'insideTop' })),
  ),
  areaChart('values', {}, xAxis(), yAxis(), area({ label: true })),
  scatterChart(
    'labels',
    {},
    ...numbers,
    scatter({}, node('LabelList', { dataKey: 'x' }), node('LabelList', { dataKey: 'y', position: 'right' })),
  ),
];

const references: Fixture[] = [
  lineChart(
    'reference lines',
    {},
    xAxis(),
    yAxis(),
    line(),
    node('ReferenceLine', { y: 250, label: 'Limit', stroke: 'red' }),
    node('ReferenceLine', { x: 'C', label: { value: 'C', position: 'top' }, strokeDasharray: '3 3' }),
  ),
  lineChart(
    'reference line across',
    {},
    xAxis(),
    yAxis(),
    line(),
    node('ReferenceLine', {
      segment: [
        { x: 'A', y: 100 },
        { x: 'D', y: 300 },
      ],
      stroke: 'red',
    }),
  ),
  ...['discard', 'hidden', 'visible', 'extendDomain'].map((ifOverflow) =>
    lineChart(
      `references with ifOverflow ${ifOverflow}`,
      {},
      xAxis(),
      yAxis(),
      line(),
      node('ReferenceLine', { y: 700, ifOverflow }),
      node('ReferenceArea', { y1: 300, y2: 650, ifOverflow }),
      node('ReferenceDot', { x: 'B', y: 600, ifOverflow }),
    ),
  ),
  barChart(
    'reference line at the start and the end of a band',
    {},
    xAxis(),
    yAxis(),
    bar(),
    node('ReferenceLine', { x: 'B', position: 'start' }),
    node('ReferenceLine', { x: 'B', position: 'end', stroke: 'red' }),
  ),
  barChart(
    'reference area',
    {},
    xAxis(),
    yAxis(),
    bar(),
    node('ReferenceArea', { x1: 'B', x2: 'C', label: 'Sale', fill: 'gold' }),
  ),
  lineChart(
    'reference areas',
    {},
    xAxis(),
    yAxis(),
    line(),
    node('ReferenceArea', { x1: 'B', x2: 'D', y1: 100, y2: 200, stroke: 'red', radius: 5 }),
    node('ReferenceArea', { x1: 'D', fillOpacity: 0.2 }),
  ),
  lineChart(
    'reference dot',
    {},
    xAxis(),
    yAxis(),
    line(),
    node('ReferenceDot', { x: 'C', y: 200, r: 14, fill: 'red' }, label({ position: 'top' })),
  ),
  lineChart(
    'references outside of the axes',
    {},
    xAxis(),
    yAxis(),
    line(),
    node('ReferenceLine', { x: 'Z' }),
    node('ReferenceDot', { x: 'Z', y: 1 }),
    node('ReferenceArea', {}),
  ),
  lineChart(
    'error bars',
    { data: withErrors },
    xAxis(),
    yAxis(),
    node('Line', { dataKey: 'uv', ...still }, node('ErrorBar', { dataKey: 'error', ...still })),
  ),
  barChart(
    'error bars',
    { data: withErrors },
    xAxis(),
    yAxis(),
    bar({}, node('ErrorBar', { dataKey: 'error', width: 9, stroke: 'red', strokeWidth: 2, ...still })),
  ),
  barChart(
    'error bars vertical',
    { data: withErrors, layout: 'vertical' },
    ...vertical,
    bar({}, node('ErrorBar', { dataKey: 'error', ...still })),
  ),
  barChart(
    'error bars that extend the axis',
    { data: data.map((entry) => ({ ...entry, error: 300 })) },
    xAxis(),
    yAxis(),
    bar({}, node('ErrorBar', { dataKey: 'error', ...still })),
  ),
  scatterChart(
    'error bars in both directions',
    {},
    ...numbers,
    scatter(
      { data: points.map((point) => ({ ...point, ex: 5, ey: [10, 30] })) },
      node('ErrorBar', { dataKey: 'ex', direction: 'x', ...still }),
      node('ErrorBar', { dataKey: 'ey', direction: 'y', ...still }),
    ),
  ),
];

const brush = (props?: Record<string, unknown>, ...children: FixtureNode[]) => node('Brush', props, ...children);
const brushes: Fixture[] = [
  lineChart('brush', { data: many }, xAxis(), yAxis(), line(), brush()),
  lineChart(
    'brush over a part of the data',
    { data: many },
    xAxis(),
    yAxis(),
    line(),
    brush({ startIndex: 10, endIndex: 25, dataKey: 'name', alwaysShowText: true }),
  ),
  lineChart(
    'brush with its own place and colours',
    {},
    xAxis(),
    yAxis(),
    node('Legend'),
    line(),
    brush({ x: 100, y: 20, width: 300, height: 25, travellerWidth: 12, stroke: 'navy', fill: '#eef', startIndex: 1 }),
  ),
  lineChart(
    'brush below an axis and a legend',
    { margin: { bottom: 30 } },
    xAxis(),
    yAxis(),
    node('Legend'),
    line(),
    brush({ height: 30 }),
  ),
  barChart('brush', { data: many }, xAxis(), yAxis(), bar({ stackId: 'a' }), brush({ startIndex: 5, endIndex: 20 })),
  lineChart(
    'brush with a small chart',
    { data: many },
    xAxis(),
    yAxis(),
    line(),
    brush({ startIndex: 5, endIndex: 20 }, node('LineChart', {}, line({ dot: false }))),
  ),
  areaChart(
    'brush with small areas',
    {},
    xAxis(),
    yAxis({ domain: [0, 2000] }),
    ...stackedAreas,
    brush(
      { endIndex: 3 }, // Its own stackId: Recharts would add the small stack to the one of the main chart.
      node('AreaChart', {}, area({ stackId: 'small' }), area({ ...pv, stackId: 'small' })),
    ),
  ),
];

export const fixtures: Fixture[] = [
  ...shapes,
  ...charts,
  ...bars,
  ...areas,
  ...scatters,
  ...composed,
  ...labels,
  ...references,
  ...brushes,
];
