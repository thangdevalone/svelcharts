import { afterEach, expect, it } from 'vitest';
import { getElementSize } from 'svelcharts-src/core/util/useElementSize.js';

let element: HTMLElement;

const create = (style: string) => {
  element = document.body.appendChild(document.createElement('div'));
  element.style.cssText = style;
  return element;
};

afterEach(() => element.remove());

it('measures the box and ignores a CSS transform, which only scales what is painted', () => {
  create('width:100px;height:40px;padding:10px;border:3px solid;transform:scale(2)');
  expect(getElementSize(element, 'border-box')).toEqual({ width: 126, height: 66 });
  expect(getElementSize(element, 'content-box')).toEqual({ width: 100, height: 40 });
});

it('reports nothing for a hidden element', () => {
  create('display:none;width:100px;height:40px');
  expect(getElementSize(element, 'content-box')).toEqual({ width: 0, height: 0 });
});
