import type { CartesianViewBoxRequired } from '../core/util/types.js';
import type { Geography, Position } from './geography.js';

export type ProjectionName = 'naturalEarth' | 'equalEarth' | 'mercator' | 'miller' | 'equirectangular';
/** Longitude and latitude in radians to a place without a unit. y goes up. */
export type RawProjection = (longitude: number, latitude: number) => [x: number, y: number];
export type Bounds = readonly [west: number, south: number, east: number, north: number];
export type AreaName =
  'world' | 'africa' | 'asia' | 'europe' | 'northAmerica' | 'oceania' | 'southAmerica' | 'southeastAsia';

export const areas: Record<AreaName, Bounds> = {
  world: [-180, -56, 180, 84],
  africa: [-20, -36, 53, 38],
  asia: [26, -11, 150, 55],
  europe: [-12, 34, 42, 71],
  northAmerica: [-168, 7, -52, 74],
  oceania: [110, -48, 180, 0],
  southAmerica: [-83, -56, -33, 14],
  southeastAsia: [92, -11, 142, 29],
};

const HALF_ROOT_3 = Math.sqrt(3) / 2;
/** Both ends of the world are infinitely far away there. */
const LIMIT = (85 * Math.PI) / 180;
const withinLimit = (latitude: number) => Math.min(Math.max(latitude, -LIMIT), LIMIT);

export const projections: Record<ProjectionName, RawProjection> = {
  /** Neither the shapes nor the sizes are quite right, and so nothing looks wrong. Tom Patterson, 2011. */
  naturalEarth(longitude, latitude) {
    const second = latitude * latitude;
    const fourth = second * second;
    return [
      longitude *
        (0.8707 - 0.131979 * second + fourth * (-0.013791 + fourth * (0.003971 * second - 0.001529 * fourth))),
      latitude * (1.007226 + second * (0.015085 + fourth * (-0.044475 + 0.028874 * second - 0.005916 * fourth))),
    ];
  },
  /** Every country has the right size. Šavrič, Patterson and Jenny, 2018. */
  equalEarth(longitude, latitude) {
    const angle = Math.asin(HALF_ROOT_3 * Math.sin(latitude));
    const square = angle * angle;
    const sixth = square * square * square;
    return [
      (longitude * Math.cos(angle)) /
        (HALF_ROOT_3 * (1.340264 + 3 * -0.081106 * square + sixth * (7 * 0.000893 + 9 * 0.003796 * square))),
      angle * (1.340264 + -0.081106 * square + sixth * (0.000893 + 0.003796 * square)),
    ];
  },
  mercator: (longitude, latitude) => [longitude, Math.log(Math.tan(Math.PI / 4 + withinLimit(latitude) / 2))],
  miller: (longitude, latitude) => [longitude, 1.25 * Math.log(Math.tan(Math.PI / 4 + 0.4 * latitude))],
  equirectangular: (longitude, latitude) => [longitude, latitude],
};

export type Project = (position: Position) => [x: number, y: number];

const RADIANS = Math.PI / 180;

/** Makes the area as large as fits, in the middle. */
export function createProject(
  projection: ProjectionName | RawProjection,
  [west, south, east, north]: Bounds,
  box: CartesianViewBoxRequired,
): Project {
  const raw = typeof projection === 'function' ? projection : projections[projection];
  let [left, right, bottom, top] = [Infinity, -Infinity, Infinity, -Infinity];
  const add = (longitude: number, latitude: number) => {
    const [x, y] = raw(longitude * RADIANS, latitude * RADIANS);
    left = Math.min(left, x);
    right = Math.max(right, x);
    bottom = Math.min(bottom, y);
    top = Math.max(top, y);
  };
  // The sides can be curved, so their corners are not enough.
  for (let i = 0; i <= 20; i++) {
    const longitude = west + ((east - west) * i) / 20;
    const latitude = south + ((north - south) * i) / 20;
    add(longitude, south);
    add(longitude, north);
    add(west, latitude);
    add(east, latitude);
  }
  if (south < 0 && north > 0) {
    add(west, 0);
    add(east, 0);
  }
  const scale = Math.min(box.width / (right - left || 1), box.height / (top - bottom || 1));
  const startX = box.x + (box.width - (right - left) * scale) / 2 - left * scale;
  const startY = box.y + (box.height - (top - bottom) * scale) / 2 + top * scale;
  return ([longitude, latitude]) => {
    const [x, y] = raw(longitude * RADIANS, latitude * RADIANS);
    return [startX + x * scale, startY - y * scale];
  };
}

/** The bounds of what is drawn, for a geography that is not the world. */
export function getBounds(geography: Geography): Bounds {
  let [west, south, east, north] = [Infinity, Infinity, -Infinity, -Infinity];
  const add = ([x, y]: Position) => {
    west = Math.min(west, x);
    south = Math.min(south, y);
    east = Math.max(east, x);
    north = Math.max(north, y);
  };
  for (const { polygons, point, islands } of geography) {
    if (point) add(point);
    islands?.forEach(add);
    for (const [outline] of polygons) outline?.forEach(add);
  }
  return west === Infinity ? areas.world : [west, south, east, north];
}
