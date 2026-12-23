// Writes src/lib/map/worldData.ts: the outlines of all countries, simplified for charts. Run it by hand after a change.
//
// Source: Natural Earth 1:50m, in the public domain, as packed by world-atlas (ISC).
import { writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { feature, quantize } from 'topojson-client';
import { presimplify, simplify } from 'topojson-simplify';

const require = createRequire(import.meta.url);
const topology = require('world-atlas/countries-50m.json');
const iso = require('i18n-iso-countries');

/** Points that change a border by less, in square degrees, are left out. */
const DETAIL = 0.04;
/** Smaller islands are left out, and smaller countries are a point. */
const SMALLEST_ISLAND = 0.06;
const SMALLEST_COUNTRY = 0.12;
/** Coordinates are whole numbers: tenths of a degree. */
const PER_DEGREE = 10;

const names = new Intl.DisplayNames(['en'], { type: 'region' });
const codes = { Kosovo: ['XK', 'XKX'], Somaliland: ['', 'SOL'], 'N. Cyprus': ['', 'CYN'] };
const leftOut = new Set(['Antarctica', 'Siachen Glacier', 'Indian Ocean Ter.', 'Ashmore and Cartier Is.']);

const area = (ring) =>
  Math.abs(
    ring.reduce((sum, [x, y], i) => {
      const [nextX, nextY] = ring[(i + 1) % ring.length];
      return sum + x * nextY - nextX * y;
    }, 0),
  ) / 2;
const outlinesOf = ({ geometry }) =>
  !geometry ? [] : geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates;

const exact = new Map(feature(topology, topology.objects.countries).features.map((f) => [f.properties.name, f]));
const small = simplify(presimplify(topology), DETAIL);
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
    if ((outlines[0]?.size ?? 0) < SMALLEST_COUNTRY) {
      const [largest] = outlinesOf(exact.get(name)).sort((a, b) => area(b[0]) - area(a[0]));
      const xs = largest[0].map(([x]) => x);
      const ys = largest[0].map(([, y]) => y);
      const middle = (values) => {
        const sorted = values.toSorted((a, b) => a - b);
        return round((sorted[0] + sorted.at(-1)) / 2);
      };
      return [alpha3, alpha2, label, [middle(xs), middle(ys)]];
    }
    const kept = outlines.filter(({ size }, i) => i === 0 || size >= SMALLEST_ISLAND);
    return [alpha3, alpha2, label, kept.map(({ rings }) => rings.map((ring) => ring.map(useArc)))];
  })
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
  new URL('../src/lib/map/worldData.ts', import.meta.url),
  `// Written by scripts/build-world.mjs. Natural Earth 1:50m, public domain, as packed by world-atlas (ISC).
// prettier-ignore
export const perDegree = ${PER_DEGREE};
/** Borders, which two countries share: a point, then the steps to the next ones. */
// prettier-ignore
export const arcs: number[][] = ${JSON.stringify(packed)};
/** ISO codes, name, and outlines made of borders. A country that is too small for that is a point. */
// prettier-ignore
export const countries: Array<[alpha3: string, alpha2: string, name: string, shape: [number, number] | number[][][]]> = ${JSON.stringify(countries)};
`,
);
console.log(
  `${countries.length} countries, ${countries.filter(([, , , s]) => typeof s[0] === 'number').length} of them points, ${packed.length} borders.`,
);
