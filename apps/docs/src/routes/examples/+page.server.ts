import { exampleSource } from '#lib/server.js';

const examples = [
  ['Simple', 'Two lines', 'One Line for each series. The legend and the tooltip pick them up.'],
  ['LiveData', 'Data that changes', 'Assign new data. The line moves from where it is.'],
  ['CustomTooltip', 'Your own tooltip', 'The content snippet receives the active values.'],
  ['CustomDots', 'Dots that depend on the value', 'The dot snippet runs once for every point.'],
  ['Gaps', 'Missing values', 'null leaves a gap, unless you connect it.'],
  ['ManyPoints', 'Ten thousand points', 'Switch off dots and animation for large data.'],
  ['TwoAxes', 'Two axes', 'Give each YAxis an id, and point the lines and the grid to it.'],
  ['Vertical', 'Vertical layout', 'Categories run down the side.'],
] as const;

export const load = async () => ({
  examples: await Promise.all(
    examples.map(async ([name, title, description]) => ({ name, title, description, ...(await exampleSource(name)) })),
  ),
});
