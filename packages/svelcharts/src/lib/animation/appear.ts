import { prefersReducedMotion } from 'svelte/motion';

export interface AppearOptions {
  isActive: boolean | 'auto';
  begin: number;
  duration: number;
  /** When a shape starts, as a share of the time until the last one does. */
  delayOf: (index: number) => number;
  /** Size at the start, as a share of the final one. */
  size: number;
}

/** The browser animates by itself, without a render for every frame. More shapes than this appear at once. */
const TOO_MANY = 3000;

/** Lets the children of an element come in one after the other. Shapes that come later are just there. */
export function appear(element: Element, { isActive, begin, duration, delayOf, size }: AppearOptions): () => void {
  const isOn = isActive === 'auto' ? !prefersReducedMotion.current : isActive;
  const { children } = element;
  if (!isOn || duration <= 0 || children.length > TOO_MANY) return () => {};
  const animations = Array.from(children, (child, i) =>
    child.animate(
      [
        { opacity: 0, transform: `scale(${size})` },
        { opacity: 1, transform: 'none' },
      ],
      {
        delay: begin + delayOf(i) * duration * 0.5,
        duration: duration * 0.5,
        easing: 'ease-out',
        fill: 'backwards',
      },
    ),
  );
  return () => {
    for (const animation of animations) animation.cancel();
  };
}
