import type { Rotation } from './globe.js';

/** Degrees that the ball turns when the pointer crosses its radius. */
const TURN = 57.3;
const clampLatitude = (latitude: number) => Math.min(Math.max(latitude, -80), 80);

export interface SpinOptions {
  radius: () => number;
  /** Degrees per second. */
  speed: () => number;
  isStill: () => boolean;
}

/** Turns a globe: by itself, and by hand. */
export class GlobeSpin {
  readonly #options: SpinOptions;
  rotation = $state.raw<Rotation>([0, 0]);
  isHeld = $state(false);

  constructor(start: Rotation, options: SpinOptions) {
    this.rotation = start;
    this.#options = options;
  }

  turnTo([longitude, latitude]: Rotation): void {
    this.rotation = [((((longitude + 180) % 360) + 360) % 360) - 180, clampLatitude(latitude)];
  }

  listen(element: HTMLElement): () => void {
    const { radius, speed, isStill } = this.#options;
    let pointer: number | undefined;
    let last = { x: 0, y: 0, time: 0 };
    let [speedX, speedY] = [0, 0];
    let travelled = 0;
    let isOver = false;
    let isSeen = false;
    let frame: number | undefined;
    let before = 0;

    const run = (now: number) => {
      frame = undefined;
      const seconds = Math.min((now - before) / 1000, 0.05);
      before = now;
      if (!this.isHeld) {
        // The push of the hand fades, and what is left is the speed of its own.
        const fade = Math.exp(-seconds * 3.2);
        [speedX, speedY] = [speedX * fade, speedY * fade];
        const isPushed = Math.abs(speedX) + Math.abs(speedY) > 0.5;
        const own = isOver || isStill() ? 0 : speed();
        if (!isPushed) [speedX, speedY] = [0, 0];
        if (isPushed || own !== 0) {
          const [longitude, latitude] = this.rotation;
          this.turnTo([longitude + (speedX + own) * seconds, latitude + speedY * seconds]);
        }
        if (!isPushed && (own === 0 || !isSeen)) return;
      }
      if (isSeen) frame = requestAnimationFrame(run);
    };
    /** Costs nothing while the ball rests or cannot be seen. */
    const wake = () => {
      if (frame !== undefined || !isSeen) return;
      before = performance.now();
      frame = requestAnimationFrame(run);
    };

    const down = (event: PointerEvent) => {
      if (event.button !== 0 || pointer !== undefined) return;
      pointer = event.pointerId;
      last = { x: event.clientX, y: event.clientY, time: event.timeStamp };
      [speedX, speedY] = [0, 0];
      travelled = 0;
      this.isHeld = true;
    };
    const move = (event: PointerEvent) => {
      if (event.pointerId !== pointer) return;
      const degrees = TURN / Math.max(radius(), 1);
      const [dx, dy] = [event.clientX - last.x, event.clientY - last.y];
      travelled += Math.hypot(dx, dy);
      const [longitude, latitude] = this.rotation;
      this.turnTo([longitude - dx * degrees, latitude + dy * degrees]);
      const seconds = Math.max((event.timeStamp - last.time) / 1000, 0.004);
      speedX = speedX * 0.6 - ((dx * degrees) / seconds) * 0.4;
      speedY = speedY * 0.6 + ((dy * degrees) / seconds) * 0.4;
      last = { x: event.clientX, y: event.clientY, time: event.timeStamp };
    };
    const up = (event: PointerEvent) => {
      if (event.pointerId !== pointer) return;
      pointer = undefined;
      this.isHeld = false;
      // Whoever stops before letting go wants it to stay there.
      if (event.timeStamp - last.time > 80 || isStill()) [speedX, speedY] = [0, 0];
      wake();
    };
    const click = (event: MouseEvent) => {
      if (travelled > 5) event.stopImmediatePropagation();
      travelled = 0;
    };
    const enter = (event: PointerEvent) => (isOver = event.pointerType === 'mouse');
    const leave = () => {
      isOver = false;
      wake();
    };

    const observer = new IntersectionObserver(([entry]) => {
      isSeen = entry!.isIntersecting;
      wake();
    });
    observer.observe(element);
    const controller = new AbortController();
    const { signal } = controller;
    element.addEventListener('pointerdown', down, { signal });
    window.addEventListener('pointermove', move, { signal });
    window.addEventListener('pointerup', up, { signal });
    window.addEventListener('pointercancel', up, { signal });
    element.addEventListener('pointerenter', enter, { signal });
    element.addEventListener('pointerleave', leave, { signal });
    element.addEventListener('click', click, { signal, capture: true });
    return () => {
      controller.abort();
      observer.disconnect();
      if (frame !== undefined) cancelAnimationFrame(frame);
    };
  }
}
