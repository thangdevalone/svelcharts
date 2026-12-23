import type { Category } from '../types.js';

export default {
  id: 'radar',
  title: 'Radar charts',
  description: 'Compare several qualities at once, each on its own spoke.',
  order: 5,
  blocks: [
    {
      name: 'RadarDefault',
      title: 'Simple',
      description: 'Visitors per month, January to June 2026',
      trend: 'Up by 21.5% this month',
      note: 'From 209 visitors in May to 254 in June',
    },
    {
      name: 'RadarDots',
      title: 'Dots',
      description: 'Calls per weekday',
      trend: 'Monday is the busiest day',
      note: 'Average of the last 3 months',
    },
    {
      name: 'RadarMultiple',
      title: 'Multiple',
      description: 'The taste of espresso and filter coffee',
      note: 'Points from 0 to 10',
    },
    {
      name: 'RadarLinesOnly',
      title: 'Lines only',
      description: 'Two players, Lena and Omar',
      trend: 'Omar is faster, Lena lasts longer',
      note: 'Points from 0 to 100',
    },
    {
      name: 'RadarGridCircle',
      title: 'Round grid',
      description: 'What guests think of the hotel',
      trend: 'The location gets 95 of 100 points',
    },
    {
      name: 'RadarGridFilled',
      title: 'Filled grid',
      description: 'Cars per hour, around the clock',
      trend: 'Most cars pass at 18:00',
    },
    {
      name: 'RadarNoGrid',
      title: 'No grid',
      description: 'Progress of a project in percent',
      trend: 'The design is almost done',
    },
    {
      name: 'RadarLegend',
      title: 'Legend',
      description: 'Our product and a rival',
      note: 'Points from 0 to 100, given by 240 customers',
    },
  ],
} satisfies Category;
