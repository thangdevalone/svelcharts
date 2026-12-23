import type { Component } from 'svelte';
import type { RechartsLinearGradient, RechartsPattern } from '../core/fill/RechartsFill.js';
import LinearGradientDefinition from './LinearGradientDefinition.svelte';
import PatternDefinition from './PatternDefinition.svelte';

export {
  gradients,
  patterns,
  type RechartsGradientStop as GradientStop,
  type RechartsLinearGradient as LinearGradient,
  type RechartsPattern as Pattern,
} from '../core/fill/RechartsFill.js';

/** What the component of a fill receives. */
export interface FillDefinitionProps {
  /** Has to be the `id` of the element that paints, such as a `<linearGradient>`. */
  id: string;
  /** The plain colour of the shape. */
  color: string | undefined;
  /** Size of the area, if it is a single small one like the icon of a legend. */
  bounds?: { width: number; height: number };
}

/** A fill that is more than a colour. */
export interface FillObject {
  /** The plain colour, which the tooltip and labels use as well. Without one, that of the theme. */
  color?: string;
  /** Draws a `<linearGradient>`, a `<pattern>` or the like. See `linearGradient()` and `pattern()`. */
  definition: Component<FillDefinitionProps>;
}
/** A colour, or a gradient or pattern. */
export type Fill = string | FillObject;

const withValue = <Value>(Definition: Component<FillDefinitionProps & { value: Value }>, value: Value) =>
  ((anchor, props) =>
    Definition(anchor, {
      get id() {
        return props.id;
      },
      get color() {
        return props.color;
      },
      get bounds() {
        return props.bounds;
      },
      value,
    })) as Component<FillDefinitionProps>;

/** Lines, dots or symbols on top of the colour: `fill={{ definition: pattern(patterns.diagonal) }}`. */
export const pattern = (value: RechartsPattern) => withValue(PatternDefinition, value);

/** A colour that changes across the shape: `fill={{ definition: linearGradient(gradients.fadeDown) }}`. */
export const linearGradient = (value: RechartsLinearGradient) => withValue(LinearGradientDefinition, value);
