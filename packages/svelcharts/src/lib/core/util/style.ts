/** CSS properties that take a bare number. Same list as React DOM, so a style object means the same in both. */
const unitlessProperties = new Set([
  'animationIterationCount',
  'aspectRatio',
  'borderImageOutset',
  'borderImageSlice',
  'borderImageWidth',
  'boxFlex',
  'boxFlexGroup',
  'boxOrdinalGroup',
  'columnCount',
  'columns',
  'flex',
  'flexGrow',
  'flexPositive',
  'flexShrink',
  'flexNegative',
  'flexOrder',
  'gridArea',
  'gridRow',
  'gridRowEnd',
  'gridRowSpan',
  'gridRowStart',
  'gridColumn',
  'gridColumnEnd',
  'gridColumnSpan',
  'gridColumnStart',
  'fontWeight',
  'lineClamp',
  'lineHeight',
  'opacity',
  'order',
  'orphans',
  'scale',
  'tabSize',
  'widows',
  'zIndex',
  'zoom',
  'fillOpacity',
  'floodOpacity',
  'stopOpacity',
  'strokeDasharray',
  'strokeDashoffset',
  'strokeMiterlimit',
  'strokeOpacity',
  'strokeWidth',
  'WebkitLineClamp',
]);

export type StyleObject = Record<string, string | number | null | undefined>;

const toCssName = (property: string) =>
  property.startsWith('--')
    ? property
    : property.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`).replace(/^ms-/, '-ms-');

/** Whether a value would end its property and begin another one, which it can do nowhere in React. */
const endsEarly = (value: string) => value.replace(/"[^"]*"|'[^']*'|\([^()]*\)/g, '').includes(';');

/** Accepts a React-style object or a CSS string and returns a CSS string. */
export function toStyleString(style: StyleObject | string | null | undefined): string | undefined {
  if (style == null || typeof style === 'string') {
    return style || undefined;
  }
  let css = '';
  for (const property of Object.keys(style)) {
    const value = style[property];
    if (value == null || value === '' || (typeof value === 'string' && value.includes(';') && endsEarly(value)))
      continue;
    const needsPx =
      typeof value === 'number' && value !== 0 && !property.startsWith('--') && !unitlessProperties.has(property);
    css += `${toCssName(property)}:${needsPx ? `${value}px` : value};`;
  }
  return css || undefined;
}
