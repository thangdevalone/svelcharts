import { node, type Fixture } from './fixture.js';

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
  { name: 'A', uv: 400, pv: 240 },
  { name: 'B', uv: 300, pv: 139 },
  { name: 'C', uv: 200, pv: 980 },
  { name: 'D', uv: 278, pv: 390 },
  { name: 'E', uv: 189, pv: 480 },
];

const charts: Fixture[] = [
  {
    name: 'LineChart',
    pending: true,
    root: node(
      'LineChart',
      { width: 500, height: 300, data },
      node('CartesianGrid', { strokeDasharray: '3 3' }),
      node('XAxis', { dataKey: 'name' }),
      node('YAxis'),
      node('Line', { type: 'monotone', dataKey: 'uv', stroke: '#8884d8', isAnimationActive: false }),
      node('Line', { type: 'monotone', dataKey: 'pv', stroke: '#82ca9d', isAnimationActive: false }),
    ),
  },
];

export const fixtures: Fixture[] = [...shapes, ...charts];
