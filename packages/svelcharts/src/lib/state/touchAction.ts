/**
 * With a tooltip, a finger that moves sideways explores the chart. Unless told otherwise, the browser takes that for a
 * gesture of its own: Chrome on Android goes back to the previous page. Scrolling the page up and down and zooming stay.
 */
export const SIDEWAYS_IS_OURS = 'pan-y pinch-zoom';

/** Whether the element is in a box that the user has to scroll sideways, which must stay possible. */
export function isInSidewaysScroller(element: Element): boolean {
  for (let box = element.parentElement; box && box !== document.body; box = box.parentElement) {
    if (box.scrollWidth > box.clientWidth && /auto|scroll/.test(getComputedStyle(box).overflowX)) return true;
  }
  return false;
}
