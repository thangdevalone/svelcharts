import { untrack } from 'svelte';
import type { Size } from '../core/util/types.js';
import { getElementSize, type MeasuredBox } from '../core/util/useElementSize.js';

type Callback = () => void;
const callbacks = new Map<Element, Callback>();
let observer: ResizeObserver | undefined;

/** All charts of a page share one ResizeObserver. */
function observe(element: HTMLElement, callback: Callback): () => void {
  if (typeof ResizeObserver === 'undefined') return () => {};
  observer ??= new ResizeObserver((entries) => {
    for (const { target } of entries) callbacks.get(target)?.();
  });
  callbacks.set(element, callback);
  observer.observe(element);
  return () => {
    callbacks.delete(element);
    observer?.unobserve(element);
    if (callbacks.size === 0) {
      observer?.disconnect();
      observer = undefined;
    }
  };
}

/** Reports the size now and whenever it changes. Returns a function that stops it. */
export function watchElementSize(
  element: HTMLElement,
  box: MeasuredBox,
  onSize: (size: Size) => void,
  delay = 0,
): () => void {
  let timeout: ReturnType<typeof setTimeout> | undefined;
  const report = () => onSize(getElementSize(element, box));
  // An effect that starts watching must not depend on what the callback reads, or its own result would restart it.
  untrack(report);
  const stop = observe(element, () => {
    if (delay <= 0) return report();
    clearTimeout(timeout);
    timeout = setTimeout(report, delay);
  });
  return () => {
    clearTimeout(timeout);
    stop();
  };
}
