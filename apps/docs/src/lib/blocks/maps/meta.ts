import type { Category } from '../types.js';

export default {
  id: 'maps',
  title: 'Maps',
  description: 'The world in dots or in countries, with places and routes on it.',
  order: 11,
  blocks: [
    {
      name: 'MapDotsRoutes',
      title: 'Dot map with routes',
      description: 'Where a shop ships its parcels',
      trend: 'From Hanoi to 7 cities in 3 days',
      note: 'Zoom with two fingers or the buttons, then move the map',
      isWide: true,
    },
    {
      name: 'MapCountries',
      title: 'Countries by value',
      description: 'Customers by country, in thousands',
      trend: 'India and the US lead',
      note: 'Every country has its true size',
      isWide: true,
    },
    {
      name: 'GlobeRoutes',
      title: 'Globe',
      description: 'The same routes on a globe that turns',
      trend: 'Routes take the shortest way',
      note: 'Turn it by hand',
    },
    {
      name: 'MapDotsValues',
      title: 'Dots by value',
      description: 'Share of visitors, in percent',
      trend: 'Half of them live in Asia',
      note: 'Grey countries have no visitors',
    },
    {
      name: 'MapEurope',
      title: 'A part of the world',
      description: 'Offices in Europe',
      trend: '4 offices, 214 people',
      note: 'The larger the circle, the more people',
    },
    {
      name: 'MapAsia',
      title: 'Square dots',
      description: 'New shops in Southeast Asia',
      trend: 'Vietnam opened the most',
      note: 'A coarse grid for small spaces',
    },
  ],
} satisfies Category;
