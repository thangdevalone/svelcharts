import { lightTheme } from 'recharts';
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

type GridRoom = { width: number; height: number; offset: { top: number; left: number } };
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
    'calculated grid',
    {},
    node('CartesianGrid', {
      horizontalCoordinatesGenerator: (
        { yAxis, height, offset }: { yAxis?: { scale?: { map: (value: number) => number } } } & GridRoom,
        syncWithTicks: boolean,
      ) => [yAxis?.scale?.map(123) ?? 0, height / 2, offset.top + (syncWithTicks ? 0 : 7)],
      verticalCoordinatesGenerator: ({ width, offset }: GridRoom) => [offset.left + 20, width / 2],
      verticalFill: ['#eee', '#ddd'],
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

const slices = [
  { name: 'Group A', value: 400, other: 240 },
  { name: 'Group B', value: 300, other: 456, fill: 'gold' },
  { name: 'Group C', value: 300, other: 139 },
  { name: 'Group D', value: 20, other: 980, fill: 'teal', stroke: 'black' },
];
const oddSlices = [
  { name: 'zero', value: 0 },
  { name: 'text', value: 'many' },
  { name: 'some', value: 30 },
  { name: 'null', value: null },
  { name: 'missing' },
  { name: 'more', value: 50 },
];
const pie = (props?: Record<string, unknown>, ...children: FixtureNode[]) =>
  node('Pie', { dataKey: 'value', ...still, ...props }, ...children);
const pieChart = (name: string, props: Record<string, unknown>, ...children: FixtureNode[]): Fixture => ({
  name: `PieChart: ${name}`,
  root: node('PieChart', { width: 500, height: 300, ...props }, ...children),
});
const own = { data: slices };
const sectorLabelPositions = [
  'outside',
  'inside',
  'insideStart',
  'insideEnd',
  'end',
  'center',
  'centerTop',
  'centerBottom',
];

const pies: Fixture[] = [
  pieChart('data on the pie', {}, pie(own)),
  pieChart('data on the chart', own, pie()),
  pieChart('defaults of dataKey and nameKey', own, node('Pie', still), node('Legend')),
  pieChart('donut', {}, pie({ ...own, innerRadius: 60, outerRadius: 90, fill: 'tomato' })),
  pieChart('percentages', {}, pie({ ...own, innerRadius: '40%', outerRadius: '70%', cx: '30%', cy: '60%' })),
  pieChart('gaps', {}, pie({ ...own, innerRadius: 60, paddingAngle: 5 })),
  pieChart('round corners', {}, pie({ ...own, innerRadius: 60, cornerRadius: 10, paddingAngle: 2 })),
  pieChart('round corners as a percentage', {}, pie({ ...own, innerRadius: 60, cornerRadius: '40%' })),
  pieChart('round corners without a hole', {}, pie({ ...own, cornerRadius: 12 })),
  pieChart('half circle', {}, pie({ ...own, startAngle: 180, endAngle: 0, innerRadius: 50, paddingAngle: 3 })),
  pieChart('clockwise', {}, pie({ ...own, startAngle: 90, endAngle: -270 })),
  pieChart('part of a circle', {}, pie({ ...own, startAngle: 30, endAngle: 200, cy: '80%' })),
  pieChart('smallest angle', {}, pie({ ...own, minAngle: 20 })),
  pieChart('largest radius', {}, pie({ ...own, maxRadius: 60 })),
  pieChart(
    'every sector with its own radius',
    {},
    pie({ ...own, innerRadius: 20, outerRadius: (entry: { value: number }) => 40 + entry.value / 5 }),
  ),
  pieChart(
    'two rings',
    {},
    pie({ ...own, outerRadius: 50 }),
    pie({ ...own, dataKey: 'other', innerRadius: 60, outerRadius: 80, fill: 'navy' }),
  ),
  pieChart('one entry', {}, pie({ data: slices.slice(0, 1), innerRadius: 30, cornerRadius: 5, paddingAngle: 4 })),
  pieChart('odd values', {}, pie({ data: oddSlices, paddingAngle: 4, minAngle: 5 })),
  pieChart('nothing but zeros', {}, pie({ data: [{ name: 'a', value: 0 }] })),
  pieChart('no data', {}, pie({ data: [] })),
  pieChart('hidden', {}, pie({ ...own, hide: true })),
  pieChart('margins and a legend', { margin: { left: 100, top: 20 } }, node('Legend'), pie(own)),
  pieChart(
    'legend at the side',
    {},
    node('Legend', { layout: 'vertical', align: 'right', verticalAlign: 'middle' }),
    pie(own),
  ),
  pieChart(
    'strokes',
    {},
    pie({ ...own, stroke: 'none' }),
    pie({ ...own, outerRadius: 30, stroke: 'red', strokeWidth: 3, fillOpacity: 0.5 }),
  ),
  pieChart('labels', {}, pie({ ...own, label: true, outerRadius: 80 })),
  pieChart('labels without lines', {}, pie({ ...own, label: true, labelLine: false, outerRadius: 80 })),
  pieChart(
    'styled labels',
    {},
    pie({
      ...own,
      outerRadius: 80,
      label: { fill: 'red', fontSize: 20, offsetRadius: 35 },
      labelLine: { stroke: 'blue', strokeWidth: 2, strokeDasharray: '2 2' },
    }),
  ),
  pieChart('labels of odd values', {}, pie({ data: oddSlices, label: true, outerRadius: 80 })),
  ...sectorLabelPositions.flatMap((position) => [
    pieChart(`label list ${position}`, {}, pie({ ...own, innerRadius: 40 }, node('LabelList', { position }))),
    pieChart(
      `label ${position}`,
      {},
      pie({ ...own, innerRadius: 40 }, node('Label', { value: 'Total', position, offset: 9 })),
    ),
    // Recharts ignores the zIndex of labels along the arc, so nothing may be in front of this one.
    pieChart(`chart label ${position}`, {}, node('Label', { value: 'Chart', position })),
  ]),
  pieChart(
    'label list of names',
    {},
    pie(own, node('LabelList', { dataKey: 'name', position: 'insideStart', fill: 'white', stroke: 'none' })),
  ),
  pieChart('label with a position', {}, pie({ ...own, label: { position: 'inside', fill: 'white' } })),
  pieChart(
    'clockwise labels along the arc',
    {},
    pie(
      { ...own, startAngle: 90, endAngle: -270, innerRadius: 40 },
      node('LabelList', { position: 'insideStart' }),
      node('LabelList', { position: 'insideEnd', dataKey: 'name' }),
    ),
  ),
  pieChart(
    'active sector',
    {},
    pie({ ...own, activeShape: { fill: 'red', outerRadius: 130 } }),
    node('Tooltip', { defaultIndex: 1 }),
  ),
  pieChart(
    'active sector of two pies',
    {},
    pie({ ...own, outerRadius: 40, activeShape: { fill: 'red' } }),
    pie({ ...own, innerRadius: 60, activeShape: { fill: 'red' } }),
    node('Tooltip', { defaultIndex: 2 }),
  ),
];

const slice = { cx: 150, cy: 100, innerRadius: 40, outerRadius: 90, startAngle: 20, endAngle: 130, fill: 'tomato' };
const roundShapes: Fixture[] = [
  ...Object.entries({
    plain: {},
    clockwise: { startAngle: 130, endAngle: 20 },
    'without a hole': { innerRadius: 0 },
    'full circle': { startAngle: 0, endAngle: 360, cornerRadius: 5 },
    'more than a circle': { startAngle: 0, endAngle: 500 },
    'large angle': { endAngle: 300, cornerRadius: 8 },
    'round corners': { cornerRadius: 12 },
    'round corners as a percentage': { cornerRadius: '20%' },
    'corners larger than the ring': { cornerRadius: 80 },
    'narrow with round corners': { cornerRadius: 12, endAngle: 26 },
    'narrow with forced corners': { cornerRadius: 12, endAngle: 26, forceCornerRadius: true },
    'external corners': { cornerRadius: 8, cornerIsExternal: true },
    'external corners without a hole': { cornerRadius: 8, cornerIsExternal: true, innerRadius: 0 },
    'without an angle': { endAngle: 20 },
    'inside out': { innerRadius: 95 },
  }).map(([name, props]) => ({ name: `Sector: ${name}`, root: surface(node('Sector', { ...slice, ...props })) })),
  ...[true, false].flatMap((connectNulls) =>
    [false, true].map((isRange) => ({
      name: `Polygon${isRange ? ' with a base line' : ''}, ${connectNulls ? 'connected' : 'with gaps'}`,
      root: surface(
        node('Polygon', {
          points: [
            { x: 10, y: 10 },
            { x: 100, y: 20 },
            { x: null, y: 30 },
            { x: 90, y: 90 },
            { x: 20, y: 80 },
          ],
          baseLinePoints: isRange
            ? [
                { x: 30, y: 30 },
                { x: 80, y: 30 },
                { x: 70, y: 70 },
              ]
            : undefined,
          connectNulls,
          fill: 'gold',
          stroke: 'black',
        }),
      ),
    })),
  ),
  {
    name: 'Polygon without gaps',
    root: surface(
      node('Polygon', {
        points: [
          { x: 10, y: 10 },
          { x: 100, y: 20 },
          { x: 90, y: 90 },
        ],
        fill: 'gold',
      }),
      node('Polygon', { points: [] }),
    ),
  },
];

const subjects = [
  { subject: 'Math', a: 120, b: 110, range: [20, 80] },
  { subject: 'Chinese', a: 98, b: 130, range: [50, 90] },
  { subject: 'English', a: 86, b: 130, range: [10, 60] },
  { subject: 'Geography', a: 99, b: 100, range: [30, 120] },
  { subject: 'Physics', a: 85, b: 90, range: [0, 50] },
  { subject: 'History', a: 65, b: 85, range: [40, 70] },
];
const radar = (props?: Record<string, unknown>, ...children: FixtureNode[]) =>
  node('Radar', { dataKey: 'a', fill: '#8884d8', fillOpacity: 0.6, stroke: 'navy', ...still, ...props }, ...children);
const angleAxis = (props?: Record<string, unknown>) => node('PolarAngleAxis', { dataKey: 'subject', ...props });
const radiusAxis = (props?: Record<string, unknown>, ...children: FixtureNode[]) =>
  node('PolarRadiusAxis', props, ...children);
const radarChart = (name: string, props: Record<string, unknown>, ...children: FixtureNode[]): Fixture => ({
  name: `RadarChart: ${name}`,
  root: node('RadarChart', { width: 500, height: 300, data: subjects, ...props }, ...children),
});

const radars: Fixture[] = [
  radarChart('typical', {}, node('PolarGrid'), angleAxis(), radiusAxis(), radar()),
  radarChart('nothing but a radar', {}, radar()),
  radarChart('grid without axes', {}, node('PolarGrid'), radar()),
  radarChart(
    'two radars and a legend',
    {},
    node('PolarGrid'),
    angleAxis(),
    radar(),
    radar({ dataKey: 'b', stroke: 'red', fill: 'none', name: 'B' }),
    node('Legend'),
  ),
  radarChart(
    'round grid',
    {},
    node('PolarGrid', { gridType: 'circle', fill: '#eee', fillOpacity: 0.3 }),
    angleAxis({ axisLineType: 'circle', stroke: 'red' }),
    radar(),
  ),
  radarChart(
    'filled polygon grid',
    {},
    node('PolarGrid', { fill: '#eee', stroke: 'green', strokeDasharray: '3 3', radialLines: false }),
    radar(),
  ),
  radarChart(
    'own grid lines',
    {},
    node('PolarGrid', { polarAngles: [0, 45, 200], polarRadius: [20, '50%', 90] }),
    radar(),
  ),
  radarChart(
    'radius axis at an angle',
    {},
    node('PolarGrid'),
    angleAxis(),
    radiusAxis({ angle: 30, domain: [0, 150], tickCount: 4, stroke: 'red' }),
    radar(),
  ),
  ...['left', 'middle'].map((orientation) =>
    radarChart(
      `radius axis with labels ${orientation}`,
      {},
      radiusAxis({
        angle: 90,
        orientation,
        tick: { fill: 'teal', fontSize: 9 },
        axisLine: { stroke: 'red', strokeWidth: 2 },
      }),
      radar(),
    ),
  ),
  radarChart(
    'radius axis without labels or line',
    {},
    radiusAxis({ tick: false }),
    radiusAxis({ radiusAxisId: 'b', axisLine: false }),
    radar(),
  ),
  radarChart(
    'radius axis with a label',
    {},
    radiusAxis({ angle: 60, label: 'Points' }, node('Label', { value: 'outside', position: 'outside' })),
    radar(),
  ),
  radarChart('reversed radius axis', {}, node('PolarGrid'), radiusAxis({ reversed: true }), radar()),
  radarChart('reversed angle axis', {}, node('PolarGrid'), angleAxis({ reversed: true }), radar()),
  radarChart(
    'labels inside',
    {},
    angleAxis({ orientation: 'inner', tickSize: 15, stroke: 'navy', tickLine: { stroke: 'red' } }),
    radar(),
  ),
  radarChart(
    'styled angle axis',
    {},
    angleAxis({
      tick: { fill: 'red', fontSize: 9 },
      tickLine: false,
      axisLine: { stroke: 'blue', strokeWidth: 3 },
      tickFormatter: (value: string) => value.slice(0, 3),
    }),
    radar(),
  ),
  radarChart(
    'angle axis without labels and line',
    {},
    angleAxis({ tick: false, axisLine: false, stroke: 'red' }),
    radar(),
  ),
  radarChart(
    'center and radii',
    { cx: '30%', cy: 120, innerRadius: 20, outerRadius: 90 },
    node('PolarGrid'),
    angleAxis(),
    radiusAxis(),
    radar(),
  ),
  radarChart('other angles', { startAngle: 0, endAngle: 360 }, node('PolarGrid'), angleAxis(), radar()),
  radarChart('half a circle', { startAngle: 180, endAngle: 0 }, node('PolarGrid'), angleAxis(), radiusAxis(), radar()),
  radarChart('dots', {}, radar({ dot: true }), radar({ dataKey: 'b', dot: { r: 6, fill: 'red', fillOpacity: 0.4 } })),
  radarChart('dots as symbols', {}, radar({ dot: 'star' }), node('Legend')),
  radarChart(
    'labels at the points',
    {},
    radar({ label: true }),
    radar({ dataKey: 'b' }, node('LabelList', { dataKey: 'subject', position: 'top' })),
  ),
  radarChart('ranges', {}, node('PolarGrid'), radiusAxis(), radar({ dataKey: 'range' })),
  radarChart('ranges without a stroke', {}, radar({ dataKey: 'range', stroke: 'none' })),
  radarChart(
    'gaps',
    { data: [...subjects.slice(0, 3), { subject: 'Gap' }, ...subjects.slice(3)] },
    node('PolarGrid'),
    angleAxis(),
    radar({ dot: true }),
  ),
  radarChart('gaps connected', { data: [{ subject: 'Gap', a: null }, ...subjects] }, radar({ connectNulls: true })),
  radarChart(
    'negative values',
    { data: subjects.map((entry, i) => ({ ...entry, a: entry.a - i * 40 })) },
    node('PolarGrid'),
    radiusAxis(),
    radar(),
  ),
  radarChart('one point', { data: subjects.slice(0, 1) }, node('PolarGrid'), angleAxis(), radar({ dot: true })),
  radarChart('no data', { data: [] }, node('PolarGrid'), angleAxis(), radiusAxis(), radar()),
  radarChart(
    'hidden',
    {},
    node('PolarGrid'),
    radiusAxis(),
    radar({ hide: true }),
    radar({ dataKey: 'b' }),
    node('Legend'),
  ),
  radarChart(
    'numeric angle axis',
    { data: subjects.map((entry, i) => ({ ...entry, at: i * 10 })) },
    node('PolarGrid'),
    angleAxis({ dataKey: 'at', type: 'number', domain: [0, 60] }),
    radar(),
  ),
  radarChart('own ticks', {}, node('PolarGrid'), radiusAxis({ ticks: [0, 30, 100], domain: [0, 100] }), radar()),
  radarChart('dataKey of the axis', {}, radiusAxis({ dataKey: 'b' }), radar({ dataKey: undefined })),
  radarChart(
    'several axes',
    {},
    node('PolarGrid', { radiusAxisId: 'b' }),
    radiusAxis(),
    radiusAxis({ radiusAxisId: 'b', angle: 90, domain: [0, 200] }),
    radar(),
    radar({ dataKey: 'b', radiusAxisId: 'b' }),
  ),
  radarChart('tooltip', {}, node('PolarGrid'), angleAxis(), radar({ dot: true }), node('Tooltip', { defaultIndex: 2 })),
  radarChart(
    'styled cursor',
    {},
    radar(),
    node('Tooltip', { defaultIndex: 1, cursor: { stroke: 'red', strokeWidth: 3 } }),
  ),
  radarChart(
    'radial layout',
    { layout: 'radial' },
    node('PolarGrid'),
    angleAxis({ dataKey: undefined }),
    radiusAxis({ dataKey: 'subject' }),
    radar(),
  ),
];

const radialBar = (props?: Record<string, unknown>, ...children: FixtureNode[]) =>
  node('RadialBar', { dataKey: 'a', fill: 'teal', ...still, ...props }, ...children);
const radialBarChart = (name: string, props: Record<string, unknown>, ...children: FixtureNode[]): Fixture => ({
  name: `RadialBarChart: ${name}`,
  root: node('RadialBarChart', { width: 500, height: 300, data: subjects, ...props }, ...children),
});
const named = subjects.map((entry, i) => ({ ...entry, name: entry.subject, fill: ['red', 'gold', undefined][i % 3] }));

const radialBars: Fixture[] = [
  radialBarChart('nothing but bars', {}, radialBar()),
  radialBarChart(
    'typical',
    { data: named, innerRadius: '10%', outerRadius: '80%', barSize: 10 },
    radialBar({ background: true, label: { position: 'insideStart', fill: '#fff' } }),
    node('Legend'),
  ),
  radialBarChart(
    'half circle',
    { startAngle: 180, endAngle: 0, innerRadius: 30 },
    radialBar({ background: { fill: '#ccf', stroke: 'navy' } }),
  ),
  radialBarChart('clockwise', { startAngle: 90, endAngle: -270 }, radialBar({ background: true })),
  radialBarChart('round corners', { innerRadius: 30 }, radialBar({ cornerRadius: 10, background: true })),
  radialBarChart('round corners as text', { innerRadius: 30 }, radialBar({ cornerRadius: '6' })),
  radialBarChart(
    'external and forced corners',
    { innerRadius: 30, data: [{ a: 1 }, { a: 50 }, { a: 100 }] },
    radialBar({ cornerRadius: 9, forceCornerRadius: true }),
    radialBar({ cornerRadius: 9, cornerIsExternal: true }),
  ),
  radialBarChart('two bars', { innerRadius: 20 }, radialBar(), radialBar({ dataKey: 'b', fill: 'orange' })),
  radialBarChart(
    'stacked bars',
    { innerRadius: 20 },
    radialBar({ stackId: 's' }),
    radialBar({ dataKey: 'b', fill: 'orange', stackId: 's' }),
  ),
  radialBarChart(
    'expanded stack',
    { innerRadius: 20, stackOffset: 'expand' },
    radialBar({ stackId: 's' }),
    radialBar({ dataKey: 'b', fill: 'orange', stackId: 's' }),
  ),
  radialBarChart(
    'sizes and gaps',
    { barGap: 1, barCategoryGap: '30%', maxBarSize: 8 },
    radialBar(),
    radialBar({ dataKey: 'b', maxBarSize: 4 }),
  ),
  radialBarChart('bar size', { innerRadius: 40 }, radialBar({ barSize: 5 })),
  radialBarChart(
    'axes and grid',
    { innerRadius: 30 },
    node('PolarGrid', { gridType: 'circle' }),
    node('PolarAngleAxis', { type: 'number', domain: [0, 200], stroke: 'red', axisLineType: 'circle' }),
    radiusAxis({ type: 'category', dataKey: 'subject', angle: 90 }),
    radialBar(),
  ),
  radialBarChart('ranges', {}, radialBar({ dataKey: 'range' })),
  radialBarChart(
    'smallest sizes',
    { data: [{ a: 0 }, { a: 1 }, { a: 100 }] },
    radialBar({ minPointSize: 10 }),
    radialBar({ minAngle: 20 }),
  ),
  radialBarChart(
    'odd values',
    { data: [{ a: null }, {}, { a: 'x' }, { a: 5 }, { a: -5 }] },
    radialBar({ background: true }),
  ),
  radialBarChart('no data', { data: [] }, radialBar(), node('Legend')),
  radialBarChart('hidden', { data: named }, radialBar({ hide: true }), radialBar({ dataKey: 'b' })),
  radialBarChart(
    'labels',
    { innerRadius: 40 },
    radialBar(
      {},
      node('LabelList', { position: 'end' }),
      node('LabelList', { dataKey: 'subject', position: 'insideEnd' }),
    ),
  ),
  radialBarChart(
    'label in the middle',
    { innerRadius: 40 },
    radialBar({ label: true }),
    node('Label', { value: 'Total', position: 'center' }),
  ),
  radialBarChart(
    'centric layout',
    { layout: 'centric', innerRadius: 20 },
    node('PolarGrid', { gridType: 'circle' }),
    angleAxis(),
    radialBar(),
    radialBar({ dataKey: 'b', fill: 'orange', cornerRadius: 5 }),
  ),
  radialBarChart(
    'stacked centric layout',
    { layout: 'centric' },
    angleAxis(),
    radialBar({ stackId: 's' }),
    radialBar({ dataKey: 'b', fill: 'orange', stackId: 's' }),
  ),
  radialBarChart('tooltip', { innerRadius: 20 }, radialBar(), node('Tooltip', { defaultIndex: 2 })),
  radialBarChart(
    'active bar',
    { innerRadius: 20 },
    radialBar({ activeShape: { fill: 'red' } }),
    node('Tooltip', { defaultIndex: 2, cursor: { stroke: 'blue' } }),
  ),
];

const steps = [
  { name: 'Sent', value: 4567, fill: 'navy' },
  { name: 'Viewed', value: 2000 },
  { name: 'Clicked', value: 1400, fill: 'gold', stroke: 'black' },
  { name: 'Bought', value: 300 },
];
const funnel = (props?: Record<string, unknown>, ...children: FixtureNode[]) =>
  node('Funnel', { dataKey: 'value', ...still, ...props }, ...children);
const funnelChart = (name: string, props: Record<string, unknown>, ...children: FixtureNode[]): Fixture => ({
  name: `FunnelChart: ${name}`,
  root: node('FunnelChart', { width: 500, height: 300, ...props }, ...children),
});

const funnels: Fixture[] = [
  {
    name: 'Trapezoid',
    root: surface(
      node('Trapezoid', { x: 10, y: 10, upperWidth: 90, lowerWidth: 40, height: 60, fill: 'gold', stroke: 'red' }),
      node('Trapezoid', { x: 150, y: 10, upperWidth: 0, lowerWidth: 40, height: 60 }),
      node('Trapezoid', { x: 10, y: 10, upperWidth: 0, lowerWidth: 0, height: 60 }),
      node('Trapezoid', { x: 10, y: 10, upperWidth: 10, height: 0 }),
    ),
  },
  funnelChart('data on the funnel', {}, funnel({ data: steps })),
  funnelChart('data on the chart', { data: steps }, funnel({ fill: 'tomato', stroke: 'none' })),
  funnelChart('rectangle at the end', { data: steps }, funnel({ lastShapeType: 'rectangle' })),
  funnelChart('reversed', { data: steps }, funnel({ reversed: true, label: true })),
  ...[200, '50%'].map((width) => funnelChart(`width ${width}`, { data: steps }, funnel({ width }))),
  funnelChart('margins and a legend', { data: steps, margin: { left: 80, top: 20 } }, funnel(), node('Legend')),
  funnelChart('names as labels', { data: steps }, funnel({ label: true })),
  ...['right', 'left', 'inside', 'insideTopRight', 'top', 'bottom', 'center'].map((position) =>
    funnelChart(
      `labels ${position}`,
      { data: steps, margin: { left: 90, right: 90 } },
      funnel({}, node('LabelList', { position, dataKey: 'name', fill: 'black', stroke: 'none' })),
    ),
  ),
  funnelChart('one step', { data: steps.slice(0, 1) }, funnel()),
  funnelChart('no data', { data: [] }, funnel()),
  funnelChart('nothing but zeros', { data: [{ value: 0 }, { value: 0 }] }, funnel()),
  funnelChart('odd values', { data: [{ value: 9 }, { value: null }, {}, { value: 'x' }, { value: 5 }] }, funnel()),
  funnelChart('hidden', { data: steps }, funnel({ hide: true })),
  funnelChart(
    'active step',
    { data: steps },
    funnel({ activeShape: { fill: 'red' } }),
    node('Tooltip', { defaultIndex: 1 }),
  ),
];

const tree = [
  {
    name: 'axis',
    children: [
      { name: 'Axes', size: 1302 },
      { name: 'Axis', size: 24593 },
      { name: 'Grid', size: 652 },
    ],
  },
  {
    name: 'controls',
    children: [
      { name: 'Tooltip', size: 8435, fill: 'pink' },
      { name: 'Zoom', size: 9956 },
    ],
  },
  { name: 'data', size: 20544 },
  {
    name: 'deep',
    children: [
      {
        name: 'deeper',
        children: [
          { name: 'deepest', size: 7000 },
          { name: 'other', size: 900 },
        ],
      },
    ],
  },
  { name: 'nothing', size: 0 },
];
const treemap = (name: string, props: Record<string, unknown>, ...children: FixtureNode[]): Fixture => ({
  name: `Treemap: ${name}`,
  root: node('Treemap', { width: 500, height: 300, data: tree, dataKey: 'size', ...still, ...props }, ...children),
});

const treemaps: Fixture[] = [
  treemap('typical', {}),
  // Not a stroke: in Recharts the labels inherit it.
  treemap('colours', { fill: 'teal' }),
  treemap('own palette', { colorPanel: ['red', 'green'] }),
  treemap('square tiles', { aspectRatio: 1 }),
  treemap('flat tiles', { aspectRatio: 4 }),
  treemap('gaps', { nodeGap: 4, nodeInset: 6 }),
  treemap('one level at a time', { type: 'nest' }),
  treemap('own labels', { label: { position: 'insideTopLeft', fill: 'white', fontSize: 9 } }),
  treemap('labels inside', { label: false }, node('LabelList', { position: 'center', dataKey: 'size' })),
  treemap('one level', {
    data: [
      { name: 'a', value: 3 },
      { name: 'b', value: 9 },
    ],
    dataKey: undefined,
  }),
  treemap('names by another key', {
    data: [
      { title: 'A', size: 3 },
      { title: 'B', size: 9 },
    ],
    nameKey: 'title',
  }),
  treemap('no data', { data: [] }),
  treemap('odd values', {
    data: [{ name: 'a', size: -3 }, { name: 'b', size: 'x' }, { name: 'c' }, { name: 'd', size: 5 }],
  }),
];

const flows = {
  nodes: [
    { name: 'Visit' },
    { name: 'Favourite', fill: 'gold' },
    { name: 'Click' },
    { name: 'Detail' },
    { name: 'Lost', stroke: 'red' },
  ],
  links: [
    { source: 0, target: 1, value: 3728 },
    { source: 0, target: 2, value: 3541, stroke: 'teal', strokeOpacity: 0.6 },
    { source: 2, target: 3, value: 2925 },
    { source: 3, target: 4, value: 1413 },
    { source: 1, target: 4, value: 800 },
  ],
};
const sankey = (name: string, props: Record<string, unknown>, ...children: FixtureNode[]): Fixture => ({
  name: `Sankey: ${name}`,
  root: node('Sankey', { width: 500, height: 300, data: flows, ...props }, ...children),
});

const sankeys: Fixture[] = [
  sankey('typical', {}),
  sankey('sizes', { nodeWidth: 30, nodePadding: 50, linkCurvature: 0.2, iterations: 5, margin: { left: 40, top: 30 } }),
  sankey('to the left and top', { align: 'left', verticalAlign: 'top', sort: false }),
  sankey('attributes', {
    node: { fill: 'navy', stroke: 'black', strokeWidth: 2 },
    link: { stroke: 'orange', strokeDasharray: '4 2' },
  }),
  sankey('labels', { label: true }),
  sankey('label list', {}, node('LabelList', { position: 'right', fill: 'black' })),
  sankey('a circle', { data: { nodes: flows.nodes, links: [...flows.links, { source: 3, target: 2, value: 100 }] } }),
  sankey('zeros', { data: { nodes: flows.nodes, links: flows.links.map((link) => ({ ...link, value: 0 })) } }),
  sankey('one link', { data: { nodes: flows.nodes.slice(0, 2), links: flows.links.slice(0, 1) } }),
];

const rings = {
  name: 'all',
  value: 100,
  children: [
    {
      name: 'A',
      value: 50,
      fill: 'tomato',
      children: [
        { name: 'A1', value: 20 },
        {
          name: 'A2',
          value: 25,
          fill: 'gold',
          stroke: 'black',
          strokeWidth: 4,
          children: [{ name: 'A2a', value: 10 }],
        },
      ],
    },
    { name: 'B', value: 30, children: [{ name: 'B1', value: 30 }] },
    { name: 'C', value: 10 },
  ],
};
const sunburst = (name: string, props: Record<string, unknown>, ...children: FixtureNode[]): Fixture => ({
  name: `SunburstChart: ${name}`,
  root: node('SunburstChart', { width: 400, height: 300, data: rings, ...props }, ...children),
});

const sunbursts: Fixture[] = [
  sunburst('typical', {}),
  sunburst('radii', { innerRadius: 20, outerRadius: 100, ringPadding: 8, padding: 1, cx: 150, cy: 120 }),
  sunburst('half a circle', { startAngle: 180, endAngle: 0, cy: 250, outerRadius: 200 }),
  sunburst('colours', { fill: 'navy', stroke: 'gold' }),
  sunburst('text', { textOptions: { fontSize: 20, fill: 'red' } }),
  sunburst('without labels', { label: false }),
  sunburst('names as labels', { label: { dataKey: 'name', position: 'insideStart' } }),
  sunburst('no children', { data: { name: 'all', value: 1 } }),
];

const cells = [{ fill: 'red' }, {}, { fill: 'gold', stroke: 'black', strokeWidth: 3 }, { fill: 'teal' }].map((props) =>
  node('Cell', props),
);
const withCells: Fixture[] = [
  barChart('cells', {}, xAxis(), bar({ fill: 'grey' }, ...cells), node('Legend')),
  scatterChart('cells', {}, ...numbers, scatter({}, ...cells)),
  pieChart('cells', own, pie({ label: true }, ...cells), node('Legend')),
  pieChart('nothing but cells', {}, pie({}, ...[1, 2].map((value) => node('Cell', { value, name: 'x', fill: 'red' })))),
  funnelChart('cells', { data: steps }, funnel({}, ...cells), node('Legend')),
  radialBarChart('cells', {}, radialBar({}, ...cells)),
];

const boxed = { background: true };
const strong = {
  background: { fill: 'gold', stroke: 'black', strokeWidth: 2, rx: 0, padding: { x: 8 }, fillOpacity: 0.7 },
};
const labelBackgrounds: Fixture[] = [
  barChart('label backgrounds', {}, xAxis(), bar({ label: { position: 'top', ...boxed } })),
  barChart(
    'label backgrounds in a list',
    {},
    xAxis({ label: { value: 'axis', position: 'insideBottomRight', ...strong } }),
    bar({ fill: 'teal' }, node('LabelList', { dataKey: 'name', position: 'inside', ...strong })),
  ),
  barChart(
    'label backgrounds that lean and break',
    {},
    bar({ fill: 'teal' }, node('LabelList', { position: 'center', angle: -45, ...boxed })),
    node('ReferenceLine', { y: 200 }, node('Label', { value: 'two words', width: 30, ...strong })),
  ),
  barChart('label backgrounds in a layer', {}, bar({}, node('LabelList', { zIndex: 500, ...strong }))),
  pieChart('label backgrounds', own, pie({}, node('LabelList', { position: 'outside', ...strong }))),
  radialBarChart('label backgrounds', {}, radialBar({ label: { position: 'insideStart', ...boxed } })),
  radialBarChart('label backgrounds in a list', {}, radialBar({}, node('LabelList', { position: 'end', ...strong }))),
];
const lightItems = lightTheme.graphicalItems!;
const withTheme = (name: string, theme: object, root: FixtureNode): Fixture => ({
  name: `theme with ${name}`,
  root: node('RechartsThemeProvider', { value: { ...lightTheme, ...theme } }, root),
});
const labelsOfTheme = {
  label: { background: { fill: 'gold' } },
  graphicalItems: lightItems.map((item) => ({ ...item, label: { background: { padding: 3, stroke: 'red' } } })),
};
const stripes = { $fill: 'diagonal' };
const dots = { $fill: 'dots', color: 'teal' };
const fade = { $fill: 'fadeDown', color: 'crimson' };
const filledData = data.map((entry, i) =>
  i === 1 ? { ...entry, fill: fade } : i === 2 ? { ...entry, fill: 'gold' } : entry,
);
const filledSteps = steps.map((entry, i) => (i === 1 ? { ...entry, fill: { $fill: 'star', color: 'navy' } } : entry));
const filledSubjects = subjects.map((entry, i) => (i === 1 ? { ...entry, fill: fade } : entry));
const legend = node('Legend');
const fills: Fixture[] = [
  barChart('gradient', {}, xAxis(), bar({ fill: fade }), bar({ dataKey: 'pv', fill: stripes }), legend),
  barChart('fills in the data', { data: filledData }, bar({ fill: 'teal', label: true }), legend),
  barChart('fills in the data of a striped series', { data: filledData }, bar({ fill: { ...stripes, color: 'teal' } })),
  areaChart('gradient', {}, area({ fill: fade }), legend),
  areaChart('pattern with its own icon', {}, area({ fill: stripes, legendType: 'rect' }), legend),
  scatterChart('pattern', {}, ...numbers, scatter({ fill: { $fill: 'dots', color: 'teal' } }), legend),
  pieChart('gradient', own, pie({ fill: fade }), legend),
  pieChart('fills in the data', {}, pie({ data: filledSteps, label: true }), legend),
  radarChart('pattern', {}, radar({ fill: { $fill: 'crosshatch', color: 'teal' } }), legend),
  radialBarChart('gradient', {}, radialBar({ fill: fade }), legend),
  radialBarChart('fills in the data', { data: filledSubjects }, radialBar({ label: true }), legend),
  funnelChart('fills in the data', { data: filledSteps }, funnel({}), legend),
  funnelChart('pattern', { data: steps }, funnel({ fill: { $fill: 'wye', color: 'teal' } }), legend),
  lineChart('dots with fills', {}, line({ fill: fade }), line({ dataKey: 'pv', dot: { r: 8, fill: dots } }), legend),
  lineChart('symbols with fills', {}, line({ dot: { r: 8, symbol: 'diamond', fill: dots } })),
  lineChart(
    'active dot with a fill',
    {},
    line({ activeDot: { r: 9, fill: dots } }),
    node('Tooltip', { ...still, defaultIndex: 1 }),
  ),
  lineChart(
    'references with fills',
    {},
    xAxis(),
    yAxis(),
    line(),
    node('ReferenceArea', { x1: 'B', x2: 'C', fill: fade }),
    node('ReferenceArea', { y1: 100, y2: 110, fill: stripes }),
    node('ReferenceDot', { x: 'D', y: 100, fill: dots }),
  ),
  lineChart(
    'grid with fills',
    {},
    node('CartesianGrid', { fill: dots, horizontalFill: [fade, 'gold'], verticalFill: ['none', dots, fade] }),
    yAxis(),
    line(),
  ),
  lineChart('grid with a fill without a colour', {}, node('CartesianGrid', { fill: stripes }), line()),
  lineChart('brush with a fill', {}, line(), brush({ fill: dots })),
  radarChart('grid with a fill', {}, node('PolarGrid', { fill: fade, fillOpacity: 0.3 }), angleAxis(), radar({})),
  radarChart('round grid with a fill', {}, node('PolarGrid', { fill: dots, gridType: 'circle' }), radar({})),
  treemap('pattern', { fill: dots }),
  treemap('pattern without a colour', { fill: stripes }),
  treemap('fills in the data', {
    fill: dots,
    data: [
      { name: 'a', size: 3, fill: fade },
      { name: 'b', size: 9, fill: 'gold' },
      { name: 'c', size: 5 },
    ],
  }),
  sankey('fills in the data', {
    data: { nodes: flows.nodes.map((entry, i) => ({ ...entry, fill: [fade, 'gold'][i] })), links: flows.links },
  }),
  sunburst('pattern', { fill: dots }),
  sunburst('fills in the data', {
    fill: { ...stripes, color: 'teal' },
    data: {
      name: 'all',
      value: 17,
      children: [
        { name: 'a', value: 3, fill: fade, children: [{ name: 'a1', value: 1 }] },
        { name: 'b', value: 9, fill: 'gold' },
        { name: 'c', value: 5 },
      ],
    },
  }),
];

const fillsOfTheme = {
  graphicalItems: lightItems.map((item, i) => ({
    ...item,
    fill: { $fill: ['diagonal', 'fadeUp', 'triangle'][i % 3], color: item.stroke },
  })),
};
const inThemes: Fixture[] = [
  // Not in a theme, where Recharts loses the colour of a `node` with a pattern. Neither does it use one that is named.
  sankey('pattern', { node: { fill: stripes }, label: true }),
  ...[
    barChart('', { data: filledData }, bar({}), bar({ dataKey: 'pv', fill: 'red' }), node('Legend')),
    areaChart('', {}, area({}), node('Legend')),
    lineChart('', {}, line({}), node('Legend')),
    scatterChart('', {}, ...numbers, scatter({}), node('Legend')),
    pieChart('', {}, pie({ data: filledSteps, label: true }), node('Legend')),
    radarChart('', {}, radar({}), node('Legend')),
    radialBarChart('', {}, radialBar({}), node('Legend')),
    funnelChart('', { data: filledSteps }, funnel({}), node('Legend')),
  ].map(({ root }) => withTheme(`fills: ${root.type}`, fillsOfTheme, root)),
  ...[
    treemap('', {}),
    treemap('', { data: filledSteps, dataKey: 'value' }),
    sankey('', {}),
    sankey('', { node: { stroke: 'black' } }),
    sunburst('', {}),
    sunburst('', { stroke: 'black' }),
  ].map(({ root }, i) => withTheme(`fills: ${root.type} ${i}`, fillsOfTheme, root)),
  withTheme(
    'fills of the smaller parts',
    { grid: { fill: stripes, stroke: 'grey' }, reference: { fill: fade }, brush: { fill: dots, stroke: 'navy' } },
    lineChart(
      '',
      {},
      node('CartesianGrid'),
      xAxis(),
      yAxis(),
      line(),
      node('ReferenceArea', { x1: 'B', x2: 'C' }),
      node('ReferenceDot', { x: 'D', y: 100 }),
      node('ReferenceDot', { x: 'A', y: 100, fill: 'red' }),
      brush(),
    ).root,
  ),
  withTheme('fill of a round grid', { grid: { fill: fade } }, radarChart('', {}, node('PolarGrid'), radar({})).root),
  withTheme(
    'label backgrounds',
    labelsOfTheme,
    barChart(
      '',
      {},
      xAxis({ label: 'axis' }),
      bar({ label: { position: 'inside' } }),
      bar({ dataKey: 'pv', label: { background: false } }),
      node('ReferenceLine', { y: 200, label: { value: 'limit', background: { rx: 1 } } }),
    ).root,
  ),
];

const untouched: Fixture[] = [
  ...shapes,
  ...charts,
  ...bars,
  ...areas,
  ...scatters,
  ...composed,
  ...labels,
  ...references,
  ...brushes,
  ...roundShapes,
  ...pies,
  ...radars,
  ...radialBars,
  ...funnels,
  ...treemaps,
  ...sankeys,
  ...sunbursts,
  ...withCells,
  ...labelBackgrounds,
  ...fills,
];

/**
 * Every chart once more in a theme. Except for a pie that has nothing but cells: there, Recharts takes its own default
 * stroke for one that the user has set.
 */
const themed = untouched
  .filter(({ name, root }) => root.type !== 'Surface' && name !== 'PieChart: nothing but cells')
  .map(({ name, root }): Fixture => ({
    name: `themed ${name}`,
    root: node('RechartsThemeProvider', { value: lightTheme }, root),
  }));

export const fixtures: Fixture[] = [...untouched, ...themed, ...inThemes];
