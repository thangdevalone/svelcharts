// What charts need of d3-shape and d3-path (ISC, Mike Bostock), in a fraction of the size. It returns the same text as
// they do, digit by digit: tests/unit/path.spec.ts compares them.

import type { CanvasPath_D3Shape as CanvasPath, CurveFactory, SymbolType } from 'd3-shape';

type Points = ReadonlyArray<readonly [x: number, y: number]>;

/** Three digits are more than a screen can show. */
const text = (...numbers: number[]) => `${numbers.map((number) => Math.round(number * 1000) / 1000)}`;

/** Writes what is drawn as the text of a path. For curves and symbols that people bring from d3. */
export class PathText implements CanvasPath {
  #text = '';
  #x: number | undefined;
  #y = 0;
  #to(letter: string, ...numbers: number[]) {
    this.#text += letter + text(...numbers);
    [this.#x, this.#y] = numbers.slice(-2) as [number, number];
  }
  moveTo(x: number, y: number) {
    this.#to('M', x, y);
  }
  lineTo(x: number, y: number) {
    this.#to('L', x, y);
  }
  quadraticCurveTo(x1: number, y1: number, x: number, y: number) {
    this.#to('Q', x1, y1, x, y);
  }
  bezierCurveTo(x1: number, y1: number, x2: number, y2: number, x: number, y: number) {
    this.#to('C', x1, y1, x2, y2, x, y);
  }
  closePath() {
    if (this.#text) this.#text += 'Z';
  }
  rect(x: number, y: number, w: number, h: number) {
    this.#to('M', x, y);
    this.#text += `h${text(w)}v${text(h)}h${text(-w)}Z`;
  }
  arc(x: number, y: number, r: number, from: number, to: number, isBack = false) {
    const tau = 2 * Math.PI;
    const at = (angle: number) => [x + r * Math.cos(angle), y + r * Math.sin(angle)] as const;
    const sweep = isBack ? 0 : 1;
    const start = at(from);
    if (this.#x === undefined) this.#to('M', ...start);
    else if (Math.hypot(this.#x - start[0], this.#y - start[1]) > 1e-6) this.#to('L', ...start);
    let angle = isBack ? from - to : to - from;
    if (angle < 0) angle = (angle % tau) + tau;
    if (angle > tau - 1e-6) {
      // One arc cannot go all around.
      this.#to('A', r, r, 0, 1, sweep, 2 * x - start[0], 2 * y - start[1]);
      this.#to('A', r, r, 0, 1, sweep, ...start);
    } else if (angle > 1e-6) {
      this.#to('A', r, r, 0, angle >= Math.PI ? 1 : 0, sweep, ...at(to));
    }
  }
  arcTo() {}
  ellipse() {}
  toString() {
    return this.#text;
  }
}

/** Draws from the first of the points, where the pen is already, to the last one. */
type Curve = (points: Points, isBack: boolean) => string;
const M = (x: number, y: number) => `M${text(x, y)}`;
const L = (x: number, y: number) => `L${text(x, y)}`;
const C = (...numbers: number[]) => `C${text(...numbers)}`;

const linear: Curve = (points) => points.map(([x, y], i) => (i > 0 ? L(x, y) : '')).join('');

/** @param t Where between two points the step is, from 0 to 1. */
const step =
  (t: number): Curve =>
  (points, isBack) => {
    const at = isBack ? 1 - t : t;
    let path = '';
    for (let i = 1; i < points.length; i++) {
      const [[x0, y0], [x, y]] = [points[i - 1]!, points[i]!];
      if (at <= 0) {
        path += L(x0, y) + L(x, y);
      } else {
        const middle = x0 * (1 - at) + x * at;
        path += L(middle, y0) + L(middle, y);
      }
    }
    return 0 < at && at < 1 && points.length > 1 ? path + L(...points.at(-1)!) : path;
  };

const bump =
  (isVertical: boolean): Curve =>
  (points) => {
    let path = '';
    for (let i = 1; i < points.length; i++) {
      const [[x0, y0], [x, y]] = [points[i - 1]!, points[i]!];
      const middle = isVertical ? (y0 + y) / 2 : (x0 + x) / 2;
      path += isVertical ? C(x0, middle, x, middle, x, y) : C(middle, y0, middle, y, x, y);
    }
    return path;
  };

const basisPart = ([x0, y0]: Points[number], [x1, y1]: Points[number], [x, y]: Points[number]) =>
  C(
    (2 * x0 + x1) / 3,
    (2 * y0 + y1) / 3,
    (x0 + 2 * x1) / 3,
    (y0 + 2 * y1) / 3,
    (x0 + 4 * x1 + x) / 6,
    (y0 + 4 * y1 + y) / 6,
  );
const basis: Curve = (points) => {
  const last = points.at(-1)!;
  if (points.length < 3) return points.length > 1 ? L(...last) : '';
  const [[x0, y0], [x1, y1]] = points as [Points[number], Points[number]];
  let path = L((5 * x0 + x1) / 6, (5 * y0 + y1) / 6);
  for (let i = 2; i < points.length; i++) path += basisPart(points[i - 2]!, points[i - 1]!, points[i]!);
  return path + basisPart(points.at(-2)!, last, last) + L(...last);
};

function naturalControls(values: number[]) {
  const n = values.length - 1;
  const a = [0];
  const b = [2];
  const r = [values[0]! + 2 * values[1]!];
  for (let i = 1; i < n - 1; i++) {
    a[i] = 1;
    b[i] = 4;
    r[i] = 4 * values[i]! + 2 * values[i + 1]!;
  }
  a[n - 1] = 2;
  b[n - 1] = 7;
  r[n - 1] = 8 * values[n - 1]! + values[n]!;
  for (let i = 1; i < n; i++) {
    const m = a[i]! / b[i - 1]!;
    b[i]! -= m;
    r[i]! -= m * r[i - 1]!;
  }
  a[n - 1] = r[n - 1]! / b[n - 1]!;
  for (let i = n - 2; i >= 0; i--) a[i] = (r[i]! - a[i + 1]!) / b[i]!;
  b[n - 1] = (values[n]! + a[n - 1]!) / 2;
  for (let i = 0; i < n - 1; i++) b[i] = 2 * values[i + 1]! - a[i + 1]!;
  return [a, b] as const;
}
const natural: Curve = (points) => {
  if (points.length < 3) return linear(points, false);
  const [[ax, bx], [ay, by]] = [naturalControls(points.map(([x]) => x)), naturalControls(points.map(([, y]) => y))];
  return points.map(([x, y], i) => (i > 0 ? C(ax[i - 1]!, ay[i - 1]!, bx[i - 1]!, by[i - 1]!, x, y) : '')).join('');
};

const sign = (x: number) => (x < 0 ? -1 : 1);
/** Never higher or lower than the points themselves. */
const monotone =
  (isVertical: boolean): Curve =>
  (all) => {
    // Along the axis first, and without points that are at the same place as the one before.
    const points = all
      .filter(([x, y], i) => i === 0 || x !== all[i - 1]![0] || y !== all[i - 1]![1])
      .map(([x, y]) => (isVertical ? ([y, x] as const) : ([x, y] as const)));
    const n = points.length;
    if (n < 3) return linear(n > 1 ? [all[0]!, all.at(-1)!] : [all[0]!], false);
    const slope3 = (i: number) => {
      const [[x0, y0], [x1, y1], [x2, y2]] = [points[i - 1]!, points[i]!, points[i + 1]!];
      const h0 = x1 - x0;
      const h1 = x2 - x1;
      const s0 = (y1 - y0) / (h0 || ((h1 < 0 && -0) as number));
      const s1 = (y2 - y1) / (h1 || ((h0 < 0 && -0) as number));
      const p = (s0 * h1 + s1 * h0) / (h0 + h1);
      return (sign(s0) + sign(s1)) * Math.min(Math.abs(s0), Math.abs(s1), 0.5 * Math.abs(p)) || 0;
    };
    const slope2 = (i: number, t: number) => {
      const [[x0, y0], [x1, y1]] = [points[i]!, points[i + 1]!];
      const h = x1 - x0;
      return h ? ((3 * (y1 - y0)) / h - t) / 2 : t;
    };
    const slopes: number[] = [];
    for (let i = 1; i < n - 1; i++) slopes[i] = slope3(i);
    slopes[0] = slope2(0, slopes[1]!);
    slopes[n - 1] = slope2(n - 2, slopes[n - 2]!);
    let path = '';
    for (let i = 1; i < n; i++) {
      const [[x0, y0], [x1, y1]] = [points[i - 1]!, points[i]!];
      const dx = (x1 - x0) / 3;
      const [a, b, c, d] = [x0 + dx, y0 + dx * slopes[i - 1]!, x1 - dx, y1 - dx * slopes[i]!];
      path += isVertical ? C(b, a, d, c, y1, x1) : C(a, b, c, d, x1, y1);
    }
    return path;
  };

/** Curves that begin somewhere else than at the first point. They return the whole path. */
const whole: Record<string, (points: Points, isLine: boolean) => string> = {
  linearClosed: (points) => `${M(...points[0]!)}${linear(points, false)}Z`,
  basisClosed: (points) => {
    const n = points.length;
    const [[x0, y0], [x1, y1]] = [points[0]!, points[1] ?? points[0]!];
    if (n === 1) return `${M(x0, y0)}Z`;
    if (n === 2) {
      return `${M((x0 + 2 * x1) / 3, (y0 + 2 * y1) / 3)}${L((x1 + 2 * x0) / 3, (y1 + 2 * y0) / 3)}Z`;
    }
    const [x2, y2] = points[2]!;
    let path = M((x0 + 4 * x1 + x2) / 6, (y0 + 4 * y1 + y2) / 6);
    for (let i = 3; i < n + 3; i++) path += basisPart(points[(i - 2) % n]!, points[(i - 1) % n]!, points[i % n]!);
    return path;
  },
};
const basisOpen = (points: Points, start: typeof M) => {
  if (points.length < 3) return '';
  const [[x0, y0], [x1, y1], [x2, y2]] = points as [Points[number], Points[number], Points[number]];
  let path = start((x0 + 4 * x1 + x2) / 6, (y0 + 4 * y1 + y2) / 6);
  for (let i = 3; i < points.length; i++) path += basisPart(points[i - 2]!, points[i - 1]!, points[i]!);
  return path;
};

const curves: Record<string, Curve> = {
  linear,
  basis,
  natural,
  bumpX: bump(false),
  bumpY: bump(true),
  monotoneX: monotone(false),
  monotoneY: monotone(true),
  step: step(0.5),
  stepBefore: step(0),
  stepAfter: step(1),
};

/**
 * The path through points without a gap, or around the area between them and the points of its other edge.
 *
 * @param type name of a curve, as in d3 without "curve" and with a small letter, or a curve of d3
 */
export function drawCurve(type: string | CurveFactory, points: Points, base?: Points): string {
  const back = base && [...base].reverse();
  if (typeof type === 'function') {
    const pen = new PathText();
    const curve = type(pen);
    const run = (part: Points) => {
      curve.lineStart();
      for (const [x, y] of part) curve.point(x, y);
      curve.lineEnd();
    };
    if (back) curve.areaStart();
    run(points);
    if (back) {
      run(back);
      curve.areaEnd();
    }
    return `${pen}`;
  }
  if (whole[type]) return whole[type](points, !back) + (back ? whole[type](back, false) : '');
  if (type === 'basisOpen') {
    const path = basisOpen(points, M);
    if (back) return path && `${path}${basisOpen(back, L)}Z`;
    return path + (points.length === 3 ? 'Z' : '');
  }
  const curve = curves[type] ?? linear;
  const start = M(...points[0]!);
  const rest = curve(points, false);
  if (back) return `${start}${rest}${L(...back[0]!)}${curve(back, true)}Z`;
  // A single point.
  return start + (rest || 'Z');
}

const polygon = (context: CanvasPath, points: number[][]) => {
  points.forEach(([x, y], i) => context[i ? 'lineTo' : 'moveTo'](x!, y!));
  context.closePath();
};
/** Turns a point around the middle. */
const turn = ([x, y]: number[], cos: number, sin: number) => [cos * x! - sin * y!, sin * x! + cos * y!];
const { sqrt, sin, cos, PI } = Math;

/** The symbols of d3. Every one has the area `size`. */
export const symbols: Record<string, SymbolType> = {
  circle: {
    draw(context, size) {
      const r = sqrt(size / PI);
      context.moveTo(r, 0);
      context.arc(0, 0, r, 0, 2 * PI);
    },
  },
  cross: {
    draw(context, size) {
      const r = sqrt(size / 5) / 2;
      const [a, b] = [r, 3 * r];
      polygon(context, [
        [-b, -a],
        [-a, -a],
        [-a, -b],
        [a, -b],
        [a, -a],
        [b, -a],
        [b, a],
        [a, a],
        [a, b],
        [-a, b],
        [-a, a],
        [-b, a],
      ]);
    },
  },
  diamond: {
    draw(context, size) {
      const tan30 = sqrt(1 / 3);
      const y = sqrt(size / (tan30 * 2));
      const x = y * tan30;
      polygon(context, [
        [0, -y],
        [x, 0],
        [0, y],
        [-x, 0],
      ]);
    },
  },
  square: {
    draw(context, size) {
      const w = sqrt(size);
      context.rect(-w / 2, -w / 2, w, w);
    },
  },
  star: {
    draw(context, size) {
      const tau = 2 * PI;
      const r = sqrt(size * 0.8908130915292852281);
      const inner = sin(PI / 10) / sin((7 * PI) / 10);
      const [x, y] = [sin(tau / 10) * inner * r, -cos(tau / 10) * inner * r];
      const points = [
        [0, -r],
        [x, y],
      ];
      for (let i = 1; i < 5; i++) {
        const angle = (tau * i) / 5;
        points.push([sin(angle) * r, -cos(angle) * r], turn([x, y], cos(angle), sin(angle)));
      }
      polygon(context, points);
    },
  },
  triangle: {
    draw(context, size) {
      const y = -sqrt(size / (sqrt(3) * 3));
      polygon(context, [
        [0, y * 2],
        [-sqrt(3) * y, -y],
        [sqrt(3) * y, -y],
      ]);
    },
  },
  wye: {
    draw(context, size) {
      const k = 1 / sqrt(12);
      const s = sqrt(3) / 2;
      const r = sqrt(size / ((k / 2 + 1) * 3));
      const arm = [
        [r / 2, r * k],
        [r / 2, r * k + r],
        [-r / 2, r * k + r],
      ];
      polygon(context, [...arm, ...arm.map((p) => turn(p, -0.5, s)), ...arm.map((p) => turn(p, -0.5, -s))]);
    },
  },
};

/** The path of a symbol around 0, 0. */
export function drawSymbol(symbol: SymbolType, size: number): string {
  const pen = new PathText();
  symbol.draw(pen, size);
  return `${pen}`;
}
