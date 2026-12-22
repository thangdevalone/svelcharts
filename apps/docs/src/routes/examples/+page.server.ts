import { exampleSource } from '#lib/server.js';

const examples = [
  ['Simple', 'Two lines', 'One Line for each series. The legend and the tooltip pick them up.'],
  ['Bars', 'Grouped bars', 'Several bars for every category.'],
  ['StackedBars', 'Stacked bars', 'Horizontal, with rounded ends of the stack.'],
  ['StackedAreas', 'Stacked areas', 'As numbers or as shares of the whole.'],
  ['Composed', 'Bars and a line', 'Two axes, and a line that marks a limit.'],
  ['Bubbles', 'Bubbles', 'Three values for every point.'],
  ['BarColors', 'Colours from the data', 'A fill in the data entry colours its bar.'],
  ['RangeArea', 'A range', 'The value is a list of two numbers.'],
  ['ErrorBars', 'Error bars', 'With titles at the axes.'],
  ['BrushChart', 'Brush', 'Drag the handles to choose the days.'],
  ['SyncedCharts', 'Synchronised charts', 'Hover one, and both show the same hour.'],
  ['Threshold', 'Your own part', 'A component that asks the chart where to draw.'],
  ['LiveData', 'Data that changes', 'Assign new data. The line moves from where it is.'],
  ['CustomTooltip', 'Your own tooltip', 'The content snippet receives the active values.'],
  ['LegendToggle', 'Hide and show lines', 'With checkboxes, or a click on the legend.'],
  ['ClickPoint', 'Click on a point', 'The chart tells you which point was active.'],
  ['CustomDots', 'Dots that depend on the value', 'The dot snippet runs once for every point.'],
  ['TimeAxis', 'Dates with true distances', 'A scale for time from d3-scale.'],
  ['Gaps', 'Missing values', 'null leaves a gap, unless you connect it.'],
  ['TwoAxes', 'Two axes', 'Give each YAxis an id, and point the lines and the grid to it.'],
  ['AxisLabels', 'Long labels', 'A tick snippet with Text breaks them into lines.'],
  ['Dark', 'Dark mode', 'CSS variables work wherever a colour does.'],
  ['ManyPoints', 'Ten thousand points', 'Switch off dots and animation for large data.'],
  ['Vertical', 'Vertical layout', 'Categories run down the side.'],
] as const;

export const load = async () => ({
  examples: await Promise.all(
    examples.map(async ([name, title, description]) => ({ name, title, description, ...(await exampleSource(name)) })),
  ),
});
