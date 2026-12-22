// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/component/DefaultLegendContent.tsx (the parts that need no React)

import type { RechartsFill } from '../fill/RechartsFill.js';
import type { ReactElement, ReactNode } from '../platform.js';
import type { DataKey, LegendType, SymbolType } from '../util/types.js';

/**
 * @public
 */
export type HorizontalAlignmentType = 'center' | 'left' | 'right';

/**
 * @public
 */
export type VerticalAlignmentType = 'top' | 'bottom' | 'middle';

export type Formatter = (value: any, entry: LegendPayload, index: number) => ReactNode;

/**
 * @public
 */
export interface LegendPayload {
  /**
   * This is the text that will be displayed in the legend in the DOM.
   * If undefined, the text will not be displayed, so the icon will be rendered without text.
   */
  value: string | undefined;
  type?: LegendType;
  color?: string;
  /**
   * Different graphical items put different information in the payload object
   * so double check in runtime what are you getting here.
   */
  payload?: object;
  formatter?: Formatter;
  inactive?: boolean;
  legendIcon?: ReactElement<SVGElement>;
  dataKey?: DataKey<any>;
  /**
   * The dots of the graphical item, if it draws one of the predefined symbols at its data points.
   * The legend icon then draws the same symbol, with the same colors as the dots.
   */
  dot?: LegendPayloadDot;
  /**
   * The fill object of the graphical item, if it paints its shapes with an SVG definition.
   * The `rect` icon, and the icons of filled symbols, draw the same definition with the base color in `color`.
   * Inactive items draw the plain inactive color.
   *
   * @since 3.11
   */
  fill?: RechartsFill;
}

/**
 * The dots that a graphical item draws at its data points, as the legend icon needs them.
 *
 * @since 3.11
 * @public
 */
export interface LegendPayloadDot {
  /**
   * The predefined symbol drawn at each data point.
   */
  symbol: SymbolType;
  /**
   * Fill of the dots, as they render in the chart, including the theme.
   */
  fill?: string;
  /**
   * Stroke of the dots, as they render in the chart, including the theme.
   */
  stroke?: string;
}
