import type { CartesianViewBoxRequired } from '../core/util/types.js';
import type { Geography, Position, Region } from './geography.js';
import type { Vector } from './globe.js';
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

/** Points closer than that to the one before, in pixels, cannot be seen. Fine borders have many of them. */
const STEP = 0.5;
function projectRing(ring: ReadonlyArray<Position>, project: Project): Point[] {
  const result: Point[] = [];
  let [lastX, lastY] = [Infinity, Infinity];
  for (const position of ring) {
    const point = project(position);
    if (Math.abs(point[0] - lastX) < STEP && Math.abs(point[1] - lastY) < STEP) continue;
    [lastX, lastY] = point;
    result.push(point);
  }
  return result;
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
      .map((rings) => rings.map((ring) => projectRing(ring, project)))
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

/**
 * The regions in front of a turned ball. What lies behind the edge is moved onto it, so that a country at the edge keeps
 * a closed outline.
 */
export function projectOnBall(
  geography: Geography,
  turn: (position: Position) => Vector,
  draw: (vector: Vector) => Point,
): ProjectedRegion[] {
  const toEdge = ([x, y, z]: Vector): Vector => {
    if (z >= 0) return [x, y, z];
    const length = Math.hypot(x, y) || 1;
    return [x / length, y / length, 0];
  };
  return geography.flatMap((region): ProjectedRegion[] => {
    if (region.point) {
      const vector = turn(region.point);
      return vector[2] > 0 ? [{ region, polygons: [], islands: [], center: draw(vector), isPoint: true }] : [];
    }
    let front: Vector = [0, 0, -1];
    const polygons = region.polygons.flatMap((rings) => {
      const turned = rings.map((ring) => ring.map(turn));
      let isSeen = false;
      for (const vector of turned[0]!) {
        if (vector[2] > 0) isSeen = true;
        if (vector[2] > front[2]) front = vector;
      }
      return isSeen ? [turned.map((ring) => ring.map((vector) => draw(toEdge(vector))))] : [];
    });
    const islands = (region.islands ?? []).map(turn).filter((vector) => vector[2] > 0);
    if (polygons.length === 0 && islands.length === 0) return [];
    return [
      {
        region,
        polygons,
        islands: islands.map(draw),
        center: draw(islands[0] && front[2] < 0 ? islands[0] : front),
        isPoint: false,
      },
    ];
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
 * Where many lines at the same distance from each other cross the borders. Goes through every border only once, which
 * matters for fine ones.
 */
function getAllCrossings(rings: Point[][], top: number, distance: number, first: number, end: number): number[][] {
  const lines = Array.from({ length: Math.max(end - first, 0) }, (): number[] => []);
  for (const ring of rings) {
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [x1, y1] = ring[j]!;
      const [x2, y2] = ring[i]!;
      if (y1 === y2) continue;
      const from = Math.max(Math.ceil((Math.min(y1, y2) - top) / distance - 0.5), first);
      const to = Math.min(Math.ceil((Math.max(y1, y2) - top) / distance - 0.5), end);
      const slope = (x2 - x1) / (y2 - y1);
      for (let line = from; line < to; line++)
        lines[line - first]!.push(x1 + (top + (line + 0.5) * distance - y1) * slope);
    }
  }
  for (const line of lines) line.sort((a, b) => a - b);
  return lines;
}

/** How much of its field has to be land for a dot. Below a half, so that narrow land such as Italy stays in one piece. */
const ENOUGH_LAND = 0.4;
/** Lines through a field that measure its land. */
const SAMPLES = 3;

/**
 * Fills regions with a grid of dots. A dot stands for the land around it and not only for the point below it. It goes
 * through the lines of the grid instead of the dots, so the time depends on the length of the borders.
 */
export function placeDots(
  regions: readonly ProjectedRegion[],
  box: CartesianViewBoxRequired,
  spacing: number,
  isStaggered: boolean,
): Map<ProjectedRegion, Point[]> {
  const right = box.x + box.width;
  const rowHeight = isStaggered ? (spacing * Math.sqrt(3)) / 2 : spacing;
  const rowCount = Math.floor(box.height / rowHeight);
  const columnCount = Math.floor(box.width / spacing) + 1;
  /** Left side of the first field in a row. */
  const startOf = (row: number) => box.x + (isStaggered && row % 2 === 1 ? spacing / 2 : 0);
  const keyOf = (row: number, column: number) => row * columnCount + column;
  /** The land in every field, and the region that has most of it. */
  const fields = new Map<number, { land: number; most: number; owner: ProjectedRegion }>();
  const claim = (key: number, owner: ProjectedRegion, land: number) => {
    const field = fields.get(key);
    if (!field) {
      fields.set(key, { land, most: land, owner });
      return;
    }
    field.land += land;
    if (land > field.most) {
      field.most = land;
      field.owner = owner;
    }
  };

  /** Where the only dot of something small belongs. */
  const findField = ([x, y]: Point) => {
    const row = Math.min(Math.max(Math.floor((y - box.y) / rowHeight), 0), rowCount - 1);
    const column = Math.min(Math.max(Math.floor((x - startOf(row)) / spacing), 0), columnCount - 1);
    return keyOf(row, column);
  };
  /** The field with most land of every country, for those that would have no dot. */
  const best = new Map<ProjectedRegion, { key: number; land: number }>();
  /** Islands that are smaller than a field, by the field they are in. */
  const small = new Map<number, ProjectedRegion>();

  for (const projected of regions) {
    for (const point of projected.islands) small.set(findField(point), projected);
    for (const rings of projected.polygons) {
      let [top, bottom] = [Infinity, -Infinity];
      for (const [, y] of rings[0]!) {
        if (y < top) top = y;
        if (y > bottom) bottom = y;
      }
      const firstRow = Math.max(0, Math.floor((top - box.y) / rowHeight));
      const lastRow = Math.min(rowCount - 1, Math.floor((bottom - box.y) / rowHeight));
      const own = new Map<number, number>();
      const lines = getAllCrossings(rings, box.y, rowHeight / SAMPLES, firstRow * SAMPLES, (lastRow + 1) * SAMPLES);
      for (let row = firstRow; row <= lastRow; row++) {
        const start = startOf(row);
        for (let sample = 0; sample < SAMPLES; sample++) {
          const crossings = lines[(row - firstRow) * SAMPLES + sample]!;
          for (let i = 0; i + 1 < crossings.length; i += 2) {
            const from = Math.max((crossings[i]! - start) / spacing, 0);
            const to = Math.min((Math.min(crossings[i + 1]!, right) - start) / spacing, columnCount);
            for (let column = Math.floor(from); column < to; column++) {
              const share = Math.min(to, column + 1) - Math.max(from, column);
              const key = keyOf(row, column);
              own.set(key, (own.get(key) ?? 0) + share / SAMPLES);
            }
          }
        }
      }
      let total = 0;
      let [fullest, most] = [-1, 0];
      for (const [key, land] of own) {
        claim(key, projected, land);
        total += land;
        if (land > most) [fullest, most] = [key, land];
      }
      if (most > (best.get(projected)?.land ?? 0)) best.set(projected, { key: fullest, land: most });
      // An island between the dots gets one, unless it is only a speck.
      if (most < ENOUGH_LAND && total > ENOUGH_LAND / 2) small.set(fullest, projected);
    }
  }

  const owners = new Map<number, ProjectedRegion>();
  const counts = new Map<ProjectedRegion, number>();
  const count = (owner: ProjectedRegion, change: number) => counts.set(owner, (counts.get(owner) ?? 0) + change);
  const give = (key: number, owner: ProjectedRegion) => {
    owners.set(key, owner);
    count(owner, 1);
  };
  for (const [key, { land, owner }] of fields) if (land >= ENOUGH_LAND) give(key, owner);
  for (const [key, owner] of small) if (!owners.has(key)) give(key, owner);
  // Nobody is left out: the smallest countries get a dot too, from a neighbour that has others.
  for (const region of regions) {
    if (counts.get(region)) continue;
    // One can be so flat that it lies between the lines that measure.
    const home = best.get(region)?.key ?? findField(region.center);
    // Two of them can be in the same field. Then one goes next to it.
    const around = [0, 1, -1, columnCount, -columnCount, columnCount + 1, columnCount - 1, 1 - columnCount];
    const isFree = (key: number) =>
      key >= 0 && key < rowCount * columnCount && (counts.get(owners.get(key)!) ?? 3) >= 3;
    const step = around.find((change) => isFree(home + change));
    if (step === undefined) continue;
    const neighbour = owners.get(home + step);
    if (neighbour) count(neighbour, -1);
    give(home + step, region);
  }

  const result = new Map<ProjectedRegion, Point[]>(regions.map((region) => [region, []]));
  for (const [key, owner] of [...owners].sort(([a], [b]) => a - b)) {
    const row = Math.floor(key / columnCount);
    const x = startOf(row) + ((key % columnCount) + 0.5) * spacing;
    if (x <= right) result.get(owner)!.push([x, box.y + (row + 0.5) * rowHeight]);
  }
  return result;
}

/** All dots are one path: lines without a length, whose round ends are the dots. Neighbours are a short step away. */
export function toDotPath(dots: readonly Point[]): string {
  let path = '';
  let [lastX, lastY] = [NaN, NaN];
  for (const dot of dots) {
    const [x, y] = [round(dot[0]), round(dot[1])];
    path += y === lastY ? `m${round(x - lastX)},0h0` : `M${x},${y}h0`;
    [lastX, lastY] = [x, y];
  }
  return path;
}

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
