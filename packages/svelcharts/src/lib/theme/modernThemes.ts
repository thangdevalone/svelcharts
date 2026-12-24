import type { ChartTheme } from './ChartTheme.js';

/** What differs between a light and a dark page. */
interface Tones {
  series: readonly string[];
  text: string;
  /** Behind the chart. */
  page: string;
  /** Lines of the grid. */
  line: string;
  /** Behind the pointer, and behind bars. */
  shade: string;
  /** Reference lines and handles. */
  strong: string;
  tooltip: string;
  tooltipBorder: string;
}

// Neighbours in these lists stay apart with every kind of colour blindness.
const light: Tones = {
  series: ['#f2541b', '#5b78d6', '#c98500', '#8a5cd6', '#0c9a6f', '#2388c4', '#c4417f', '#5f6b7a'],
  text: '#565b6b',
  page: '#ffffff',
  line: '#eceef2',
  shade: '#f2f3f6',
  strong: '#8a90a0',
  tooltip: '#ffffff',
  tooltipBorder: '#e2e4ea',
};
const dark: Tones = {
  series: ['#f2602c', '#7f97e6', '#c98d14', '#a077e6', '#2ba583', '#3d8fe0', '#cf5f97', '#8b95a5'],
  text: '#b4b9c6',
  page: '#14161f',
  line: '#262a36',
  shade: '#1f232e',
  strong: '#7d8496',
  tooltip: '#1d202b',
  tooltipBorder: '#343947',
};

const build = (tones: Tones): ChartTheme => ({
  graphicalItems: tones.series.map((color) => ({
    fill: color,
    stroke: color,
    strokeWidth: 2,
    fillOpacity: 1,
    active: { fill: tones.page, stroke: color, strokeWidth: 2 },
  })),
  pageBackground: tones.page,
  barBackground: { fill: tones.shade },
  brush: { fill: tones.shade, stroke: tones.strong },
  // The names stand on their own.
  axis: { stroke: 'none' },
  errorBar: { stroke: tones.strong, strokeWidth: 1.5 },
  grid: { stroke: tones.line, fill: 'none' },
  reference: { stroke: tones.strong, strokeWidth: 1, fill: tones.shade, fillOpacity: 0.85 },
  cursor: { stroke: tones.tooltipBorder, fill: tones.shade, fillOpacity: 0.8 },
  legend: { wrapperStyle: { color: tones.text } },
  tooltip: {
    contentStyle: {
      margin: 0,
      padding: '8px 10px',
      backgroundColor: tones.tooltip,
      border: `1px solid ${tones.tooltipBorder}`,
      borderRadius: 8,
      whiteSpace: 'nowrap',
    },
    itemStyle: { display: 'block', paddingTop: 3, paddingBottom: 3 },
    labelStyle: { margin: 0, fontWeight: 600 },
  },
  typography: { color: tones.text, fontSize: 12 },
  shape: { barRadius: 6, lineCap: 'round', lineJoin: 'round', sectorRadius: 4, tooltipRadius: 8 },
});

const follow = (key: Exclude<keyof Tones, 'series'>) => `light-dark(${light[key]}, ${dark[key]})`;

/** The look of the charts on the website of svelcharts: no lines at the axes, a quiet grid and round corners. */
export const modernLight: ChartTheme = build(light);
/** The same for a dark page. Its background is meant to be close to `#14161f`. */
export const modernDark: ChartTheme = build(dark);
/**
 * One of the two, as the page asks for with the CSS property `color-scheme`. The browser chooses, so that nothing has to
 * be drawn again. Needs Chrome 123, Firefox 120 or Safari 17.5.
 */
export const modernAuto: ChartTheme = build({
  series: light.series.map((color, i) => `light-dark(${color}, ${dark.series[i]})`),
  text: follow('text'),
  page: follow('page'),
  line: follow('line'),
  shade: follow('shade'),
  strong: follow('strong'),
  tooltip: follow('tooltip'),
  tooltipBorder: follow('tooltipBorder'),
});
