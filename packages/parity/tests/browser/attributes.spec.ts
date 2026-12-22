import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { toStyleString } from 'svelcharts/core/util/style.js';
import { SVGElementPropKeys } from 'svelcharts/core/util/svgPropertiesNoEvents.js';
import { toAttributeName } from 'svelcharts/core/util/svgAttributes.js';

describe('attribute names are spelled as React spells them', () => {
  const names = SVGElementPropKeys.filter((name) => !['className', 'style', 'key', 'ref'].includes(name));

  it.each(names)('%s', (name) => {
    const silence = vi.spyOn(console, 'error').mockImplementation(() => {});
    const markup = renderToStaticMarkup(createElement('g', { [name]: '1' }));
    silence.mockRestore();
    expect(markup).toBe(`<g ${toAttributeName(name)}="1"></g>`);
  });
});

it('style objects become the same CSS as in React', () => {
  const properties = [
    ...['fontSize', 'marginTop', 'lineHeight', 'opacity', 'zIndex', 'flexGrow', 'strokeWidth', 'strokeDasharray'],
    ...['letterSpacing', 'width', 'fontWeight', 'gridRow', 'columnGap', 'borderRadius', 'WebkitLineClamp', 'order'],
    ...['msTransform', '--custom-size', 'animationIterationCount', 'tabSize', 'scale', 'aspectRatio', 'columns'],
  ];
  for (const property of properties) {
    for (const value of [0, 3, 1.5, 'inherit']) {
      const silence = vi.spyOn(console, 'error').mockImplementation(() => {});
      const markup = renderToStaticMarkup(createElement('g', { style: { [property]: value } }));
      silence.mockRestore();
      expect(`<g style="${toStyleString({ [property]: value })!.replace(/;$/, '')}"></g>`).toBe(markup);
    }
  }
});
