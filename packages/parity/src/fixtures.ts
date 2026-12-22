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

export const fixtures: Fixture[] = [...shapes, ...charts];
