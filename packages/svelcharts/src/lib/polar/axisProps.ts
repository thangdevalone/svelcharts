import type { Snippet } from 'svelte';
import type { TextProps } from '../component/Text.svelte';
import type { NiceTicksAlgorithm } from '../core/state/cartesianAxisSlice.js';
import type { CustomScaleDefinition } from '../core/util/scale/CustomScaleDefinition.js';
import type { AxisDomain, AxisDomainTypeInput, AxisTick, DataKey, ScaleType, TickItem } from '../core/util/types.js';
import type { SvgProps } from '../types.js';

/** A handler of an axis: receives the tick and its index before the DOM event. */
type TickHandler = (tick: TickItem, index: number, event: MouseEvent) => void;
type MouseEventName = `on${
  'click' | 'mousedown' | 'mouseup' | 'mousemove' | 'mouseover' | 'mouseout' | 'mouseenter' | 'mouseleave'}`;

/** What a `tick` snippet receives. Pass it on to `<Text>` to keep the default look. */
export type PolarTickContentProps = TextProps & { x: number; y: number; index: number; payload: TickItem };

/** Props that PolarAngleAxis and PolarRadiusAxis share. */
export interface PolarAxisProps
  extends
    Omit<SvgProps<SVGTextElement>, MouseEventName | 'orientation' | 'children' | 'type' | 'radius' | 'angle' | 'scale'>,
    Partial<Record<MouseEventName, TickHandler>> {
  /** Which value of a data entry belongs on this axis. */
  dataKey?: DataKey<any>; // eslint-disable-line @typescript-eslint/no-explicit-any
  /** `category`: evenly spaced values. `number`: a continuous range. By default it follows from the layout. */
  type?: AxisDomainTypeInput;
  /** Hides the axis. Its scale still applies. */
  hide?: boolean;
  /** First and last value, for example `[0, 'dataMax + 10']`. */
  domain?: AxisDomain;
  scale?: ScaleType | CustomScaleDefinition<any>; // eslint-disable-line @typescript-eslint/no-explicit-any
  /** Exact ticks to show. Calculated by default. */
  ticks?: ReadonlyArray<AxisTick>;
  tickCount?: number;
  /** How to calculate round ticks. */
  niceTicks?: NiceTicksAlgorithm;
  tickFormatter?: (value: any, index: number) => string; // eslint-disable-line @typescript-eslint/no-explicit-any
  /** False hides the labels, an object sets attributes of the text, a snippet draws them. */
  tick?: boolean | TextProps | Snippet<[PolarTickContentProps]>;
  axisLine?: boolean | SvgProps<SVGLineElement>;
  /** Name of the values. */
  name?: string;
  reversed?: boolean;
  allowDecimals?: boolean;
  zIndex?: number;
}
