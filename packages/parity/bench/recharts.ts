import { createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { CartesianGrid, Line, LineChart, Tooltip, XAxis, YAxis } from 'recharts';
import { expose } from './page.js';

expose((target, { data, dot, animate }) => {
  const root = createRoot(target);
  root.render(
    createElement(
      LineChart,
      { width: 800, height: 400, data: [...data] },
      createElement(CartesianGrid),
      createElement(XAxis, { dataKey: 'name' }),
      createElement(YAxis),
      createElement(Tooltip, { isAnimationActive: false }),
      createElement(Line, { dataKey: 'uv', dot, isAnimationActive: animate, animationDuration: 1000 }),
    ),
  );
  return () => root.unmount();
});
