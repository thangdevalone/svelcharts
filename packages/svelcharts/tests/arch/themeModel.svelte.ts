import type { ChartTheme } from 'svelcharts-src/index.js';

export class ThemeModel {
  around = $state.raw<ChartTheme | null | undefined>(undefined);
  theme = $state.raw<ChartTheme | null | undefined>(undefined);
  line = $state.raw<Record<string, unknown>>({});
  bar = $state.raw<Record<string, unknown>>({});
  animate = $state(false);
}
