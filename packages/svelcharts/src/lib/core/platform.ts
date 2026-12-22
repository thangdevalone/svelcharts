/**
 * Stand-ins for the React types that appear in signatures of ported functions. The names are kept, so that ported code
 * can be compared with the original line by line.
 */
import type { SVGElementPropKeysType } from './util/svgPropertiesNoEvents.js';

export type CSSProperties = Record<string, any>;

/** Something a component can render. Pure code only passes it along. */
export type ReactNode = any;

/** Only `props` is ever read: the props of a `Cell`. */
export interface ReactElement<Props = any> {
  props: Props;
}

export type ComponentType<Props = any> = (...args: any[]) => Props extends never ? never : any;

export type SVGProps<_Element = SVGElement> = { [Key in SVGElementPropKeysType]?: any };

/** Svelte has no elements to tell apart from other values. */
export const isValidElement = (_value: unknown): _value is ReactElement => false;
