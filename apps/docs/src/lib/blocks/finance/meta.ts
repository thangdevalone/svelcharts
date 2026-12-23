import type { Category } from '../types.js';

export default {
  id: 'finance',
  title: 'Finance charts',
  description: 'Prices as candles, with averages and volume, and where a result comes from.',
  order: 8,
  blocks: [
    {
      name: 'CandleVolume',
      title: 'Candles with volume',
      description: 'Price and volume of a share, 70 days',
      trend: 'The price has gone up by 26% since April',
      note: 'Both charts show the same day',
      isWide: true,
    },
    {
      name: 'CandleDefault',
      title: 'Candles',
      description: 'Six weeks of a share',
      trend: 'Two weeks up, then a pause',
      note: 'Green days went up, red ones down',
    },
    {
      name: 'CandleHollow',
      title: 'Hollow candles',
      description: 'Four weeks of a currency',
      trend: 'Readable without colours',
      note: 'Days that went up are hollow',
    },
    {
      name: 'Waterfall',
      title: 'Waterfall',
      description: 'From revenue to profit, 2026',
      trend: '€190k are left in the end',
      note: 'In thousands of euros',
    },
  ],
} satisfies Category;
