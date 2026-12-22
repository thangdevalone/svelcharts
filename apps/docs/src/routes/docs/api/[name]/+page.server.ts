import { error } from '@sveltejs/kit';
import { components, readApi, readTypes } from '#lib/api.server.js';
import { highlight, renderMarkdown, type Section } from '#lib/server.js';

const usage: Record<string, string> = {
  LineChart: `<LineChart {data} width={560} height={260} title="Orders per day">
  <Line dataKey="orders" />
</LineChart>`,
  ResponsiveContainer: `<ResponsiveContainer width="100%" height={300}>
  <LineChart {data}>…</LineChart>
</ResponsiveContainer>`,
  Line: `<Line dataKey="orders" type="monotone" stroke="#1f63d0" strokeWidth={2} dot={false} />`,
  XAxis: `<XAxis dataKey="day" padding={{ left: 20, right: 20 }} />`,
  YAxis: `<YAxis domain={[0, 100]} unit="%" />`,
  CartesianGrid: `<CartesianGrid vertical={false} strokeDasharray="3 3" />`,
  Tooltip: '<Tooltip formatter={(value) => `${value} kg`} />',
  Legend: `<Legend verticalAlign="top" align="right" />`,
  Text: `<Text x={40} y={20} width={80} textAnchor="middle" value="Breaks into lines" />`,
  Curve: `<Curve type="monotone" points={[{ x: 0, y: 40 }, { x: 50, y: 10 }, { x: 100, y: 30 }]} stroke="#1f63d0" />`,
  Symbols: `<Symbols type="star" cx={20} cy={20} size={100} fill="#1f63d0" />`,
  Dot: `<Dot cx={20} cy={20} r={5} fill="#1f63d0" />`,
  Cross: `<Cross x={50} y={50} width={100} height={100} stroke="#8a94a8" />`,
  Layer: `<Layer class="my-group">…</Layer>`,
  Surface: `<Surface width={100} height={100}>…</Surface>`,
};
const guides: Record<string, string> = {
  LineChart: 'events',
  ResponsiveContainer: 'sizing',
  Line: 'lines',
  XAxis: 'axes',
  YAxis: 'axes',
  CartesianGrid: 'axes',
  Tooltip: 'tooltip',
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
`;

export const entries = () => [...components.map(([name]) => ({ name })), { name: 'functions' }, { name: 'types' }];

export const load = async ({ params: { name } }) => {
  const types = readTypes();
  const typeNames = types.map((type) => type.name);
  if (name === 'functions') {
    const { sections } = await renderMarkdown(functions);
    return { name, title: 'Functions', summary: 'Functions exported by svelcharts.', sections, typeNames };
  }
  if (name === 'types') {
    const sections: Section[] = [];
    for (const type of types) {
      sections.push({ type: 'html', html: `<h3 id="${type.name}">${type.name}</h3>` });
      sections.push({ type: 'code', ...(await highlight(type.source, 'ts')) });
    }
    return { name, title: 'Types', summary: 'Types that the tables of props refer to.', sections, typeNames };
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
