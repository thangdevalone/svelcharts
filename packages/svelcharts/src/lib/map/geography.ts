import type * as WorldData from './worldData.js';
import { arcs, countries, perDegree } from './worldData.js';

/** Degrees: east and west of Greenwich, then north and south of the equator. */
export type Position = readonly [longitude: number, latitude: number];
type Ring = ReadonlyArray<Position>;

/** A country, province or anything else with a border. */
export interface Region {
  /** For countries the ISO code with three letters. */
  id: string;
  name: string;
  /** What data can call it too, for example the ISO code with two letters. */
  aliases: ReadonlyArray<string>;
  /** Outlines, each with the holes in it. */
  polygons: ReadonlyArray<ReadonlyArray<Ring>>;
  /**
   * Places of islands that are too small for an outline. They are drawn as points in the colour of the region,
   * large enough to be found on every map.
   */
  islands?: ReadonlyArray<Position>;
  /** Stands for a region that is too small to have an outline. */
  point?: Position;
}
export type Geography = ReadonlyArray<Region>;

/** The part of GeoJSON that a map needs. */
export interface GeoJson {
  type: 'FeatureCollection';
  features: ReadonlyArray<{
    id?: string | number;
    properties?: Record<string, unknown> | null;
    geometry: { type: string; coordinates?: unknown } | null;
  }>;
}

/** Islands that the source has left out. */
const islands: Record<string, ReadonlyArray<Position>> = {
  VNM: [
    // Hoàng Sa, the Paracel Islands
    [111.2, 15.78],
    [111.6, 16.53],
    [111.76, 16.04],
    [112.33, 16.85],
    [112.73, 16.66],
    // Trường Sa, the Spratly Islands
    [111.92, 8.65],
    [112.92, 7.89],
    [112.9, 8.85],
    [114.03, 10.0],
    [114.28, 11.05],
    [114.36, 9.73],
    [114.4, 10.38],
    [115.02, 11.11],
    [115.83, 10.77],
  ],
};

type Packed = Pick<typeof WorldData, 'arcs' | 'countries' | 'perDegree'>;

function unpack({ arcs, countries, perDegree }: Packed): Geography {
  const lines = arcs.map((steps) => {
    const line: Array<[number, number]> = [];
    let [x, y] = [0, 0];
    for (let i = 0; i < steps.length; i += 2) {
      x += steps[i]!;
      y += steps[i + 1]!;
      line.push([x / perDegree, y / perDegree]);
    }
    return line;
  });
  const toRing = (references: number[]) =>
    references.flatMap((reference) => {
      const line = reference < 0 ? [...lines[~reference]!].reverse() : lines[reference]!;
      // Every line starts where the one before has ended.
      return line.slice(1);
    });
  return countries.map(([id, alpha2, name, shape]): Region => {
    const base = { id, name, aliases: alpha2 ? [alpha2] : [] };
    if (typeof shape[0] === 'number') {
      const [x, y] = shape as [number, number];
      return { ...base, polygons: [], point: [x / perDegree, y / perDegree] };
    }
    return { ...base, polygons: (shape as number[][][]).map((rings) => rings.map(toRing)), islands: islands[id] };
  });
}

let world: Geography | undefined;
/** All countries, as Natural Earth draws them. Unpacked once, when the first map needs them. */
export const getWorld = (): Geography => (world ??= unpack({ arcs, countries, perDegree }));

let details: Promise<Geography> | undefined;
/** The same with ten times finer borders, in a file of its own (230 KB with gzip) that is loaded on the first call. */
export function loadDetailedWorld(): Promise<Geography> {
  details ??= import('./worldDetails.js').then(unpack);
  // Without a connection it can be tried again.
  details.catch(() => (details = undefined));
  return details;
}

const idNames = ['id', 'iso_a3', 'ISO_A3', 'adm0_a3', 'ADM0_A3', 'code', 'iso_3166_2'];
const nameNames = ['name', 'NAME', 'Name', 'name_en', 'NAME_1'];
const firstOf = (properties: Record<string, unknown>, names: readonly string[]) =>
  names.map((name) => properties[name]).find((value) => typeof value === 'string' || typeof value === 'number');

export function readGeoJson({ features }: GeoJson): Geography {
  return features.map(({ id, properties, geometry }, index): Region => {
    const all = properties ?? {};
    const name = firstOf(all, nameNames);
    const ownId = id ?? firstOf(all, idNames) ?? name ?? index;
    const base = { id: String(ownId), name: String(name ?? ownId), aliases: [] };
    const coordinates = geometry?.coordinates;
    if (geometry?.type === 'Polygon') return { ...base, polygons: [coordinates as Ring[]] };
    if (geometry?.type === 'MultiPolygon') return { ...base, polygons: coordinates as Ring[][] };
    if (geometry?.type === 'Point') return { ...base, polygons: [], point: coordinates as Position };
    return { ...base, polygons: [] };
  });
}
export const readGeography = (geography: Geography | GeoJson | undefined): Geography =>
  geography === undefined ? getWorld() : 'features' in geography ? readGeoJson(geography) : geography;

/** Finds regions by id, alias or name, no matter how they are capitalised. */
export function createRegionFinder(geography: Geography): (name: unknown) => Region | undefined {
  const byName = new Map<string, Region>();
  const add = (name: string, region: Region) => {
    const key = name.toLowerCase();
    if (!byName.has(key)) byName.set(key, region);
  };
  // An id wins over the name of another region.
  for (const region of geography) add(region.id, region);
  for (const region of geography) for (const name of [...region.aliases, region.name]) add(name, region);
  return (name) => (name == null ? undefined : byName.get(String(name).toLowerCase()));
}
