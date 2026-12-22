/** Where time comes from. Tests replace it, so that they can stop an animation half way. */
export interface Clock {
  now(): number;
  requestFrame(callback: () => void): number;
  cancelFrame(handle: number): void;
}

const browserClock: Clock = {
  now: () => performance.now(),
  requestFrame: (callback) => requestAnimationFrame(callback),
  cancelFrame: (handle) => cancelAnimationFrame(handle),
};

/** Called on every frame. Returns false once it has finished. */
export type Job = (now: number) => boolean;

/** One animation frame loop for all jobs. It stops when there is nothing left to animate. */
export class Ticker {
  #clock: Clock;
  #jobs = new Set<Job>();
  #frame: number | undefined;

  constructor(clock: Clock = browserClock) {
    this.#clock = clock;
  }

  now() {
    return this.#clock.now();
  }

  /** Starts a job and returns a function that stops it. */
  add(job: Job): () => void {
    this.#jobs.add(job);
    this.#schedule();
    return () => {
      this.#jobs.delete(job);
      if (this.#jobs.size === 0 && this.#frame !== undefined) {
        this.#clock.cancelFrame(this.#frame);
        this.#frame = undefined;
      }
    };
  }

  #schedule() {
    this.#frame ??= this.#clock.requestFrame(() => {
      this.#frame = undefined;
      const now = this.now();
      for (const job of [...this.#jobs]) {
        let goesOn = false;
        try {
          goesOn = job(now);
        } catch (error) {
          // Code of one chart, a custom interpolation for example, must not stop the others.
          reportError(error);
        }
        if (!goesOn) this.#jobs.delete(job);
      }
      if (this.#jobs.size > 0) this.#schedule();
    });
  }
}

let shared = new Ticker();

export const getTicker = () => shared;

/** For tests. Returns a function that brings the previous ticker back. */
export function useClock(clock: Clock): () => void {
  const previous = shared;
  shared = new Ticker(clock);
  return () => {
    shared = previous;
  };
}
