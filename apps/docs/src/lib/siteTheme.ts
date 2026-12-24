import type { ChartTheme } from 'svelcharts';

const adapt = (hex: string, dark: string) => `var(--c-${dark}, ${hex})`;

/** On a light page this changes nothing: these are the colours of a chart without a theme. */
export const siteTheme: ChartTheme = {
  axis: { stroke: adapt('#666', '666') },
  grid: { stroke: adapt('#ccc', 'c5c9d3') },
  cursor: { stroke: adapt('#ccc', 'c5c9d3'), fill: adapt('#ccc', 'e6e7eb') },
  pageBackground: adapt('#fff', 'ffffff'),
  brush: { stroke: adapt('#666', '666'), fill: adapt('#fff', 'ffffff') },
  tooltip: {
    contentStyle: {
      backgroundColor: 'var(--tooltip-background, #fff)',
      border: `1px solid ${adapt('#ccc', 'c5c9d3')}`,
    },
    itemStyle: { color: adapt('#000', '14161f') },
  },
};
