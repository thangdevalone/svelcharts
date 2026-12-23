import type { Category } from '../types.js';

export default {
  id: 'tooltip',
  title: 'Tooltips',
  description: 'Show exact values on hover, with the marks, units and colours you like.',
  order: 7,
  blocks: [
    { name: 'TooltipDefault', title: 'Default', description: 'A square in the colour of the series' },
    { name: 'TooltipLine', title: 'Line', description: 'A line in front of each name' },
    { name: 'TooltipDashed', title: 'Dashed', description: 'A dashed line in front of each name' },
    { name: 'TooltipNoLabel', title: 'No label', description: 'Without the day at the top' },
    { name: 'TooltipNoIndicator', title: 'No indicator', description: 'Only names and values' },
    { name: 'TooltipFormatter', title: 'Formatter', description: 'Minutes written as hours and minutes' },
    { name: 'TooltipTotal', title: 'Total', description: 'Your own content, with a sum at the end' },
    { name: 'TooltipDark', title: 'Dark', description: 'Colours set with CSS variables' },
  ],
} satisfies Category;
