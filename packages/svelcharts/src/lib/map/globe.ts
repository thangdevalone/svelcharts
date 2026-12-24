import type { Geography, Position, Region } from './geography.js';

/** A place on a ball with a radius of 1: x goes right, y up, and z towards the reader. */
export type Vector = readonly [x: number, y: number, z: number];
/** Turned into the middle: longitude and latitude in degrees. */
export type Rotation = readonly [longitude: number, latitude: number];

const RADIANS = Math.PI / 180;

/** Returns a function that says where a place is once the ball is turned. */
export function createTurn([centerLongitude, centerLatitude]: Rotation): (position: Position) => Vector {
  const [sinCenter, cosCenter] = [Math.sin(centerLatitude * RADIANS), Math.cos(centerLatitude * RADIANS)];
  return ([longitude, latitude]) => {
    const angle = (longitude - centerLongitude) * RADIANS;
    const [sin, cos] = [Math.sin(latitude * RADIANS), Math.cos(latitude * RADIANS)];
    const depth = cos * Math.cos(angle);
    return [cos * Math.sin(angle), cosCenter * sin - sinCenter * depth, sinCenter * sin + cosCenter * depth];
  };
}

/** The shortest way between two places, as points along it with their height above the ground. */
export function followGreatCircle(from: Position, to: Position, height: number, steps = 48): [Position, number][] {
  const toVector = createTurn([0, 0]);
  const [a, b] = [toVector(from), toVector(to)];
  const angle = Math.acos(Math.min(Math.max(a[0] * b[0] + a[1] * b[1] + a[2] * b[2], -1), 1));
  if (angle < 1e-6) return [[from, 0]];
  // Opposite places have no shortest way. A hair beside it, there is one.
  const sin = Math.sin(angle) || 1e-6;
  return Array.from({ length: steps + 1 }, (_, i) => {
    const share = i / steps;
    const [p, q] = [Math.sin((1 - share) * angle) / sin, Math.sin(share * angle) / sin];
    const [x, y, z] = [0, 1, 2].map((axis) => a[axis]! * p + b[axis]! * q) as [number, number, number];
    const position: Position = [Math.atan2(x, z) / RADIANS, Math.asin(Math.min(Math.max(y, -1), 1)) / RADIANS];
    // Long flights go higher.
    return [position, height * (angle / Math.PI) * 4 * share * (1 - share)];
  });
}

const cache = new WeakMap<Geography, Map<number, Map<Region, Position[]>>>();

/** Dots at the same distance from each other everywhere on the ball. Calculated once, and turned afterwards. */
export function placeDotsOnBall(geography: Geography, step: number): Map<Region, Position[]> {
  let known = cache.get(geography);
  if (!known) cache.set(geography, (known = new Map()));
  const before = known.get(step);
  if (before) return before;
  const result = new Map<Region, Position[]>();
  const rows = Math.round(180 / step);
  const taken = new Set<string>();
  for (const region of geography) {
    const dots: Position[] = [];
    result.set(region, dots);
    for (const rings of region.polygons) {
      let [south, north] = [Infinity, -Infinity];
      for (const [, latitude] of rings[0]!) {
        if (latitude < south) south = latitude;
        if (latitude > north) north = latitude;
      }
      for (let row = Math.max(0, Math.floor(((south + 90) * rows) / 180)); row < rows; row++) {
        const latitude = ((row + 0.5) * 180) / rows - 90;
        if (latitude > north) break;
        if (latitude < south) continue;
        const crossings: number[] = [];
        for (const ring of rings) {
          for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
            const [x1, y1] = ring[j]!;
            const [x2, y2] = ring[i]!;
            if (y1 > latitude !== y2 > latitude) crossings.push(x1 + ((latitude - y1) / (y2 - y1)) * (x2 - x1));
          }
        }
        crossings.sort((a, b) => a - b);
        // Fewer dots around a shorter circle. Every second row is moved by half a dot.
        const count = Math.max(Math.round((360 * Math.cos(latitude * RADIANS)) / step), 1);
        const shift = row % 2 === 1 ? 0.5 : 0;
        for (let i = 0; i + 1 < crossings.length; i += 2) {
          const last = ((crossings[i + 1]! + 180) * count) / 360 - shift;
          for (let column = Math.ceil(((crossings[i]! + 180) * count) / 360 - shift); column <= last; column++) {
            const key = `${row}/${column % count}`;
            if (taken.has(key)) continue;
            taken.add(key);
            dots.push([((column + shift) * 360) / count - 180, latitude]);
          }
        }
      }
    }
    // Islands that are closer together than two dots share one.
    const shown: Position[] = [];
    for (const island of region.islands ?? [])
      if (shown.every(([x, y]) => Math.hypot(x - island[0], y - island[1]) >= step * 0.8)) shown.push(island);
    dots.push(...shown);
    // Every country can be found, however small it is.
    if (dots.length === 0 && region.point) dots.push(region.point);
  }
  known.set(step, result);
  return result;
}
