import { attributeOf } from './svgNames.js';
import { isDataAttribute, isSvgElementPropKey } from './svgPropertiesNoEvents.js';

/** Handled by the components themselves, or meaningful only to React. */
const reservedProps = new Set(['className', 'style', 'key', 'ref']);

export function toAttributeName(prop: string): string {
  return prop === 'tabIndex' ? 'tabindex' : (attributeOf.get(prop) ?? prop);
}

const isEventHandler = (key: string, value: unknown) => key.startsWith('on') && typeof value === 'function';

/**
 * Turns component props into attributes for `{...spread}`: SVG, `aria-*` and `data-*` attributes and event handlers
 * pass, anything else is dropped. Names already in DOM spelling (`stroke-width`) are accepted as well.
 * Symbol keys carry Svelte attachments, so they pass too.
 */
export function toSvgAttributes(props: object): Record<PropertyKey, unknown> {
  const source = props as Record<PropertyKey, unknown>;
  const result: Record<PropertyKey, unknown> = {};
  for (const key of Reflect.ownKeys(source)) {
    if (typeof key === 'symbol') {
      result[key] = source[key];
    } else if (!reservedProps.has(key)) {
      if (isSvgElementPropKey(key) || isDataAttribute(key) || isKebabAttribute(key)) {
        result[toAttributeName(key)] = source[key];
      } else if (isEventHandler(key, source[key])) {
        result[key] = source[key];
      }
    }
  }
  return result;
}

/** `stroke-width`, and `tabindex`, which has no letter in between to tell it by. */
const kebabAttributes = new Set([...attributeOf.values(), 'tabindex']);

const isKebabAttribute = (key: string) => kebabAttributes.has(key);
