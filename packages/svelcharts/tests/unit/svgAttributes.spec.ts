import { describe, expect, it } from 'vitest';
import { toStyleString } from '../../src/lib/core/util/style.js';
import { toSvgAttributes } from '../../src/lib/core/util/svgAttributes.js';
import { attributeOf } from '../../src/lib/core/util/svgNames.js';
import { SVGElementPropKeys, svgPropertiesNoEvents } from '../../src/lib/core/util/svgPropertiesNoEvents.js';

// That every name is spelled as React spells it is checked against React itself, in packages/parity.

describe('toSvgAttributes', () => {
  it('converts presentation attributes and leaves camelCase SVG attributes alone', () => {
    expect(toSvgAttributes({ strokeWidth: 2, fillOpacity: 0.5, gradientUnits: 'userSpaceOnUse' })).toEqual({
      'stroke-width': 2,
      'fill-opacity': 0.5,
      gradientUnits: 'userSpaceOnUse',
    });
  });

  it('accepts DOM spelling, aria and data attributes', () => {
    const props = { 'stroke-width': 2, 'aria-label': 'x', 'data-id': 1 };
    expect(toSvgAttributes(props)).toEqual(props);
  });

  it('drops chart props, and event names that do not hold a function', () => {
    expect(toSvgAttributes({ dataKey: 'uv', payload: {}, onclick: 'alert(1)', className: 'x', style: {} })).toEqual({});
  });

  it('passes event handlers and attachments', () => {
    const attachment = Symbol('attachment');
    const handler = () => {};
    const props = { onclick: handler, [attachment]: handler };
    expect(toSvgAttributes(props)).toEqual(props);
  });
});

describe('svgPropertiesNoEvents', () => {
  it('knows every name of Recharts and no other', () => {
    const others = SVGElementPropKeys.filter((key) => !key.startsWith('aria-'));
    expect([...attributeOf.keys()].sort()).toEqual([...others].sort());
  });

  it('keeps the names and removes handlers', () => {
    expect(svgPropertiesNoEvents({ strokeWidth: 1, onclick: () => {}, dataKey: 'a' })).toEqual({ strokeWidth: 1 });
  });

  it.each([true, false])('returns an empty object for %s', (value) => {
    expect(svgPropertiesNoEvents(value)).toEqual({});
  });
});

describe('toStyleString', () => {
  it('adds px where React would', () => {
    expect(toStyleString({ fontSize: 12, opacity: 0.5, margin: 0, '--gap': 3 })).toBe(
      'font-size:12px;opacity:0.5;margin:0;--gap:3;',
    );
  });

  it('skips empty values and passes strings through', () => {
    expect(toStyleString({ color: undefined, fill: null, stroke: '' })).toBeUndefined();
    expect(toStyleString('color: red')).toBe('color: red');
  });
});
