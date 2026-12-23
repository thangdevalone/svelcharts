import type { CartesianViewBoxRequired } from '../core/util/types.js';
import type { Geography, Region } from './geography.js';
import type { Project } from './projection.js';

type Point = [x: number, y: number];

export interface ProjectedRegion {
  region: Region;
  /** The outline and its holes. */
  polygons: Point[][][];
  islands: Point[];
  /** Where a label or tooltip belongs: the middle of the largest outline. */
  center: Point;
  /** For a region without an outline. */
  isPoint: boolean;
}

const getArea = (ring: Point[]) =>
  Math.abs(
    ring.reduce((sum, [x, y], i) => {
      const [nextX, nextY] = ring[(i + 1) % ring.length]!;
      return sum + x * nextY - nextX * y;
    }, 0),
  ) / 2;

/** The middle of the longest line through the region at half of its height, which is always inside. */
function getInnerPoint(ring: Point[]): Point {
  let [top, bottom] = [Infinity, -Infinity];
  for (const [, y] of ring) {
    if (y < top) top = y;
    if (y > bottom) bottom = y;
  }
  const middle = (top + bottom) / 2 + 1e-6;
  const crossings = getCrossings([ring], middle);
  let best: Point = [ring[0]?.[0] ?? 0, middle];
  let longest = -1;
  for (let i = 0; i + 1 < crossings.length; i += 2) {
    const length = crossings[i + 1]! - crossings[i]!;
    if (length > longest) {
      longest = length;
      best = [(crossings[i]! + crossings[i + 1]!) / 2, middle];
    }
  }
  return best;
}
function getCrossings(rings: Point[][], y: number): number[] {
  const crossings: number[] = [];
  for (const ring of rings) {
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [x1, y1] = ring[j]!;
      const [x2, y2] = ring[i]!;
      if (y1 > y !== y2 > y) crossings.push(x1 + ((y - y1) / (y2 - y1)) * (x2 - x1));
    }
  }
  return crossings.sort((a, b) => a - b);
}

/** Leaves out what is outside of the box. */
export function projectRegions(geography: Geography, project: Project, box: CartesianViewBoxRequired) {
  const right = box.x + box.width;
  const bottom = box.y + box.height;
  const isInside = ([x, y]: Point) => x >= box.x && x <= right && y >= box.y && y <= bottom;
  const canBeSeen = (ring: Point[]) => {
    let [minX, maxX, minY, maxY] = [Infinity, -Infinity, Infinity, -Infinity];
    for (const [x, y] of ring) {
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
    return maxX >= box.x && minX <= right && maxY >= box.y && minY <= bottom;
  };
  return geography.flatMap((region): ProjectedRegion[] => {
    if (region.point) {
      const center = project(region.point);
      return isInside(center) ? [{ region, polygons: [], islands: [], center, isPoint: true }] : [];
    }
    const polygons = region.polygons
      .map((rings) => rings.map((ring) => ring.map(project)))
      .filter(([outline]) => outline && outline.length > 2 && canBeSeen(outline));
    const islands = (region.islands ?? []).map(project).filter(isInside);
    if (polygons.length === 0) {
      return islands[0] ? [{ region, polygons, islands, center: islands[0], isPoint: false }] : [];
    }
    let largest = polygons[0]![0]!;
    if (polygons.length > 1) {
      let size = -1;
      for (const [outline] of polygons) {
        const area = getArea(outline!);
        if (area > size) [size, largest] = [area, outline!];
      }
    }
    return [{ region, polygons, islands, center: getInnerPoint(largest), isPoint: false }];
  });
}

/** Points that are closer than this many pixels to the one before make a path longer, and nothing better. */
const FINEST = 0.4;
const round = (value: number) => Math.round(value * 10) / 10;

export function toPath(polygons: Point[][][]): string {
  let path = '';
  for (const rings of polygons) {
    for (const ring of rings) {
      let [lastX, lastY] = [Infinity, Infinity];
      let count = 0;
      let part = '';
      for (const [x, y] of ring) {
        if (Math.abs(x - lastX) < FINEST && Math.abs(y - lastY) < FINEST) continue;
        part += `${count === 0 ? 'M' : 'L'}${round(x)},${round(y)}`;
        [lastX, lastY] = [x, y];
        count++;
      }
      if (count > 2) path += `${part}Z`;
    }
  }
  return path;
}

/** Small circles, to be a part of the path of a region. */
export const toCirclePath = (points: readonly Point[], radius: number) =>
  points
    .map(([x, y]) => {
      const half = `a${radius},${radius} 0 1,0 `;
      return `M${round(x - radius)},${round(y)}${half}${2 * radius},0${half}${-2 * radius},0Z`;
    })
    .join('');

/**
 * Fills regions with a grid of dots. Goes through the lines of the grid instead of the dots, so the time depends on the
 * length of the borders only.
 */
export function placeDots(
  regions: readonly ProjectedRegion[],
  box: CartesianViewBoxRequired,
  spacing: number,
  isStaggered: boolean,
): Map<ProjectedRegion, Point[]> {
  const right = box.x + box.width;
  const rowHeight = isStaggered ? (spacing * Math.sqrt(3)) / 2 : spacing;
  const taken = new Set<string>();
  const result = new Map<ProjectedRegion, Point[]>();
  for (const projected of regions) {
    const dots: Point[] = [];
    for (const rings of projected.polygons) {
      let [top, bottom] = [Infinity, -Infinity];
      for (const [, y] of rings[0]!) {
        if (y < top) top = y;
        if (y > bottom) bottom = y;
      }
      const firstRow = Math.max(0, Math.ceil((top - box.y) / rowHeight - 0.5));
      const lastRow = Math.floor((Math.min(bottom, box.y + box.height) - box.y) / rowHeight - 0.5);
      for (let row = firstRow; row <= lastRow; row++) {
        const y = box.y + (row + 0.5) * rowHeight;
        const start = box.x + spacing * (isStaggered && row % 2 === 1 ? 1 : 0.5);
        const crossings = getCrossings(rings, y);
        for (let i = 0; i + 1 < crossings.length; i += 2) {
          const first = Math.max(0, Math.ceil((crossings[i]! - start) / spacing));
          const last = Math.floor((Math.min(crossings[i + 1]!, right) - start) / spacing);
          for (let column = first; column <= last; column++) {
            // Borders are simplified, so two countries can claim the same dot.
            const key = `${row}/${column}`;
            if (taken.has(key)) continue;
            taken.add(key);
            dots.push([start + column * spacing, y]);
          }
        }
      }
    }
    // An island takes the dot that is nearest to it.
    for (const [x, y] of projected.islands) {
      const row = Math.max(0, Math.round((y - box.y) / rowHeight - 0.5));
      const start = box.x + spacing * (isStaggered && row % 2 === 1 ? 1 : 0.5);
      const column = Math.max(0, Math.round((x - start) / spacing));
      const key = `${row}/${column}`;
      if (taken.has(key)) continue;
      taken.add(key);
      dots.push([start + column * spacing, box.y + (row + 0.5) * rowHeight]);
    }
    result.set(projected, dots);
  }
  return result;
}

/** All dots are one path: lines without a length, whose round ends are the dots. */
export const toDotPath = (dots: readonly Point[]) => dots.map(([x, y]) => `M${round(x)},${round(y)}h0`).join('');

/** A curve between two places. It bends upwards, whichever of them comes first. */
export function getArc([x1, y1]: Point, [x2, y2]: Point, curvature: number): { path: string; middle: Point } {
  const [dx, dy] = [x2 - x1, y2 - y1];
  const side = dx >= 0 ? 1 : -1;
  const [cx, cy] = [(x1 + x2) / 2 + dy * curvature * side, (y1 + y2) / 2 - dx * curvature * side];
  return {
    path: `M${round(x1)},${round(y1)}Q${round(cx)},${round(cy)} ${round(x2)},${round(y2)}`,
    middle: [(x1 + 2 * cx + x2) / 4, (y1 + 2 * cy + y2) / 4],
  };
}
