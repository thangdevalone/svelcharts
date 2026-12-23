import type { Category } from '../types.js';

export default {
  id: 'heatmap',
  title: 'Heatmaps',
  description: 'Many values at a glance: the stronger the colour, the higher the value.',
  order: 9,
  blocks: [
    {
      name: 'HeatmapCalendar',
      title: 'Calendar',
      description: 'Every day of 2026',
      trend: '977 commits in one year',
      note: 'Weeks from left to right',
      isWide: true,
    },
    {
      name: 'HeatmapWeek',
      title: 'Week and hour',
      description: 'Visitors by weekday and hour',
      trend: 'Busiest on weekday mornings',
      note: 'Average of the last 3 months',
    },
    {
      name: 'HeatmapValues',
      title: 'With values',
      description: 'Customers who came back, in percent',
      trend: 'A third stays for 5 months',
      note: 'Each row is the month they signed up',
    },
    {
      name: 'HeatmapDiverging',
      title: 'Two directions',
      description: 'How numbers of a shop move together',
      trend: 'Ads and sales go hand in hand',
      note: 'From −1, opposite, to 1, the same',
    },
  ],
} satisfies Category;
