import { createElement as h } from 'react'; import { createRoot } from 'react-dom/client'; import { LineChart, Line } from 'recharts';
export const go = (el, data) => createRoot(el).render(h(LineChart, { width: 800, height: 400, data }, h(Line, { dataKey: 'uv' })));
