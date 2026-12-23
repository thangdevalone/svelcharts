import type { Category } from '../types.js';

export default {
  id: 'area',
  title: 'Area charts',
  description: 'Show how values change over time, alone or on top of each other.',
  order: 1,
  blocks: [
    {
      name: 'AreaInteractive',
      title: 'Interactive',
      description: 'Visitors of the last 90, 30 or 7 days',
      isWide: true,
      hasOwnHeader: true,
    },
    {
      name: 'AreaDefault',
      title: 'Default',
      description: 'Visitors, January to June 2026',
      trend: 'Up by 7.9% in June',
    },
    {
      name: 'AreaLinear',
      title: 'Linear',
      description: 'Orders, January to June 2026',
      trend: 'Up by 19.4% in June',
      note: 'The best month of this half year',
    },
    {
      name: 'AreaStep',
      title: 'Step',
      description: 'Servers in use during a day',
      trend: 'Up to 10 servers at 16:00',
    },
    {
      name: 'AreaStacked',
      title: 'Stacked',
      description: 'Visitors by device, January to June 2026',
      trend: 'Up by 7.9% in June',
      note: 'Desktop and mobile together',
    },
    {
      name: 'AreaStackedExpand',
      title: 'Stacked to 100%',
      description: 'Where visitors come from',
      trend: 'Social grew from 19% to 39%',
      note: 'Share of all visitors, January to June 2026',
    },
    {
      name: 'AreaGradient',
      title: 'Gradient',
      description: 'Revenue and costs, January to June 2026',
      trend: 'A profit of €28k in June',
    },
    {
      name: 'AreaAxes',
      title: 'With axes',
      description: 'Downloads, January to June 2026',
      trend: 'Up by 7.2% in June',
    },
    {
      name: 'AreaLegend',
      title: 'With a legend',
      description: 'Power from wind and sun, January to June 2026',
      trend: 'More solar than wind since April',
    },
  ],
} satisfies Category;
