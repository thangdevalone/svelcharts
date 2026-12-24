import { exampleSource } from '#lib/server.js';

const groups = [
  {
    id: 'maps',
    title: 'Maps and heatmaps',
    examples: [
      ['DotMap', 'A dot map with routes', 'MapDots, MapLines and MapMarkers in one MapChart.'],
      ['Globe', 'A globe', 'The same parts in a GlobeChart. Turn it by hand.'],
      ['CountryMap', 'Countries by value', 'The data names a country by its code or its name.'],
      ['EuropeMap', 'A part of the world', 'Give the edges in degrees, or a name such as europe.'],
      ['WeekHeatmap', 'A heatmap', 'One field for each weekday and hour.'],
      ['YearCalendar', 'A year of days', 'CalendarHeatmap finds the weeks by itself.'],
    ],
  },
  {
    id: 'statistics',
    title: 'Prices and distributions',
    examples: [
      ['Candles', 'Candlesticks', 'A Candlestick works in any chart with axes, next to lines and bars.'],
      ['BoxPlots', 'Box plots', 'Quartiles and outliers are calculated from raw numbers.'],
    ],
  },
  {
    id: 'line-charts',
    title: 'Lines',
    examples: [
      ['Simple', 'Two lines', 'One Line for each series. The legend and the tooltip pick them up.'],
      ['Annotation', 'A marked period and a note', 'ReferenceArea and ReferenceDot take values of the axes.'],
      ['Sparkline', 'Sparklines in a table', 'Small charts without axes. Only the last point has a dot.'],
      ['Gaps', 'Missing values', 'null leaves a gap, unless you connect it.'],
      ['TimeAxis', 'Dates with true distances', 'A scale for time from the package d3-scale.'],
      ['TwoAxes', 'Two axes', 'Give each YAxis an id, and point the lines and the grid to it.'],
      ['Vertical', 'Vertical layout', 'Categories run down the side.'],
      ['ManyPoints', 'Ten thousand points', 'Switch off dots and animation for large data.'],
    ],
  },
  {
    id: 'bar-charts',
    title: 'Bars',
    examples: [
      ['Bars', 'Grouped bars', 'Several bars for every category.'],
      ['Patterns', 'Gradients and patterns', 'Fills that can be told apart without colours.'],
      ['RoundedBars', 'Rounded tops', 'One radius for each corner, and another colour at the pointer.'],
      ['StackedBars', 'Stacked bars', 'Horizontal, with rounded ends of the stack.'],
      ['RoundedStack', 'A stack with a rounded top', 'BarStack rounds the stack as a whole, not every bar in it.'],
      ['FloatingBars', 'Floating bars', 'From one value to another, with both ends round.'],
      ['ProgressBars', 'Progress bars', 'The background shows what is missing to 100.'],
      ['BarLabels', 'Labels inside of the bars', 'Two LabelLists take the place of the axis.'],
      ['BarColors', 'Colours from the data', 'A fill in the data entry colours its bar.'],
      ['ErrorBars', 'Error bars', 'With titles at the axes.'],
    ],
  },
  {
    id: 'area-charts',
    title: 'Areas',
    examples: [
      ['GradientArea', 'A filling that fades out', 'Define an SVG gradient in the chart and use it as the fill.'],
      ['StackedAreas', 'Stacked areas', 'As numbers or as shares of the whole.'],
    ],
  },
  {
    id: 'scatter-charts',
    title: 'Scatter',
    examples: [
      ['Bubbles', 'Bubbles', 'Three values for every point.'],
      ['TrendLine', 'Points with a trend', 'The line that fits the points best is built in.'],
    ],
  },
  {
    id: 'round-charts',
    title: 'Pies, radars and rings',
    examples: [
      ['Donut', 'Donut', 'With gaps, round corners and the total in the middle.'],
      ['PieLabels', 'Pie with labels', 'Names and shares around the pie.'],
      ['Gauge', 'Gauge', 'Half a donut with two sectors.'],
      ['RadarCompare', 'Radar', 'Two series around the same axes.'],
      ['RadialGoals', 'Rings', 'Round bars that show shares of 100.'],
    ],
  },
  {
    id: 'diagrams',
    title: 'Diagrams',
    examples: [
      ['FunnelSteps', 'Funnel', 'How many are left after every step.'],
      ['TreemapDisk', 'Treemap', 'Tiles as large as their values, drawn by a snippet.'],
      ['SankeyBudget', 'Sankey', 'Flows from the left to the right.'],
      ['SunburstSales', 'Sunburst', 'A hierarchy in rings.'],
    ],
  },
  {
    id: 'combined-charts',
    title: 'Combined',
    examples: [
      ['Composed', 'Bars and a line', 'Two axes, and a line that marks a limit.'],
      ['RangeArea', 'A range and its mean', 'The value of the area is a list of two numbers.'],
    ],
  },
  {
    id: 'interaction',
    title: 'Interaction',
    examples: [
      ['Controls', 'A chart with controls', 'Ordinary form fields choose the data and the kind of chart.'],
      ['LiveData', 'Data that changes', 'Assign new data. The line moves from where it is.'],
      ['ClickPoint', 'Click on a point', 'The chart tells you which point was active.'],
      ['LegendToggle', 'Hide and show lines', 'With checkboxes, or a click on the legend.'],
      ['BrushChart', 'Brush', 'Drag the handles to choose the days.'],
      ['SyncedCharts', 'Synchronised charts', 'Hover one, and both show the same hour.'],
    ],
  },
  {
    id: 'customising',
    title: 'Customising',
    examples: [
      ['RoundedTheme', 'Rounded and dark', 'Themes change the whole chart at once.'],
      ['CustomTooltip', 'Your own tooltip', 'The content snippet receives the active values.'],
      ['TooltipRows', 'A tooltip with rows and a total', 'The payload has one entry for every series.'],
      ['OwnLegend', 'Your own legend', 'Buttons that hide lines, also with the keyboard.'],
      ['CustomDots', 'Dots that depend on the value', 'The dot snippet runs once for every point.'],
      ['BarShape', 'Your own shape of bars', 'The shape snippet receives the place and the data.'],
      ['AxisLabels', 'Long labels', 'A tick snippet with Text breaks them into lines.'],
      ['Threshold', 'Your own part', 'A component that asks the chart where to draw.'],
      ['Dark', 'Dark mode', 'CSS variables work wherever a colour does.'],
      ['DashboardCard', 'A card for a dashboard', 'A figure, and a small chart that reaches to the edges.'],
    ],
  },
] as const;

/** The source of an example, and of the files next to it that it imports. */
async function filesOf(name: string) {
  const main = await exampleSource(name);
  const others = [...main.code.matchAll(/from '\.\/(\w+)\.svelte'/g)].map((match) => match[1]!);
  const parts = await Promise.all(others.map(async (other) => ({ name: other, ...(await exampleSource(other)) })));
  return [{ name, ...main }, ...parts];
}

export const load = async () => ({
  groups: await Promise.all(
    groups.map(async ({ id, title, examples }) => ({
      id,
      title,
      examples: await Promise.all(
        examples.map(async ([name, title, description]) => ({ name, title, description, files: await filesOf(name) })),
      ),
    })),
  ),
});
