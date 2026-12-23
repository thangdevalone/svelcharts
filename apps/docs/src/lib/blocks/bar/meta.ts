import type { Category } from '../types.js';

export default {
  id: 'bar',
  title: 'Bar charts',
  description: 'Compare values side by side, stacked or from left to right.',
  order: 2,
  blocks: [
    {
      name: 'BarInteractive',
      title: 'Interactive',
      description: 'Every day of the last 3 months',
      isWide: true,
      hasOwnHeader: true,
    },
    {
      name: 'BarMultiple',
      title: 'Multiple',
      description: 'January to June 2026',
      trend: 'Up by 5.2% this month',
      note: 'Visitors of the last 6 months',
    },
  ],
} satisfies Category;
