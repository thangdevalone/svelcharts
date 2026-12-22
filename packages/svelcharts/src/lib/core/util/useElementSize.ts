// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/util/useElementSize.ts (the parts that need no React)

import type { Size } from './types.js';

/**
 * Which box of an element to measure.
 *
 * - `content-box`: without padding, border, and scrollbar. A chart renders inside this box.
 * - `border-box`: including padding and border. This is how much space an element takes up, for example a Legend.
 *
 * @see {@link https://developer.mozilla.org/en-US/docs/Web/CSS/box-sizing}
 */
export type MeasuredBox = 'content-box' | 'border-box';

function parsePixels(value: string): number {
  const parsed = parseFloat(value);
  return Number.isNaN(parsed) ? 0 : parsed;
}

function isPixels(value: string): boolean {
  return value.endsWith('px');
}

/**
 * Measures the border box from the computed style, keeping fractional pixels.
 * `offsetWidth` and `offsetHeight` would round to whole pixels, which moves whatever is positioned around the element.
 *
 * @param element the element to measure
 * @param computedStyle the computed style of the element
 * @returns the width and height of the border box
 */
function getBorderBoxSize(element: HTMLElement, computedStyle: CSSStyleDeclaration): Size {
  if (element.getClientRects().length === 0 || !isPixels(computedStyle.width) || !isPixels(computedStyle.height)) {
    /*
     * The computed size is not a used layout size. This happens when the element has no layout box
     * (`display: none` on it or on an ancestor), where the computed style still has any width and height
     * set in CSS, but offsetWidth and offsetHeight are 0. It also happens for `auto` on an inline element,
     * and in jsdom, which does no layout.
     */
    return { width: element.offsetWidth, height: element.offsetHeight };
  }
  const width = parsePixels(computedStyle.width);
  const height = parsePixels(computedStyle.height);
  if (computedStyle.boxSizing === 'border-box') {
    return { width, height };
  }
  return {
    width:
      width +
      parsePixels(computedStyle.paddingLeft) +
      parsePixels(computedStyle.paddingRight) +
      parsePixels(computedStyle.borderLeftWidth) +
      parsePixels(computedStyle.borderRightWidth),
    height:
      height +
      parsePixels(computedStyle.paddingTop) +
      parsePixels(computedStyle.paddingBottom) +
      parsePixels(computedStyle.borderTopWidth) +
      parsePixels(computedStyle.borderBottomWidth),
  };
}

/**
 * Measures the layout size of an element.
 *
 * Unlike `getBoundingClientRect()`, this reads the layout size, which CSS transforms do not affect.
 * An element that mounts inside a scaled parent (for example during an animation) gets its real size,
 * and the size stays right after the transform goes away, even though ResizeObserver does not fire then.
 *
 * The content box is in whole pixels, because charts render at whole pixel sizes.
 * The border box keeps fractional pixels, because other elements are positioned around it.
 *
 * @param element the element to measure
 * @param box which box to measure
 * @returns the width and height of the box
 */
export function getElementSize(element: HTMLElement, box: MeasuredBox): Size {
  const computedStyle = window.getComputedStyle(element);
  if (box === 'border-box') {
    return getBorderBoxSize(element, computedStyle);
  }
  // clientWidth and clientHeight include padding, but not border or scrollbar
  const horizontalPadding = parsePixels(computedStyle.paddingLeft) + parsePixels(computedStyle.paddingRight);
  const verticalPadding = parsePixels(computedStyle.paddingTop) + parsePixels(computedStyle.paddingBottom);
  return {
    width: Math.max(0, Math.round(element.clientWidth - horizontalPadding)),
    height: Math.max(0, Math.round(element.clientHeight - verticalPadding)),
  };
}

export function hasSignificantChange(previous: Size, next: Size, threshold: number): boolean {
  return Math.abs(previous.width - next.width) > threshold || Math.abs(previous.height - next.height) > threshold;
}
