import type { GraphicalItemStyle, LabelTheme, RechartsTheme } from '../core/theme/RechartsTheme.js';

export type { GraphicalItemStyle, LabelTheme };

/** How round things are. An explicit prop, such as `radius` of a Bar, always wins. */
export interface ShapeStyle {
  /** Rounds the end of the bars, not their foot. In a stack, only the outer ends are round. */
  barRadius?: number;
  /** Ends of lines, for example `'round'`. */
  lineCap?: 'butt' | 'round' | 'square';
  /** Corners of lines, and of areas and radars. */
  lineJoin?: 'miter' | 'round' | 'bevel';
  /** Corners of the sectors of Pie, RadialBar and SunburstChart. */
  sectorRadius?: number;
  tooltipRadius?: number;
}

/**
 * The look of a whole chart. With `graphicalItems`, the theme replaces the default look: what it leaves out has no style
 * at all. Without, it changes only what it names.
 */
export interface ChartTheme extends Partial<RechartsTheme> {
  shape?: ShapeStyle;
}

/** Round bars, lines, sectors and tooltip. Works on its own, and with a theme: `{ ...darkTheme, ...rounded }`. */
export const rounded: ChartTheme = {
  shape: { barRadius: 6, lineCap: 'round', lineJoin: 'round', sectorRadius: 6, tooltipRadius: 8 },
};
