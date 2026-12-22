import { flushSync } from 'svelte';
import { useClock } from 'svelcharts-src/animation/ticker.js';

export const settle = async () => {
  for (let i = 0; i < 3; i++) {
    flushSync();
    await new Promise(requestAnimationFrame);
  }
  flushSync();
};

/** Animations then only move when the returned function says what time it is. */
export function fakeClock(): { advanceTo: (time: number) => void; restore: () => void } {
  let now = 0;
  let next: (() => void) | undefined;
  const restore = useClock({
    now: () => now,
    requestFrame: (callback) => {
      next = callback;
      return 1;
    },
    cancelFrame: () => (next = undefined),
  });
  const advanceTo = (time: number) => {
    now = time;
    const callback = next;
    next = undefined;
    callback?.();
    flushSync();
  };
  return { advanceTo, restore };
}

/** Sends a mouse event to the middle of an element, or to a place in it. */
export async function send(element: Element, type: string, at?: { x: number; y: number }) {
  const { left, top, width, height } = element.getBoundingClientRect();
  const { x, y } = at ?? { x: width / 2, y: height / 2 };
  const options = { clientX: left + x, clientY: top + y, bubbles: !/enter|leave/.test(type) };
  element.dispatchEvent(new MouseEvent(type, options));
  await settle();
}

export function readTooltip(target: Element): string {
  const box = target.querySelector<HTMLElement>('.recharts-tooltip-wrapper')!;
  return box.style.visibility === 'visible' ? box.textContent!.trim() : '';
}
