import type { Snippet } from 'svelte';
import type { TickFormatter } from '../core/cartesian/CartesianAxis.js';
import type { AxisId } from '../core/state/cartesianAxisSlice.js';
import type { CustomScaleDefinition } from '../core/util/scale/CustomScaleDefinition.js';
import type {
  AxisDomain,
  AxisDomainTypeInput,
  AxisInterval,
  AxisTick,
  CartesianTickItem,
  DataKey,
  ScaleType,
} from '../core/util/types.js';
import type { LabelProp } from '../component/Label.svelte';
import type { TextProps } from '../component/Text.svelte';
import type { ItemEventProps } from '../state/itemEvents.js';
import type { SvgProps } from '../types.js';

/** What a `tick` snippet receives. Pass it on to `<Text>` to keep the default look. */
export type AxisTickContentProps = TextProps & {
  x: number;
  y: number;
  index: number;
  payload: CartesianTickItem;
  visibleTicksCount: number;
  tickFormatter?: TickFormatter;
};

/** The scales of d3-scale for dates. They take numbers too, but return dates. */
export interface DateScale {
  (value: Date | number): number | undefined;
  domain(): Date[];
  range(): ReadonlyArray<number>;
  copy(): DateScale;
}

/** Props that XAxis and YAxis share. */
export interface CartesianAxisProps
  extends
    ItemEventProps<CartesianTickItem>,
    Omit<
      SvgProps<SVGTextElement>,
      'width' | 'height' | 'orientation' | 'children' | 'offset' | keyof ItemEventProps<unknown>
    > {
  /** Which value of a data entry belongs on this axis. */
  dataKey?: DataKey<any>; // eslint-disable-line @typescript-eslint/no-explicit-any
  /** `category`: evenly spaced values. `number`: a continuous range. */
  type?: AxisDomainTypeInput;
  /** Hides the axis and takes no space for it. Its scale still applies. */
  hide?: boolean;
  /** First and last value, for example `[0, 'dataMax + 10']`. */
  domain?: AxisDomain;
  /** A name, or a scale of d3-scale such as `scaleTime()`. */
  scale?: ScaleType | CustomScaleDefinition<any> | DateScale; // eslint-disable-line @typescript-eslint/no-explicit-any
  /** Exact ticks to show. Calculated by default. */
  ticks?: ReadonlyArray<AxisTick>;
  tickCount?: number;
  /** How to calculate round ticks. */
  niceTicks?: 'auto' | 'adaptive' | 'snap125' | 'none';
  /** Which ticks to leave out when they do not all fit. A number leaves out that many in between. */
  interval?: AxisInterval;
  /** Smallest gap between two labels in pixels. */
  minTickGap?: number;
  tickFormatter?: TickFormatter;
  /** False hides the labels, an object sets attributes of the text, a snippet draws them. */
  tick?: boolean | TextProps | Snippet<[AxisTickContentProps]>;
  tickLine?: boolean | SvgProps<SVGLineElement>;
  axisLine?: boolean | SvgProps<SVGLineElement>;
  tickSize?: number;
  /** Gap between tick and label. */
  tickMargin?: number;
  /** Rotates the labels, in degrees. */
  angle?: number;
  unit?: string;
  /** Name of the values, shown in the tooltip of scatter charts. */
  name?: string;
  /** Draws the labels on the inner side of the axis. */
  mirror?: boolean;
  reversed?: boolean;
  allowDecimals?: boolean;
  allowDuplicatedCategory?: boolean;
  allowDataOverflow?: boolean;
  /** Lets hidden series count towards the domain. */
  includeHidden?: boolean;
  /** Title of the axis: text, attributes of a `<Label>`, or a snippet. */
  label?: LabelProp;
  zIndex?: number;
  children?: Snippet;
}

export type { AxisId };
