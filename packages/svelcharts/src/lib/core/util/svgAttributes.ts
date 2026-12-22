import { isDataAttribute, isSvgElementPropKey } from './svgPropertiesNoEvents.js';

/**
 * Props whose DOM attribute is spelled differently. Everything else, `viewBox` or `gradientUnits` for example,
 * keeps its camelCase name in SVG, so converting mechanically would be wrong.
 */
const kebabProps = [
  'accentHeight',
  'alignmentBaseline',
  'arabicForm',
  'baselineShift',
  'capHeight',
  'clipPath',
  'clipRule',
  'colorInterpolation',
  'colorInterpolationFilters',
  'colorProfile',
  'colorRendering',
  'dominantBaseline',
  'enableBackground',
  'fillOpacity',
  'fillRule',
  'floodColor',
  'floodOpacity',
  'fontFamily',
  'fontSize',
  'fontSizeAdjust',
  'fontStretch',
  'fontStyle',
  'fontVariant',
  'fontWeight',
  'glyphName',
  'glyphOrientationHorizontal',
  'glyphOrientationVertical',
  'horizAdvX',
  'horizOriginX',
  'imageRendering',
  'letterSpacing',
  'lightingColor',
  'markerEnd',
  'markerMid',
  'markerStart',
  'overlinePosition',
  'overlineThickness',
  'paintOrder',
  'pointerEvents',
  'renderingIntent',
  'shapeRendering',
  'stopColor',
  'stopOpacity',
  'strikethroughPosition',
  'strikethroughThickness',
  'strokeDasharray',
  'strokeDashoffset',
  'strokeLinecap',
  'strokeLinejoin',
  'strokeMiterlimit',
  'strokeOpacity',
  'strokeWidth',
  'textAnchor',
  'textDecoration',
  'textRendering',
  'underlinePosition',
  'underlineThickness',
  'unicodeBidi',
  'unicodeRange',
  'unitsPerEm',
  'vAlphabetic',
  'vHanging',
  'vIdeographic',
  'vMathematical',
  'vectorEffect',
  'vertAdvY',
  'vertOriginX',
  'vertOriginY',
  'wordSpacing',
  'writingMode',
  'xHeight',
];

const attributeNames = new Map<string, string>([
  ...kebabProps.map((prop): [string, string] => [prop, prop.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)]),
  ['tabIndex', 'tabindex'],
  ['xlinkActuate', 'xlink:actuate'],
  ['xlinkArcrole', 'xlink:arcrole'],
  ['xlinkHref', 'xlink:href'],
  ['xlinkRole', 'xlink:role'],
  ['xlinkShow', 'xlink:show'],
  ['xlinkTitle', 'xlink:title'],
  ['xlinkType', 'xlink:type'],
  ['xmlBase', 'xml:base'],
  ['xmlLang', 'xml:lang'],
  ['xmlSpace', 'xml:space'],
  ['xmlnsXlink', 'xmlns:xlink'],
]);

/** Handled by the components themselves, or meaningful only to React. */
const reservedProps = new Set(['className', 'style', 'key', 'ref']);

export function toAttributeName(prop: string): string {
  return attributeNames.get(prop) ?? prop;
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

const kebabAttributes = new Set(attributeNames.values());

const isKebabAttribute = (key: string) => kebabAttributes.has(key);
