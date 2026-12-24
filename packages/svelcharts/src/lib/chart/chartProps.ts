import type { Snippet } from 'svelte';
import type { CartesianLayout, Margin, Percent, PolarLayout, StackOffsetType } from '../core/util/types.js';
import type { BaseValue } from '../core/cartesian/Area.js';
import type { StyleObject } from '../core/util/style.js';
import type { SyncMethod } from '../core/synchronisation/types.js';
import type { SyncId } from '../state/sync.js';
import type { ChartEventProps } from '../state/events.js';
import type { ChartTheme } from '../theme/ChartTheme.js';
import type { SvgProps } from '../types.js';

/** Props that all charts with axes have in common. */
export interface ChartProps
  extends
    ChartEventProps,
    Omit<SvgProps<SVGSVGElement>, keyof ChartEventProps | 'width' | 'height' | 'style' | 'title'> {
  /** One object per data point. */
  data?: ReadonlyArray<unknown>;
  /** Pixels, or a percentage of the parent. Not needed inside a ResponsiveContainer. */
  width?: number | Percent;
  height?: number | Percent;
  /** Fills the parent and follows its size. */
  responsive?: boolean;
  margin?: Partial<Margin>;
  /**
   * Space on both sides of the bars of a category, in pixels or as a percentage of a category. So `10%` leaves a fifth of
   * the chart empty, and `25%` a half.
   */
  barCategoryGap?: number | string;
  /** Space between bars of the same category. */
  barGap?: number | string;
  /** Thickness of all bars that do not set their own. */
  barSize?: number | string;
  maxBarSize?: number;
  /** How to stack: `'expand'` fills the height with shares, `'sign'` stacks negative values downwards. */
  stackOffset?: StackOffsetType;
  reverseStackOrder?: boolean;
  /** Charts with the same id show their tooltip, and move their brush, together. */
  syncId?: SyncId;
  /** How to find the same point in the other chart: by position, by the value on the axis, or by a function. */
  syncMethod?: SyncMethod;
  /** Arrow keys move the tooltip, and screen readers are told about it. On by default. */
  accessibilityLayer?: boolean;
  /** Accessible name. */
  title?: string;
  desc?: string;
  /** The look of the whole chart, for example `darkTheme`. By default the one of the `<ThemeProvider>` around it. */
  theme?: ChartTheme | null;
  /** Style of the element around the svg. */
  style?: StyleObject;
  svgRef?: SVGSVGElement | null;
  children?: Snippet;
}

export interface CartesianChartProps extends ChartProps {
  /** `'vertical'` swaps the axes: categories run down the side. */
  layout?: CartesianLayout;
  /** Where the filling of areas ends, unless they set their own. */
  baseValue?: BaseValue;
}

export interface PolarChartProps extends ChartProps {
  /** `'centric'`: the categories go around the center. `'radial'`: they are rings around it. */
  layout?: PolarLayout;
  /** Center of the chart, in pixels or as a percentage of its size. */
  cx?: number | string;
  cy?: number | string;
  /** Where the angle axis starts, in degrees: 0 is on the right, and it goes counterclockwise. */
  startAngle?: number;
  endAngle?: number;
  /** Radius where the radius axis starts, in pixels or as a percentage of the largest one that fits. */
  innerRadius?: number | string;
  outerRadius?: number | string;
}

/** Props of the charts that are a drawing of their own, without axes and series. */
export interface DiagramProps extends Omit<
  SvgProps<SVGSVGElement>,
  'width' | 'height' | 'style' | 'title' | 'data' | keyof ChartEventProps
> {
  /** Pixels, or a percentage of the parent. Not needed inside a ResponsiveContainer. */
  width?: number | Percent;
  height?: number | Percent;
  /** Fills the parent and follows its size. */
  responsive?: boolean;
  margin?: Partial<Margin>;
  /** Arrow keys move the tooltip, and screen readers are told about it. On by default. */
  accessibilityLayer?: boolean;
  /** Accessible name. */
  title?: string;
  desc?: string;
  /** The look of the whole chart, for example `darkTheme`. By default the one of the `<ThemeProvider>` around it. */
  theme?: ChartTheme | null;
  /** Style of the element around the svg. */
  style?: StyleObject;
  svgRef?: SVGSVGElement | null;
  /** `<Tooltip>`, `<LabelList>` and your own components. */
  children?: Snippet;
}
