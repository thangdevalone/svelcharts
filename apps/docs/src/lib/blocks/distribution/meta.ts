import type { Category } from '../types.js';

export default {
  id: 'distribution',
  title: 'Distribution charts',
  description: 'How values spread: box plots from raw numbers, and histograms.',
  order: 10,
  blocks: [
    {
      name: 'BoxDefault',
      title: 'Box plot',
      description: 'Delivery time in hours, by city',
      trend: 'Porto is the least reliable',
      note: 'Half of all deliveries are in the box, points are outliers',
    },
    {
      name: 'BoxHorizontal',
      title: 'Horizontal box plot',
      description: 'Salary in thousands of euros, by team',
      trend: 'Sales has the widest range',
      note: 'The line in the box is the median',
    },
    {
      name: 'Histogram',
      title: 'Histogram',
      description: 'Response time of 1,000 requests',
      trend: 'Most take less than 200 ms',
      note: 'Every bar is 40 ms wide',
    },
  ],
} satisfies Category;
