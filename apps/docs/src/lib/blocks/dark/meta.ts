import type { Category } from '../types.js';

export default {
  id: 'dark',
  title: 'Dark charts',
  description: 'The theme modernDark on a dark page. modernAuto follows the system of the reader.',
  order: 12,
  blocks: [
    {
      name: 'DarkGlobe',
      title: 'Dark globe',
      description: 'Routes from Hanoi',
      trend: 'Turn it by hand',
      note: 'It goes on by itself',
    },
    {
      name: 'DarkBars',
      title: 'Dark bars',
      description: 'Orders online and in store',
      trend: 'Up by 11.7% in June',
      note: 'All colours come from the theme',
    },
    {
      name: 'DarkArea',
      title: 'Dark areas',
      description: 'Orders online and in store',
      trend: 'Online makes the difference',
      note: 'January to June 2026',
    },
    {
      name: 'DarkDonut',
      title: 'Dark donut',
      description: 'Support tickets by channel',
      trend: 'Email and chat bring in 71%',
      note: 'June 2026',
    },
    {
      name: 'DarkCandles',
      title: 'Dark candles',
      description: 'Price of a share, 32 days',
      trend: 'Two waves up',
      note: 'Made-up prices',
    },
    {
      name: 'DarkHeatmap',
      title: 'Dark heatmap',
      description: 'Visitors by weekday and hour',
      trend: 'The brighter, the busier',
      note: 'Low values fade into the page',
    },
  ],
} satisfies Category;
