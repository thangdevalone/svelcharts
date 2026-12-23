import type { Category } from '../types.js';

export default {
  id: 'radial',
  title: 'Radial charts',
  description: 'Bars bent into rings, for a ranking or for progress towards a goal.',
  order: 6,
  blocks: [
    {
      name: 'RadialDefault',
      title: 'Default',
      description: 'Visitors by browser, June 2026',
      trend: 'Chrome leads with 275 visitors',
    },
    {
      name: 'RadialLabel',
      title: 'With names',
      description: 'Visitors by browser, June 2026',
      note: 'Each name is written along its bar',
    },
    {
      name: 'RadialGrid',
      title: 'With a grid',
      description: 'Visitors by browser, June 2026',
      note: 'One quarter of the circle is 80 visitors',
    },
    {
      name: 'RadialText',
      title: 'With text',
      description: 'Storage used in your account',
      trend: '160 GB are still free',
    },
    {
      name: 'RadialShape',
      title: 'Thick ring',
      description: 'Sales goal, April to June 2026',
      trend: '€82k of €100k',
    },
    {
      name: 'RadialStacked',
      title: 'Stacked',
      description: 'Visitors by device, June 2026',
      trend: 'Up by 7.9% in June',
      note: '61% on desktop, 39% on mobile',
    },
  ],
} satisfies Category;
