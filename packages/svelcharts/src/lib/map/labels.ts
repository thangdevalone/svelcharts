import type { CartesianViewBoxRequired } from '../core/util/types.js';

export interface Circle {
  readonly x: number;
  readonly y: number;
  readonly r: number;
}
export interface MarkerLabel extends Circle {
  readonly width: number;
  readonly height: number;
}
export interface LabelPlace {
  x: number;
  y: number;
  textAnchor: 'start' | 'middle' | 'end';
  /** On a coloured area, where letters need more help. */
  isCovered: boolean;
}

const GAP = 5;
/** Room between two names. */
const APART = 3;
type Box = readonly [left: number, top: number, right: number, bottom: number];

const isApart = (a: Box, b: Box) => a[2] <= b[0] || b[2] <= a[0] || a[3] <= b[1] || b[3] <= a[1];
/** Whether a circle with its outline reaches into a box. */
const isTouched = ([left, top, right, bottom]: Box, { x, y, r }: Circle) =>
  Math.hypot(x - Math.min(Math.max(x, left), right), y - Math.min(Math.max(y, top), bottom)) < r + 1.5;

type Ring = ReadonlyArray<readonly [x: number, y: number]>;
/** A coloured area, as rings with the box around them. */
export interface Ground {
  readonly box: Box;
  readonly rings: readonly Ring[];
}
export function toGround(rings: readonly Ring[]): Ground {
  const box: [number, number, number, number] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const [x, y] of rings[0] ?? []) {
    if (x < box[0]) box[0] = x;
    if (y < box[1]) box[1] = y;
    if (x > box[2]) box[2] = x;
    if (y > box[3]) box[3] = y;
  }
  return { box, rings };
}
function isInside({ box, rings }: Ground, x: number, y: number): boolean {
  if (x < box[0] || x > box[2] || y < box[1] || y > box[3]) return false;
  let result = false;
  for (const ring of rings)
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [x1, y1] = ring[j]!;
      const [x2, y2] = ring[i]!;
      if (y1 > y !== y2 > y && x < x1 + ((y - y1) / (y2 - y1)) * (x2 - x1)) result = !result;
    }
  return result;
}
/** How much of a name lies on a coloured area, in steps from 0 to 5. */
const getCover = ([left, top, right, bottom]: Box, grounds: readonly Ground[]) =>
  [0, 0.25, 0.5, 0.75, 1].filter((share) =>
    grounds.some((ground) => isInside(ground, left + (right - left) * share, (top + bottom) / 2)),
  ).length;

/**
 * Finds a place for the name of every marker: to its right, or else to its left, below or above it, where it covers no
 * other marker and no other name. A place beside the coloured areas is better than one on them, as on printed maps, where
 * the names of towns at the coast are in the sea. `undefined` for one without a place. The first ones choose first.
 */
export function placeLabels(
  labels: readonly MarkerLabel[],
  circles: readonly Circle[],
  area: CartesianViewBoxRequired,
  grounds: readonly Ground[] = [],
): Array<LabelPlace | undefined> {
  const taken: Box[] = [];
  return labels.map(({ x, y, r, width, height }) => {
    const side = r + GAP;
    const half = height / 2;
    const candidates: Array<[Omit<LabelPlace, 'isCovered'>, Box]> = [
      [{ x: x + side, y, textAnchor: 'start' }, [x + side, y - half, x + side + width, y + half]],
      [{ x: x - side, y, textAnchor: 'end' }, [x - side - width, y - half, x - side, y + half]],
      [{ x, y: y + r + 3 + half, textAnchor: 'middle' }, [x - width / 2, y + r + 3, x + width / 2, y + r + 3 + height]],
      [{ x, y: y - r - 3 - half, textAnchor: 'middle' }, [x - width / 2, y - r - 3 - height, x + width / 2, y - r - 3]],
    ];
    const free = candidates.filter(
      ([, box]) =>
        box[0] >= area.x &&
        box[2] <= area.x + area.width &&
        taken.every((other) => isApart(box, other)) &&
        circles.every((circle) => (circle.x === x && circle.y === y) || !isTouched(box, circle)),
    );
    let best: (typeof free)[number] | undefined;
    let least = Infinity;
    for (const candidate of free) {
      const cover = grounds.length > 0 ? getCover(candidate[1], grounds) : 0;
      if (cover < least) [best, least] = [candidate, cover];
    }
    if (best) {
      const [left, top, right, bottom] = best[1];
      taken.push([left - APART, top - APART, right + APART, bottom + APART]);
    }
    return best && { ...best[0], isCovered: least > 0 };
  });
}
