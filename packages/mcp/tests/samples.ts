import type { ChartSpec } from '../src/spec.js';

const noise = (i: number, seed: number) => Math.abs(Math.sin((i + 1) * seed) * 43758.5453) % 1;
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
const day = (i: number) => new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10);
const orders = months.map((month, i) => ({
  month,
  online: 142 + i * 21,
  store: 98 + ((i * 17) % 40),
  returns: 12 + i,
}));
const errors = [
  { code: 'encoder_init_failed', count: 1990 },
  { code: 'ice_timeout', count: 4285 },
  { code: 'decoder_error', count: 612 },
  { code: 'relay_unreachable', count: 1071 },
];

/** One request of each kind, as people send them. */
export const samples: Record<string, Partial<ChartSpec> & Pick<ChartSpec, 'data'>> = {
  bar: {
    title: 'April was the best month',
    subtitle: 'New customers in 2026',
    highlight: 'Apr',
    data: months.map((month, i) => ({ month, customers: [420, 465, 510, 690, 575, 540][i] })),
  },
  grouped: {
    type: 'bar',
    title: 'Orders online and in store',
    data: orders,
    series: [
      { key: 'online', name: 'Online' },
      { key: 'store', name: 'In store' },
    ],
  },
  ranking: {
    title: 'Lỗi gặp nhiều nhất là ice_timeout',
    subtitle: 'Số lần trong 7 ngày qua',
    highlight: 'max',
    language: 'vi',
    colors: ['#dc3a41'],
    data: errors,
    type: 'horizontal-bar',
  },
  negative: {
    type: 'bar',
    title: 'Profit and loss',
    format: { prefix: '€', suffix: 'k' },
    data: months.map((month, i) => ({ month, profit: [12, -4, 8, -9, 15, 19][i] })),
  },
  stacked: { type: 'stacked-bar', data: orders, title: 'Orders per month' },
  line: {
    title: 'Response time over 90 days',
    format: { suffix: ' ms' },
    data: Array.from({ length: 90 }, (_, i) => ({
      date: day(i),
      p50: Math.round(180 + 30 * Math.sin(i / 9) + 20 * noise(i, 12.9)),
      p95: Math.round(320 + 60 * Math.sin(i / 11) + 50 * noise(i, 4.1)),
    })),
  },
  area: {
    type: 'area',
    title: 'Visitors',
    format: { compact: true },
    data: Array.from({ length: 30 }, (_, i) => ({
      date: day(i),
      visitors: Math.round(12000 + i * 420 + 4000 * noise(i, 7.7)),
    })),
  },
  stackedArea: { type: 'stacked-area', palette: 'blue', data: orders, x: 'month' },
  combo: {
    type: 'combo',
    palette: 'green',
    title: 'Sales and target',
    data: months.map((month, i) => ({ month, sales: 42 + i * 4, target: 40 + i * 3 })),
  },
  donut: {
    type: 'donut',
    title: 'Tickets by channel',
    data: [
      ['Email', 486],
      ['Chat', 372],
      ['Phone', 214],
      ['Forum', 132],
      ['Fax', 9],
      ['Letter', 7],
      ['Visit', 5],
      ['Radio', 2],
    ].map(([channel, tickets]) => ({ channel, tickets })),
  },
  radar: {
    type: 'radar',
    palette: 'violet',
    data: ['Speed', 'Range', 'Price', 'Comfort', 'Safety'].map((skill, i) => ({
      skill,
      ours: 60 + i * 8,
      theirs: 85 - i * 7,
    })),
  },
  scatter: {
    type: 'scatter',
    title: 'Price by area',
    x: 'area',
    series: [{ key: 'price' }],
    size: 'rooms',
    data: Array.from({ length: 24 }, (_, i) => ({
      area: Math.round(40 + 90 * noise(i, 3.3)),
      price: Math.round(150 + 300 * noise(i, 3.3) + 90 * noise(i, 9.1)),
      rooms: 1 + (i % 4),
    })),
  },
  heatmap: {
    type: 'heatmap',
    x: 'hour',
    y: 'day',
    title: 'Busy hours',
    data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].flatMap((d, i) =>
      [8, 10, 12, 14, 16, 18].map((hour, j) => ({
        day: d,
        hour: `${hour}:00`,
        visitors: Math.round(90 * noise(i * 6 + j, 5.3)),
      })),
    ),
  },
  calendar: {
    type: 'calendar',
    palette: 'green',
    title: 'Commits in 2026',
    data: Array.from({ length: 365 }, (_, i) => ({ date: day(i), commits: Math.round(9 * noise(i, 8.1)) })),
  },
  candles: {
    title: 'Price of a share',
    data: Array.from({ length: 40 }, (_, i) => {
      const open = 80 + i * 0.6 + 6 * Math.sin(i / 5);
      const close = open + (noise(i, 12.9) - 0.45) * 5;
      return { date: day(i), open, close, high: Math.max(open, close) + 1.5, low: Math.min(open, close) - 1.5 };
    }),
  },
  box: {
    title: 'Delivery time',
    format: { suffix: ' h' },
    data: [
      { city: 'Berlin', hours: [18, 20, 22, 22, 23, 24, 25, 44] },
      { city: 'Lyon', hours: [22, 26, 28, 29, 30, 31, 35] },
      { city: 'Porto', hours: [16, 25, 32, 37, 42, 48, 63] },
    ],
  },
  treemap: {
    type: 'treemap',
    title: 'What fills the disk',
    format: { suffix: ' GB' },
    data: [
      ['Videos', 310],
      ['Photos', 240],
      ['Projects', 180],
      ['Apps', 130],
      ['Music', 95],
      ['Mail', 60],
    ].map(([name, size]) => ({ name, size })),
  },
  funnel: {
    type: 'funnel',
    title: '15% of all visitors pay',
    data: [
      ['Visits', 5200],
      ['Sign-ups', 3100],
      ['Projects', 1900],
      ['Payments', 780],
    ].map(([step, people]) => ({ step, people })),
  },
  map: {
    type: 'map',
    title: 'Khách hàng theo nước',
    language: 'vi',
    data: [
      ['VNM', 90],
      ['USA', 70],
      ['India', 85],
      ['DEU', 40],
      ['BRA', 30],
      ['AUS', 20],
    ].map(([country, customers]) => ({ country, customers })),
  },
  dark: {
    theme: 'dark',
    title: 'Orders <online> & in store',
    data: orders,
    series: [{ key: 'online' }, { key: 'store' }, { key: 'returns' }],
  },
};
