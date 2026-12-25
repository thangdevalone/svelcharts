// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/animation/easing.ts

export const ACCURACY = 1e-4;

/** A curve from 0 to 1 with two control points in between, and how steep it is. */
const cubic = (c1: number, c2: number) => {
  const [a, b, c] = [3 * c1, 3 * c2 - 6 * c1, 3 * c1 - 3 * c2 + 1] as const;
  return {
    at: (t: number) => a * t + b * t ** 2 + c * t ** 3,
    slopeAt: (t: number) => a + b * 2 * t + c * 3 * t ** 2,
  };
};

type CubicBezierTemplate = `cubic-bezier(${number},${number},${number},${number})`;

export type NamedBezier = 'linear' | 'ease' | 'ease-in' | 'ease-out' | 'ease-in-out' | CubicBezierTemplate;

type BezierInput = [NamedBezier] | [number, number, number, number];

export type BezierEasingFunction = {
  isStepper: false;
  (animationElapsedTime: number): number;
};

const namedCurves: Record<string, [number, number, number, number]> = {
  linear: [0, 0, 1, 1],
  ease: [0.25, 0.1, 0.25, 1],
  'ease-in': [0.42, 0, 1, 1],
  'ease-out': [0, 0, 0.58, 1],
  'ease-in-out': [0.42, 0, 0.58, 1],
};

/** The numbers in `cubic-bezier(0.4, 0, 0.2, 1)`. */
const parseCubicBezier = (easing: string) => {
  const numbers = /^cubic-bezier\(([^)]*)\)/.exec(easing)?.[1]?.split(',').map(parseFloat);
  return numbers?.length === 4 ? (numbers as [number, number, number, number]) : undefined;
};

/** Calculates a cubic bezier with Newton's method. What it does not understand becomes linear. */
export const configBezier = (...args: BezierInput): BezierEasingFunction => {
  const [x1, y1, x2, y2] =
    args.length === 4 ? args : (namedCurves[args[0]] ?? parseCubicBezier(args[0]) ?? namedCurves.linear!);
  const curveX = cubic(x1, x2);
  const curveY = cubic(y1, y2);

  const bezier = (elapsed: number) => {
    const target = Math.min(elapsed, 1);
    let x = target;
    for (let i = 0; i < 8; ++i) {
      const distance = curveX.at(x) - target;
      const slope = curveX.slopeAt(x);
      if (Math.abs(distance - target) < ACCURACY || slope < ACCURACY) break;
      x = Math.min(Math.max(x - distance / slope, 0), 1);
    }
    return curveY.at(x);
  };
  bezier.isStepper = false as const;
  return bezier;
};

type SpringInput = {
  /**
   * The stiffness coefficient of the spring.
   * Higher values create a more forceful, faster pull towards the target.
   */
  stiff?: number;
  /**
   * The damping coefficient (friction/resistance).
   * Higher values reduce bounciness and stop oscillation sooner. Lower values create more bounce.
   */
  damping?: number;
  /**
   * The physics simulation time step in milliseconds.
   * Determines the granularity of the baked frames. 16.67ms roughly equals a 60fps frame delta.
   */
  dt?: number;
};

/**
 * Creates a performance-optimized, progress-based spring easing function.
 * It pre-calculates ("bakes") spring physics frames upfront based on a fixed duration,
 * then returns a pure, lightweight function mapping progress (0 to 1) to the animated position.
 * This approach is ideal for low-power devices because it removes heavy physics math from the frame loop.
 */
export const createSpringEasing = (config: SpringInput = {}): EasingFunction => {
  const { stiff = 100, damping = 8, dt = 16.67 } = config;
  const destX = 1;

  const positions: number[] = [0];
  let currX = 0;
  let currV = 0;

  // Safety valve to prevent accidental infinite loops if physics config is extreme
  const maxIterations = 10000;
  let iterations = 0;

  // 1. Run the simulation until the spring completely stops moving
  while (iterations < maxIterations) {
    const FSpring = -(currX - destX) * stiff;
    const FDamping = currV * damping;

    currV += ((FSpring - FDamping) * dt) / 1000;
    currX += (currV * dt) / 1000;

    positions.push(currX);

    // Stop only when position is essentially at 1.0 AND bounce velocity has died down
    if (Math.abs(currX - destX) < ACCURACY && Math.abs(currV) < ACCURACY) {
      break;
    }
    iterations++;
  }

  // Force the absolute final element to be exactly 1.0 for a perfect finish
  positions[positions.length - 1] = destX;
  const maxIndex = positions.length - 1;

  // 2. The ultra-smooth runtime function mapping your 0..1 progress
  return (t: number): number => {
    if (t <= 0) return 0;
    if (t >= 1) return destX;

    // Scale t (0..1) proportionally across our entire pre-calculated array
    const exactFrame = t * maxIndex;
    const index = Math.floor(exactFrame);
    const fraction = exactFrame - index;

    // Blend between the two closest frames
    return (positions[index] ?? 0) + ((positions[index + 1] ?? 0) - (positions[index] ?? 0)) * fraction;
  };
};

export type EasingFunction = (t: number) => number;

/**
 * @inline
 * @public
 */
export type EasingInput = NamedBezier | 'spring' | EasingFunction;

export const createEasingFunction = (easing: EasingInput): EasingFunction | null => {
  if (typeof easing === 'function') return easing;
  if (easing === 'spring') return createSpringEasing();
  if (typeof easing === 'string' && (easing in namedCurves || easing.startsWith('cubic-bezier('))) {
    return configBezier(easing);
  }
  return null;
};
