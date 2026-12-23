import { prefersReducedMotion } from 'svelte/motion';

export interface AppearOptions {
  isActive: boolean | 'auto';
  begin: number;
  duration: number;
  /** When a shape starts, as a share of the time until the last one does. */
  delayOf: (index: number) => number;
}

/** The browser animates by itself, without a render for every frame. More shapes than this appear at once. */
const TOO_MANY = 3000;

/** Lets the children of an element come in one after the other. Shapes that come later are just there. */
export function appear(element: Element, { isActive, begin, duration, delayOf }: AppearOptions): () => void {
  const isOn = isActive === 'auto' ? !prefersReducedMotion.current : isActive;
  const { children } = element;
  if (!isOn || duration <= 0 || children.length > TOO_MANY) return () => {};
  const animations = Array.from(children, (child, i) =>
    child.animate(
      [
        { opacity: 0, transform: 'scale(0.5)' },
        { opacity: 1, transform: 'none' },
      ],
      {
        delay: begin + delayOf(i) * duration * 0.6,
        duration: duration * 0.4,
        easing: 'cubic-bezier(0.2, 0.8, 0.3, 1)',
        fill: 'backwards',
      },
    ),
  );
  return () => {
    for (const animation of animations) animation.cancel();
  };
}
