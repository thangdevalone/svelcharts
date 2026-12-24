import { createElement, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  Pie,
  PieChart,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { expose, type BenchProps } from './page.js';

const size = { width: 800, height: 400 };
const frame = () => [
  createElement(CartesianGrid, { key: 'grid' }),
  createElement(XAxis, { key: 'x', dataKey: 'name' }),
  createElement(YAxis, { key: 'y' }),
  createElement(Tooltip, { key: 'tooltip', isAnimationActive: false }),
];

function draw({ kind, data: entries, dot, animate }: BenchProps): ReactElement {
  const data = [...entries];
  const motion = { isAnimationActive: animate };
  switch (kind) {
    case 'line':
      return createElement(
        LineChart,
        { ...size, data },
        ...frame(),
        createElement(Line, { dataKey: 'uv', dot, ...motion, animationDuration: 1000 }),
      );
    case 'bars':
      return createElement(BarChart, { ...size, data }, ...frame(), createElement(Bar, { dataKey: 'uv', ...motion }));
    case 'areas':
      return createElement(
        AreaChart,
        { ...size, data },
        ...frame(),
        ...['uv', 'pv', 'amt'].map((dataKey) =>
          createElement(Area, { key: dataKey, dataKey, stackId: 'all', ...motion }),
        ),
      );
    case 'scatter':
      return createElement(
        ScatterChart,
        size,
        createElement(CartesianGrid),
        createElement(XAxis, { dataKey: 'uv', type: 'number' }),
        createElement(YAxis, { dataKey: 'pv', type: 'number' }),
        createElement(Tooltip, { isAnimationActive: false }),
        createElement(Scatter, { data, ...motion }),
      );
    case 'pie':
      return createElement(
        PieChart,
        size,
        createElement(Tooltip, { isAnimationActive: false }),
        createElement(Pie, { data, dataKey: 'amt', nameKey: 'name', ...motion }),
      );
    default:
      throw new Error(`Recharts has no ${kind}`);
  }
}

expose((target, props) => {
  const root = createRoot(target);
  root.render(draw(props));
  return {
    update: (data) => root.render(draw({ ...props, data })),
    destroy: () => root.unmount(),
  };
});
