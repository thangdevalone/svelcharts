// Writes the outlines of all countries, simplified for charts. Run it by hand after a change.
//
// - src/lib/map/worldData.ts, for a map of the world
// - src/lib/map/worldDetails.ts, for a map of a part of it. It is loaded when it is needed.
//
// Source: Natural Earth 1:50m and 1:10m, in the public domain, as packed by world-atlas (ISC).
import { writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { feature, mergeArcs, quantize } from 'topojson-client';
import { presimplify, simplify } from 'topojson-simplify';

const require = createRequire(import.meta.url);
const iso = require('i18n-iso-countries');

const names = new Intl.DisplayNames(['en'], { type: 'region' });
const codes = { Kosovo: ['XK', 'XKX'], Somaliland: ['', 'SOL'], 'N. Cyprus': ['', 'CYN'] };
const leftOut = new Set([
  'Antarctica',
  'Siachen Glacier',
  'Indian Ocean Ter.',
  'Ashmore and Cartier Is.',
  // Only in the finer source, and mostly rocks. The Spratly Islands are part of Vietnam, see geography.ts.
  'Spratly Is.',
  'Scarborough Reef',
  'Bajo Nuevo Bank',
  'Serranilla Bank',
  'Clipperton I.',
  'Coral Sea Is.',
  'U.S. Minor Outlying Is.',
  'Gibraltar',
  'Tuvalu',
]);
/** Places with a code of their own that the source leaves out, or draws as a part of a country far away. */
const morePoints = {
  BES: [-68.27, 12.18],
  CCK: [96.85, -12.17],
  CXR: [105.65, -10.48],
  GIB: [-5.35, 36.14],
  GLP: [-61.5, 16.25],
  MTQ: [-61, 14.65],
  MYT: [45.15, -12.82],
  REU: [55.53, -21.12],
  TKL: [-171.8, -9.2],
  TUV: [179.2, -8.52],
};
/** Bases and zones that the finer source has cut out of a country. */
const partsOf = {
  Cyprus: ['Akrotiri', 'Dhekelia', 'Cyprus U.N. Buffer Zone'],
  Kazakhstan: ['Baikonur'],
  Cuba: ['USNB Guantanamo Bay'],
};
/** The finer source gives the Paracel Islands to China. Here they are part of Vietnam, see geography.ts. */
const isParacel = (name, [[[x, y]]]) => name === 'China' && x > 110.8 && x < 113.2 && y > 15.4 && y < 17.4;

const area = (ring) =>
  Math.abs(
    ring.reduce((sum, [x, y], i) => {
      const [nextX, nextY] = ring[(i + 1) % ring.length];
      return sum + x * nextY - nextX * y;
    }, 0),
  ) / 2;
const outlinesOf = ({ geometry }) =>
  !geometry ? [] : geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates;

/**
 * @param source file of world-atlas
 * @param file name of the file to write
 * @param detail points that change a border by less, in square degrees, are left out
 * @param smallestIsland smaller ones are left out, in square degrees
 * @param smallestCountry smaller ones are a point
 * @param perDegree coordinates are whole numbers: parts of a degree
 */
async function build({ source, file, detail, smallestIsland, smallestCountry, perDegree }) {
  const PER_DEGREE = perDegree;
  const topology = require(`world-atlas/${source}.json`);
  const all = topology.objects.countries.geometries;
  for (const [name, parts] of Object.entries(partsOf)) {
    const whole = all.find(({ properties }) => properties.name === name);
    const pieces = all.filter(({ properties }) => parts.includes(properties.name));
    if (pieces.length === 0) continue;
    Object.assign(whole, mergeArcs(topology, [whole, ...pieces]));
    topology.objects.countries.geometries = topology.objects.countries.geometries.filter(
      (geometry) => !pieces.includes(geometry),
    );
  }
  for (const geometry of topology.objects.countries.geometries) {
    if (geometry.type !== 'MultiPolygon') continue;
    const outlines = feature(topology, geometry).geometry.coordinates;
    geometry.arcs = geometry.arcs.filter((_, i) => !isParacel(geometry.properties.name, outlines[i]));
  }

  const exact = new Map(feature(topology, topology.objects.countries).features.map((f) => [f.properties.name, f]));
  const small = simplify(presimplify(topology), detail);
  const { arcs, transform, objects } = quantize(small, 360 * PER_DEGREE + 1);
  const absolute = arcs.map((arc) => {
    let [x, y] = [0, 0];
    return arc.map(([dx, dy]) => {
      x += dx;
      y += dy;
      return [
        Math.round((x * transform.scale[0] + transform.translate[0]) * PER_DEGREE),
        Math.round((y * transform.scale[1] + transform.translate[1]) * PER_DEGREE),
      ];
    });
  });

  const HALF = 180 * PER_DEGREE;
  /** The part of a ring on one side of a line from pole to pole. */
  const cut = (ring, line, isKept) =>
    ring.flatMap((point, i) => {
      const before = ring[(i + ring.length - 1) % ring.length];
      const isIn = isKept(point[0]);
      if (isIn === isKept(before[0])) return isIn ? [point] : [];
      const share = (line - before[0]) / (point[0] - before[0]);
      const border = [line, Math.round(before[1] + share * (point[1] - before[1]))];
      return isIn ? [border, point] : [border];
    });
  /** World Atlas has joined what lies on both sides of the date line. On a flat map, that is torn apart again. */
  function splitAtDateLine(references) {
    const ring = ringOf(references);
    let shift = 0;
    const unrolled = ring.map(([x, y], i) => {
      const step = i === 0 ? 0 : x - ring[i - 1][0];
      if (step > HALF) shift -= 2 * HALF;
      if (step < -HALF) shift += 2 * HALF;
      return [x + shift, y];
    });
    if (unrolled.every(([x], i) => x === ring[i][0])) return [references];
    return [-1, 0, 1].flatMap((turn) => {
      const [west, east] = [(2 * turn - 1) * HALF, (2 * turn + 1) * HALF];
      const part = cut(
        cut(unrolled, west, (x) => x >= west),
        east,
        (x) => x <= east,
      ).map(([x, y]) => [x - 2 * turn * HALF, y]);
      if (part.length < 3 || area(part) === 0) return [];
      // A border of its own: the ring, which comes back to its start.
      return [[absolute.push([part.at(-1), ...part]) - 1]];
    });
  }

  const used = new Map();
  const useArc = (reference) => {
    const index = reference < 0 ? ~reference : reference;
    if (!used.has(index)) used.set(index, used.size);
    return reference < 0 ? ~used.get(index) : used.get(index);
  };
  const ringOf = (references) =>
    references.flatMap((reference) =>
      reference < 0 ? [...absolute[~reference]].reverse().slice(1) : absolute[reference].slice(1),
    );

  const round = (value) => Math.round(value * PER_DEGREE);
  const countries = objects.countries.geometries
    .filter(({ properties }) => !leftOut.has(properties.name))
    .map(({ id, type, arcs: references, properties: { name } }) => {
      const [alpha2, alpha3] = codes[name] ?? [iso.numericToAlpha2(id) ?? '', iso.numericToAlpha3(id) ?? ''];
      const label = alpha2 ? names.of(alpha2) : name.replace('N. ', 'Northern ');
      const outlines = (type === 'Polygon' ? [references] : (references ?? []))
        // No country that crosses the date line has a hole in it.
        .flatMap((rings) => (rings.length === 1 ? splitAtDateLine(rings[0]).map((ring) => [ring]) : [rings]))
        .map((rings) => rings.filter((ring) => area(ringOf(ring)) > 0))
        .filter((rings) => rings.length > 0)
        .map((rings) => ({ rings, size: area(ringOf(rings[0])) / PER_DEGREE ** 2 }))
        .sort((a, b) => b.size - a.size);
      if ((outlines[0]?.size ?? 0) < smallestCountry) {
        const [largest] = outlinesOf(exact.get(name)).sort((a, b) => area(b[0]) - area(a[0]));
        const xs = largest[0].map(([x]) => x);
        const ys = largest[0].map(([, y]) => y);
        const middle = (values) => {
          const sorted = values.toSorted((a, b) => a - b);
          return round((sorted[0] + sorted.at(-1)) / 2);
        };
        return [alpha3, alpha2, label, [middle(xs), middle(ys)]];
      }
      const kept = outlines.filter(({ size }, i) => i === 0 || size >= smallestIsland);
      return [alpha3, alpha2, label, kept.map(({ rings }) => rings.map((ring) => ring.map(useArc)))];
    })
    .concat(
      Object.entries(morePoints).map(([alpha3, position]) => {
        const alpha2 = iso.alpha3ToAlpha2(alpha3);
        return [alpha3, alpha2, names.of(alpha2), position.map(round)];
      }),
    )
    .sort(([a], [b]) => a.localeCompare(b));

  const twice = countries.filter(([id], i) => id === countries[i - 1]?.[0]);
  if (twice.length > 0) throw new Error(`More than one shape for ${twice.map(([id]) => id).join()}`);

  const packed = [...used.keys()].map((index) => {
    let [x, y] = [0, 0];
    return absolute[index].flatMap(([nextX, nextY]) => {
      const step = [nextX - x, nextY - y];
      [x, y] = [nextX, nextY];
      return step;
    });
  });

  await writeFile(
    new URL(`../src/lib/map/${file}.ts`, import.meta.url),
    `// Written by scripts/build-world.mjs. Natural Earth ${source === 'countries-10m' ? '1:10m' : '1:50m'}, public domain, as packed by world-atlas (ISC).
// prettier-ignore
export const perDegree: number = ${PER_DEGREE};
/** Borders, which two countries share: a point, then the steps to the next ones. */
// prettier-ignore
export const arcs: number[][] = ${JSON.stringify(packed)};
/** ISO codes, name, and outlines made of borders. A country that is too small for that is a point. */
// prettier-ignore
export const countries: Array<[alpha3: string, alpha2: string, name: string, shape: [number, number] | number[][][]]> = ${JSON.stringify(countries)};
`,
  );
  console.log(
    `${file}: ${countries.length} countries, ${countries.filter(([, , , s]) => typeof s[0] === 'number').length} of them points, ${packed.length} borders.`,
  );
}

await build({
  source: 'countries-50m',
  file: 'worldData',
  detail: 0.04,
  smallestIsland: 0.06,
  smallestCountry: 0.12,
  perDegree: 10,
});
await build({
  source: 'countries-10m',
  file: 'worldDetails',
  detail: 0.0008,
  smallestIsland: 0.0015,
  smallestCountry: 0.02,
  perDegree: 100,
});
