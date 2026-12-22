import type { Snippet } from 'svelte';
import type { ClassValue, DOMAttributes } from 'svelte/elements';
import type { SVGElementPropKeysType } from './core/util/svgPropertiesNoEvents.js';
import type { StyleObject } from './core/util/style.js';

type AttributeValue = string | number | boolean | null | undefined;

/** SVG attributes in Recharts' camelCase spelling, DOM events in Svelte's lowercase spelling. */
export type SvgProps<Target extends EventTarget = SVGElement> = {
  [Key in Exclude<SVGElementPropKeysType, 'className' | 'style' | 'key' | 'ref'>]?: AttributeValue;
} & Omit<DOMAttributes<Target>, 'children'> & {
    [key: `data-${string}`]: unknown;
    class?: ClassValue;
    style?: StyleObject | string | null;
    children?: Snippet;
  };

export interface CartesianViewBox {
  x?: number;
  y?: number;
  width?: number;
  height?: number;
}
