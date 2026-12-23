import type { Category } from '../types.js';

export default {
  id: 'pie',
  title: 'Pie charts',
  description: 'Show the parts of a whole, as a pie or as a donut.',
  order: 4,
  blocks: [
    {
      name: 'PieDefault',
      title: 'Simple',
      description: 'Orders by payment method, June 2026',
      trend: 'PayPal pays for 1 in 4 orders',
      note: '1,240 orders in total',
    },
    {
      name: 'PieLabel',
      title: 'Labels outside',
      description: 'Where visitors come from',
      note: 'Share of 10,000 visits in June 2026',
    },
    {
      name: 'PieLabelList',
      title: 'Names inside',
      description: 'People by team',
      note: '120 people work here',
    },
    {
      name: 'PieLegend',
      title: 'Legend',
      description: 'Accounts by plan',
      trend: '810 of 1,430 accounts pay for a plan',
    },
    {
      name: 'PieDonut',
      title: 'Donut',
      description: 'Energy used at home',
      trend: 'Heating takes more than half',
      note: 'Share of one year in percent',
    },
    {
      name: 'PieDonutText',
      title: 'Donut with text',
      description: 'Support tickets by channel, June 2026',
      trend: 'Email and chat bring in 71% of all tickets',
    },
    {
      name: 'PieDonutActive',
      title: 'Donut with one sector out',
      description: 'Sales by product, June 2026',
      trend: 'Shoes sell best, with 37% of all sales',
    },
    {
      name: 'PieStacked',
      title: 'Two rings',
      description: 'Hotel guests by country',
      trend: 'Up by 24% to 1,120 guests',
      note: 'Inside 2025, outside 2026',
    },
    {
      name: 'PieInteractive',
      title: 'Interactive',
      description: 'Bookings, January to May 2026',
      trend: 'February had the most bookings',
    },
  ],
} satisfies Category;
