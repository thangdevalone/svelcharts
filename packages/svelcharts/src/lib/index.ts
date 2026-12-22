export { default as LineChart, type LineChartProps } from './chart/LineChart.svelte';
export type { CartesianChartProps } from './chart/CartesianChart.svelte';

export {
  default as CartesianGrid,
  type CartesianGridProps,
  type GridLineProps,
} from './cartesian/CartesianGrid.svelte';
export { default as Line, type LineDotProps, type LineProps } from './cartesian/Line.svelte';
export { default as XAxis, type XAxisProps } from './cartesian/XAxis.svelte';
export { default as YAxis, type YAxisProps } from './cartesian/YAxis.svelte';
export type { AxisTickContentProps } from './cartesian/axisTypes.js';

export {
  default as DefaultLegendContent,
  type DefaultLegendContentProps,
  type LegendPayload,
} from './component/DefaultLegendContent.svelte';
export {
  default as DefaultTooltipContent,
  type DefaultTooltipContentProps,
} from './component/DefaultTooltipContent.svelte';
export { default as Legend, type LegendProps } from './component/Legend.svelte';
export { default as ResponsiveContainer, type ResponsiveContainerProps } from './component/ResponsiveContainer.svelte';
export { default as Text, type TextProps } from './component/Text.svelte';
export {
  default as Tooltip,
  type CursorProps,
  type TooltipContentProps,
  type TooltipProps,
} from './component/Tooltip.svelte';

export { default as Layer, type LayerProps } from './container/Layer.svelte';
export { default as Surface, type SurfaceProps } from './container/Surface.svelte';

export { default as Cross, type CrossProps } from './shape/Cross.svelte';
export { default as Curve, type CurveProps, type CurveType } from './shape/Curve.svelte';
export { default as Dot, type DotProps } from './shape/Dot.svelte';
export { default as Symbols, type SymbolsProps, type SymbolType } from './shape/Symbols.svelte';

export { registerScale } from './core/util/scale/registry.js';
export { matchAppend, matchByDataKey, matchByIndex } from './core/animation/matchBy.js';
export type { ChartEventHandler, MouseHandlerDataParam } from './state/events.js';
export type { TooltipIndex, TooltipPayload, TooltipPayloadEntry } from './core/state/tooltipSlice.js';
export type { CartesianViewBox, SvgProps } from './types.js';
