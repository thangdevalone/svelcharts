import type { Category } from '../types.js';

export default {
  id: 'more',
  title: 'More charts',
  description: 'Bars with a line, bubbles, funnels, treemaps and the flow of money.',
  order: 12,
  blocks: [
    {
      name: 'SankeyMoney',
      title: 'Sankey',
      description: 'Where the money of a company comes from and goes to, in thousands of euros',
      trend: '19 cents of every euro stay as profit',
      isWide: true,
    },
    {
      name: 'ComposedSales',
      title: 'Bars with a line',
      description: 'Sales and target, January to June 2026',
      trend: 'Sales are 16% above the target in June',
      note: 'In thousands of euros',
    },
    {
      name: 'ComposedRange',
      title: 'Range with its mean',
      description: 'Temperature over the year',
      trend: 'July is 20° warmer than January',
      note: 'The band goes from the coldest to the warmest hour of a day',
    },
    {
      name: 'ScatterDeals',
      title: 'Bubbles',
      description: 'Open deals by age and chance to win',
      trend: 'Old deals are won less often',
      note: 'The size of a bubble is the value of the deal',
    },
    {
      name: 'FunnelSignup',
      title: 'Funnel',
      description: 'From the first visit to the first payment',
      trend: '15% of all visitors pay in the end',
    },
    {
      name: 'TreemapStorage',
      title: 'Treemap',
      description: 'What fills the disk',
      trend: 'Half of the disk is full',
      note: '1,015 of 2,000 GB are in use',
    },
    {
      name: 'SunburstRegions',
      title: 'Sunburst',
      description: 'Sales by region and country',
      trend: 'Europe makes 52% of all sales',
      note: 'Regions inside, their countries outside',
    },
  ],
} satisfies Category;
