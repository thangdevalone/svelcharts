import ts from 'typescript';

/** The API reference is read from the sources of the library while the site is built, so it cannot fall behind. */
const files = import.meta.glob(
  [
    '../../../../packages/svelcharts/src/lib/{chart,cartesian,polar,component,container,shape,animation,theme,color,map}/*.{svelte,ts}',
    '../../../../packages/svelcharts/src/lib/{types,state/events,core/**/*}.ts',
  ],
  {
    query: '?raw',
    import: 'default',
    eager: true,
  },
) as Record<string, string>;

export interface Prop {
  name: string;
  type: string;
  description: string;
  defaultValue: string;
}
export interface ComponentApi {
  name: string;
  summary: string;
  props: Prop[];
  /** Set when any other attribute is passed on to an element. */
  passesOn: string;
}

interface Declaration {
  node: ts.InterfaceDeclaration;
  source: ts.SourceFile;
}
const typeSources = new Map<string, string>();
const interfaces = new Map<string, Declaration>();
const defaults = new Map<string, Map<string, string>>();
const constants: Record<string, string> = {
  'implicitXAxis.height': '30',
  'implicitYAxis.width': '60',
  'implicitXAxis.padding': '{ left: 0, right: 0 }',
  'implicitYAxis.padding': '{ top: 0, bottom: 0 }',
  'DefaultZIndexes.axis': '500',
  'DefaultZIndexes.grid': '-100',
  'DefaultZIndexes.line': '400',
  'DefaultZIndexes.area': '100',
  'DefaultZIndexes.bar': '300',
  'DefaultZIndexes.scatter': '600',
  'DefaultZIndexes.label': '2000',
  'implicitZAxis.range as [number, number]': '[64, 64]',
};

// The files of the components come first: some names exist in core/ too, with another meaning.
const inCore = (path: string) => path.includes('/lib/core/');
const sorted = Object.entries(files).sort(([a], [b]) => Number(inCore(a)) - Number(inCore(b)));
for (const [path, text] of sorted) {
  const name = path
    .split('/')
    .at(-1)!
    .replace(/\.(svelte|ts)$/, '');
  const scripts = path.endsWith('.svelte')
    ? [...text.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]!)
    : [text];
  for (const script of scripts) {
    const source = ts.createSourceFile(path, script, ts.ScriptTarget.Latest, true);
    source.forEachChild(function visit(node) {
      if (ts.isInterfaceDeclaration(node) || ts.isTypeAliasDeclaration(node)) {
        if (!typeSources.has(node.name.text))
          typeSources.set(
            node.name.text,
            node
              .getText(source)
              .replace(/ *\/\/ eslint-disable.*$/gm, '')
              .replace(/^export /, ''),
          );
      }
      if (ts.isInterfaceDeclaration(node) && !inCore(path)) interfaces.set(node.name.text, { node, source });
      if (
        ts.isVariableDeclaration(node) &&
        ts.isObjectBindingPattern(node.name) &&
        node.initializer?.getText().startsWith('$props')
      ) {
        const own = new Map<string, string>();
        for (const element of node.name.elements) {
          if (!element.initializer) continue;
          const value = element.initializer.getText();
          if (!value.startsWith('$bindable'))
            own.set((element.propertyName ?? element.name).getText(), constants[value] ?? value);
        }
        defaults.set(name, own);
      }
      node.forEachChild(visit);
    });
  }
}
// Defaults that are applied where both axes share them.
const axisDefaults = {
  type: '',
  hide: 'false',
  scale: "'auto'",
  tickCount: '5',
  niceTicks: "'auto'",
  interval: "'preserveEnd'",
  minTickGap: '5',
  tick: 'true',
  tickLine: 'true',
  axisLine: 'true',
  tickSize: '6',
  tickMargin: '2',
  angle: '0',
  mirror: 'false',
  reversed: 'false',
  allowDecimals: 'true',
  allowDuplicatedCategory: 'true',
  allowDataOverflow: 'false',
  includeHidden: 'false',
};
const contentDefaults = { separator: "' : '" };
const shared: Record<string, Record<string, string>> = {
  XAxis: { ...axisDefaults, type: "'category'", domain: '' },
  YAxis: { ...axisDefaults, type: "'number'", domain: "[0, 'auto']" },
  Tooltip: contentDefaults,
  Legend: { inactiveColor: "'#ccc'" },
};

const clean = (text: string) =>
  text
    .replace(/\/\/.*$/gm, '')
    .replaceAll('`', '')
    .replace(/\s+/g, ' ')
    .trim();

function collect(name: string, omitted: ReadonlySet<string>, props: Map<string, Omit<Prop, 'defaultValue'>>): string {
  const declaration = interfaces.get(name);
  if (!declaration) return '';
  const { node, source } = declaration;
  let passesOn = '';
  for (const member of node.members) {
    if (!ts.isPropertySignature(member) || !member.type) continue;
    const key = member.name.getText(source).replace(/['"]/g, '');
    if (omitted.has(key) || props.has(key)) continue;
    const comment = ts.getJSDocCommentsAndTags(member).at(-1)?.comment;
    props.set(key, {
      name: member.questionToken ? key : `${key} (required)`,
      type: clean(member.type.getText(source)),
      description: clean(typeof comment === 'string' ? comment : (ts.getTextOfJSDocComment(comment) ?? '')),
    });
  }
  for (const type of node.heritageClauses?.flatMap((clause) => clause.types) ?? []) {
    const isOmit = type.expression.getText(source) === 'Omit';
    const [first, second] = type.typeArguments ?? [];
    const base = isOmit ? first!.getText(source) : type.getText(source);
    const keys = isOmit ? [...second!.getText(source).matchAll(/'([^']+)'/g)].map((match) => match[1]!) : [];
    const element = /(?:SvgProps|HTMLAttributes)<(\w+)>/.exec(base)?.[1];
    if (element) passesOn = element;
    else passesOn ||= collect(base.replace(/<.*/, ''), new Set([...omitted, ...keys]), props);
  }
  return passesOn;
}

const elementNames: Record<string, string> = {
  SVGSVGElement: 'the <svg> element',
  SVGPathElement: 'the <path> element',
  SVGLineElement: 'the <line> elements',
  SVGTextElement: 'the <text> elements',
  SVGCircleElement: 'the <circle> element',
  SVGGElement: 'the <g> element',
  HTMLDivElement: 'the <div> element',
};

export const components: Array<[name: string, summary: string]> = [
  ['LineChart', 'A chart for lines.'],
  ['BarChart', 'A chart for bars. The tooltip can show a whole category or a single bar.'],
  ['AreaChart', 'A chart for areas.'],
  ['ScatterChart', 'A chart for points by two or three values.'],
  ['ComposedChart', 'A chart for any mixture of lines, bars, areas and points.'],
  ['PieChart', 'A chart for pies and donuts.'],
  ['RadarChart', 'A chart that compares values around a center.'],
  ['RadialBarChart', 'A chart for bars that go around a center.'],
  ['FunnelChart', 'A chart for the steps of a process.'],
  ['Treemap', 'Tiles as large as their values, in groups.'],
  ['Sankey', 'Flows between nodes.'],
  ['SunburstChart', 'A hierarchy in rings.'],
  ['Heatmap', 'Fields in columns and rows, coloured by their values.'],
  ['CalendarHeatmap', 'Days in weeks, coloured by their values.'],
  ['MapChart', 'A map of the world or a part of it. Import it and its parts from svelcharts/map.'],
  ['GlobeChart', 'A globe that turns by itself and by hand. It takes the same parts as MapChart.'],
  ['MapDots', 'The land of a map as dots, coloured by the values of countries.'],
  ['MapRegions', 'The countries of a map, or your own regions, coloured by their values.'],
  ['MapMarkers', 'Places on a map.'],
  ['MapLines', 'Curves between two places on a map.'],
  ['ResponsiveContainer', 'Gives the chart inside it the size of its surroundings.'],
  ['Line', 'One line. Use as many as you like.'],
  ['Bar', 'One series of bars.'],
  ['BarStack', 'Stacks the bars inside, and rounds the corners of the stack.'],
  ['Area', 'One area.'],
  ['Scatter', 'One group of points.'],
  ['Pie', 'One pie or donut.'],
  ['Radar', 'One shape in a radar chart.'],
  ['RadialBar', 'One series of round bars.'],
  ['Funnel', 'The steps of a FunnelChart.'],
  ['Candlestick', 'Prices: open, high, low and close.'],
  ['BoxPlot', 'Median, quartiles, whiskers and outliers of many numbers.'],
  ['ColorLegend', 'Explains the colours of a heatmap or map.'],
  ['Cell', 'Attributes of a single bar, sector, point or step. A fill in the data does the same.'],
  ['XAxis', 'The horizontal axis. Without one there are no labels, and the scale still works.'],
  ['YAxis', 'The vertical axis. Give several of them ids to use different scales in one chart.'],
  ['ZAxis', 'Gives the points of a Scatter a size.'],
  ['PolarAngleAxis', 'The axis around a round chart.'],
  ['PolarRadiusAxis', 'The axis from the center outwards.'],
  ['PolarGrid', 'Lines behind a round chart.'],
  ['CartesianGrid', 'Lines behind the chart, at the ticks of the axes.'],
  ['Tooltip', 'Shows the values at the pointer, or at the point chosen with the arrow keys.'],
  ['TooltipCard', 'What Tooltip shows with variant="card". Use it inside your own content snippet too.'],
  ['Legend', 'Names the series.'],
  ['Brush', 'Chooses which part of the data the chart shows.'],
  ['ReferenceLine', 'A line at a fixed value.'],
  ['ReferenceArea', 'Marks a part of the chart.'],
  ['ReferenceDot', 'Marks a point of the chart.'],
  ['ErrorBar', 'Shows the error of the values. Goes inside a Line, Bar or Scatter.'],
  ['Label', 'Text at a named position of the chart, or of the component around it.'],
  ['LabelList', 'Writes a label next to every shape of a series.'],
  ['Text', 'SVG text with line breaks, rotation and an ellipsis.'],
  ['LineDrawShape', 'What a Line draws by default. Use it in your own shape snippet to keep the entrance.'],
  ['AreaRevealShape', 'What an Area draws by default. Use it in your own shape snippet to keep the entrance.'],
  ['Curve', 'A path through a list of points.'],
  ['Rectangle', 'A rectangle, with rounded corners if you like.'],
  ['Symbols', 'Circle, cross, diamond, square, star, triangle and wye.'],
  ['Dot', 'A circle.'],
  ['Cross', 'Two lines that cross.'],
  ['Sector', 'A part of a ring.'],
  ['Trapezoid', 'A step of a funnel.'],
  ['Polygon', 'A closed shape through a list of points.'],
  ['ThemeProvider', 'One look for all charts inside.'],
  ['ZIndexLayer', 'Draws its children in another layer of the chart.'],
  ['Layer', 'A group of SVG elements.'],
  ['Surface', 'An svg element with a view box.'],
];

export interface TypeApi {
  name: string;
  source: string;
}

/** Types that the tables mention and that are declared in the library. */
export function readTypes(): TypeApi[] {
  const wanted = new Set(['AnimationMatchBy', 'ChartEventHandler', 'MouseHandlerDataParam', 'TooltipContentProps']);
  for (const { props } of readApi())
    for (const { type } of props) for (const word of type.match(/\b[A-Z]\w+/g) ?? []) wanted.add(word);
  return [...wanted]
    .filter((name) => typeSources.has(name))
    .sort((a, b) => a.localeCompare(b))
    .map((name) => ({ name, source: typeSources.get(name)! }));
}

const roundCharts = ['PieChart', 'RadarChart', 'RadialBarChart'];
const flatCharts = ['LineChart', 'BarChart', 'AreaChart', 'ScatterChart', 'ComposedChart', 'FunnelChart'];
/** Charts share their props, which are declared and get their defaults in other files. */
function sourcesOf(name: string): { interfaceName: string; files: string[] } {
  if (roundCharts.includes(name)) return { interfaceName: 'PolarChartProps', files: [name, 'PolarChart', 'ChartRoot'] };
  if (flatCharts.includes(name)) return { interfaceName: 'CartesianChartProps', files: [name, 'ChartRoot'] };
  return { interfaceName: `${name}Props`, files: [name] };
}

export function readApi(): ComponentApi[] {
  return components.map(([name, summary]) => {
    const props = new Map<string, Omit<Prop, 'defaultValue'>>();
    const { interfaceName, files } = sourcesOf(name);
    const passesOn = collect(interfaceName, new Set(['ref', 'svgRef']), props);
    if (props.size === 0 && !passesOn && name !== 'Cell') throw new Error(`No props found for ${name}`);
    const defaultOf = (key: string) => files.map((file) => defaults.get(file)?.get(key)).find((value) => value);
    return {
      name,
      summary,
      passesOn: elementNames[passesOn] ?? '',
      props: [...props].map(([key, prop]) => ({
        ...prop,
        defaultValue: clean(defaultOf(key) ?? shared[name]?.[key] ?? ''),
      })),
    };
  });
}
