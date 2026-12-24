import { describe, expect, it } from 'vitest';
import { getBoxStats, readBoxStats } from '../../src/lib/cartesian/boxStats.js';
import { layoutCalendar, layoutGrid, toDay, type CalendarOptions } from '../../src/lib/chart/heatmapLayout.js';
import { createColorScale, getValueRange } from '../../src/lib/color/colorScale.js';
import {
  createRegionFinder,
  getWorld,
  loadDetailedWorld,
  readGeoJson,
  type Geography,
  type Region,
} from '../../src/lib/map/geography.js';
import { createTurn, followGreatCircle, placeDotsOnBall } from '../../src/lib/map/globe.js';
import { placeLabels, toGround } from '../../src/lib/map/labels.js';
import { areas, createProject, projections, unproject } from '../../src/lib/map/projection.js';
import { getArc, placeDots, projectRegions, toCirclePath, toPath } from '../../src/lib/map/shapes.js';

const box = { x: 0, y: 0, width: 800, height: 400 };
const measure = (text: string) => ({ width: text.length * 7, height: 14 });

describe('box plot', () => {
  it('interpolates quartiles as NumPy does, in any order of the values', () => {
    expect(getBoxStats([4, 1, 3, 2])).toEqual({ min: 1, q1: 1.75, median: 2.5, q3: 3.25, max: 4, outliers: [] });
    expect(getBoxStats([10, 9])).toMatchObject({ q1: 9.25, median: 9.5, q3: 9.75 });
    expect(getBoxStats([7])).toEqual({ min: 7, q1: 7, median: 7, q3: 7, max: 7, outliers: [] });
  });
  it('ends a whisker at the last value within reach, and calls the others outliers', () => {
    const values = [-50, 1, 2, 3, 4, 5, 6, 7, 8, 9, 40, 60];
    expect(getBoxStats(values)).toMatchObject({ min: 1, max: 9, outliers: [-50, 40, 60] });
    expect(getBoxStats(values, Infinity)).toMatchObject({ min: -50, max: 60, outliers: [] });
    expect(getBoxStats([5, 5, 5, 5, 9])).toMatchObject({ min: 5, max: 5, outliers: [9] });
  });
  it('never lets a whisker end inside of the box', () => {
    const { min, q1, q3, max } = getBoxStats([0, 0, 100, 100, 100, 100, 100, 101, 1000])!;
    expect(min).toBeLessThanOrEqual(q1);
    expect(max).toBeGreaterThanOrEqual(q3);
  });
  it('leaves out what is no number, and takes numbers that are known', () => {
    expect(getBoxStats([null, NaN, '3', Infinity])).toBeUndefined();
    expect(getBoxStats([null, 2, NaN, 4])).toMatchObject({ min: 2, max: 4 });
    const known = { min: 1, q1: 2, median: 3, q3: 4, max: 5 };
    expect(readBoxStats(known, 1.5)).toBe(known);
    expect(readBoxStats({ min: 1 }, 1.5)).toBeUndefined();
    const values = [1, 2, 3];
    expect(readBoxStats(values, 1.5)).toBe(readBoxStats(values, 1.5));
    expect(readBoxStats(values, 3)).not.toBe(undefined);
  });
});

describe('colour scale', () => {
  it('goes from a tint to the colour, or through a list', () => {
    const one = createColorScale({ colors: 'red', domain: [0, 10] });
    expect(one(10)).toBe('red');
    expect(one(99)).toBe('red');
    expect(one(-5)).toContain('red 12%, transparent');
    const three = createColorScale({ colors: ['blue', 'white', 'red'], domain: [-1, 0, 4] });
    expect([-1, 0, 4].map(three)).toEqual(['blue', 'white', 'red']);
    expect(three(2)).toBe('color-mix(in oklab, red 50%, white)');
    expect(three(-0.5)).toBe('color-mix(in oklab, white 50%, blue)');
  });
  it('has as many colours as steps', () => {
    const scale = createColorScale({ colors: ['white', 'black'], domain: [0, 100], steps: 4 });
    expect(new Set(Array.from({ length: 101 }, (_, i) => scale(i))).size).toBe(4);
    expect(scale(0)).toBe('white');
    expect(scale(100)).toBe('black');
  });
  it('survives values that are all the same, and none', () => {
    expect(createColorScale({ colors: 'red', domain: [5, 5] })(5)).toBe('red');
    expect(getValueRange([])).toEqual([0, 1]);
    expect(getValueRange([undefined, 3, NaN, 8])).toEqual([0, 8]);
    expect(getValueRange([-3, 8])).toEqual([-3, 8]);
  });
});

describe('heatmap', () => {
  const entries = [
    { x: 'a', y: 1, value: 5, payload: 'first' },
    { x: 'b', y: 2, value: 7, payload: 'second' },
  ];
  const options = { entries, area: box, gap: 0, measure, formatX: String, formatY: String, nameOf: () => '' };

  it('has a field for every column and row, also without data', () => {
    const { cells, ticks } = layoutGrid(options);
    expect(cells.map(({ value }) => value)).toEqual([5, undefined, undefined, 7]);
    expect(ticks.map(({ text }) => text)).toEqual(['1', '2', 'a', 'b']);
    expect(cells[3]!.x + cells[3]!.width).toBeCloseTo(800);
  });
  it('follows the given order', () => {
    const { cells } = layoutGrid({ ...options, columns: ['b', 'a'], rows: [2] });
    expect(cells.map(({ value }) => value)).toEqual([7, undefined]);
  });
  it('leaves out names that have no room', () => {
    const many = Array.from({ length: 200 }, (_, i) => ({ x: `day ${i}`, y: 1, value: i, payload: i }));
    const { ticks } = layoutGrid({ ...options, entries: many });
    expect(ticks.length).toBeLessThan(20);
  });
});

describe('calendar', () => {
  const calendar = (changes: Partial<CalendarOptions>) =>
    layoutCalendar({
      entries: [],
      from: undefined,
      to: undefined,
      weekStart: 1,
      area: box,
      gap: 0,
      measure,
      hasMonths: true,
      hasWeekdays: true,
      locale: 'en',
      ...changes,
    });

  it('has every day once, in the row of its weekday', () => {
    const { cells, ticks } = calendar({ from: '2024-01-01', to: '2024-12-31' });
    expect(cells).toHaveLength(366);
    expect(cells[0]!.name).toBe('Mon, Jan 1, 2024');
    expect(cells[59]!.name).toBe('Thu, Feb 29, 2024');
    const rows = [...new Set(cells.map(({ y }) => y))].sort((a, b) => a - b);
    expect(rows).toHaveLength(7);
    expect(cells[59]!.y).toBe(rows[3]);
    expect(ticks.map(({ text }) => text).filter((text) => text.length === 3)).toEqual(
      expect.arrayContaining(['Jan', 'Dec', 'Mon', 'Wed', 'Fri']),
    );
  });
  it('can start the week on Sunday', () => {
    const { cells } = calendar({ from: '2026-03-01', to: '2026-03-08', weekStart: 0 });
    expect(cells[0]!.y).toBe(cells[7]!.y);
    expect(cells[7]!.x).toBeGreaterThan(cells[6]!.x);
    expect(cells[6]!.x).toBe(cells[0]!.x);
  });
  it('reads days without moving them to another time zone', () => {
    expect(toDay('1970-01-02')).toBe(1);
    expect(toDay('1970-01-02T23:59:59Z')).toBe(1);
    expect(toDay(new Date(1970, 0, 2, 23, 59))).toBe(1);
    expect(toDay(new Date(1970, 0, 2, 0, 1).getTime())).toBe(1);
    for (const value of [undefined, null, 'soon', NaN, new Date(NaN)]) expect(toDay(value)).toBeUndefined();
    expect(calendar({ entries: [{ date: 'soon', value: 1, payload: 1 }] })).toEqual({ cells: [], ticks: [] });
  });
});

describe('borders', () => {
  const inBox = (region: Region, [west, south, east, north]: readonly number[]) =>
    region.polygons.filter(([outline]) =>
      outline!.every(([x, y]) => x > west! && x < east! && y > south! && y < north!),
    );
  it('are finer in the detailed world, for the same countries', async () => {
    const [simple, detailed] = [getWorld(), await loadDetailedWorld()];
    expect(detailed.map(({ id }) => id)).toEqual(simple.map(({ id }) => id));
    const count = (world: Geography) =>
      world.reduce((sum, { polygons }) => sum + polygons.flat().reduce((all, ring) => all + ring.length, 0), 0);
    expect(count(detailed)).toBeGreaterThan(count(simple) * 8);
  });
  it('have Hoàng Sa and Trường Sa with Vietnam, and with nobody else', async () => {
    for (const world of [getWorld(), await loadDetailedWorld()]) {
      const vietnam = world.find(({ id }) => id === 'VNM')!;
      expect(vietnam.islands!.filter(([x, y]) => x > 111 && x < 113 && y > 15 && y < 18)).toHaveLength(5);
      expect(vietnam.islands!.filter(([x, y]) => x > 111 && x < 116 && y > 6 && y < 12)).toHaveLength(9);
      for (const region of world) {
        if (region.id === 'VNM') continue;
        expect(inBox(region, [110.8, 15.4, 113.2, 17.4]), region.id).toEqual([]);
        expect(inBox(region, [111, 6.5, 116.5, 12]), region.id).toEqual([]);
      }
    }
  });
});

describe('a flat map', () => {
  it('has every country upright, also far from the middle', () => {
    const lean = (flatness: number) => {
      const project = createProject('equalEarth', areas.world, box, flatness);
      return Math.abs(project([140, 45])[0] - project([140, 30])[0]);
    };
    expect(lean(0)).toBeGreaterThan(20);
    expect(lean(1)).toBeLessThan(1e-9);
  });
  it('shows a part of the world around its own middle', () => {
    const project = createProject('naturalEarth', areas.southeastAsia, box);
    expect(project([117, 25])[0]).toBeCloseTo(project([117, -5])[0], 9);
    expect(project([117, 25])[0]).toBeCloseTo(400, 9);
  });
  it.each([0, 0.4, 1])('finds the place at a pixel, at a flatness of %s', (flatness) => {
    const project = createProject('naturalEarth', areas.world, box, flatness);
    const [longitude, latitude] = unproject(project, project([105.8, 21]));
    expect(longitude).toBeCloseTo(105.8, 6);
    expect(latitude).toBeCloseTo(21, 6);
  });
});

describe('names on a map', () => {
  const size = { width: 40, height: 12 };
  const place = (circles: Array<{ x: number; y: number; r: number }>, names = 1) =>
    placeLabels(
      circles.slice(0, names).map((circle) => ({ ...circle, ...size })),
      circles,
      box,
    );
  const marker = { x: 100, y: 100, r: 4 };
  it('are to the right, or where there is room', () => {
    expect(place([marker])[0]).toMatchObject({ x: 109, y: 100, textAnchor: 'start' });
    expect(place([marker, { x: 120, y: 100, r: 4 }])[0]).toMatchObject({ x: 91, textAnchor: 'end' });
    expect(place([{ ...marker, x: 790 }])[0]).toMatchObject({ textAnchor: 'end' });
    const beside = [marker, { x: 120, y: 100, r: 4 }, { x: 80, y: 100, r: 4 }];
    expect(place(beside)[0]).toMatchObject({ x: 100, textAnchor: 'middle' });
  });
  it('are beside a coloured area and not on it', () => {
    const ground = toGround([
      [
        [60, 60],
        [180, 60],
        [180, 140],
        [60, 140],
      ],
    ]);
    const left = { x: 64, y: 100, r: 4 };
    const [found] = placeLabels([{ ...left, ...size }], [left], box, [ground]);
    expect(found).toMatchObject({ x: 55, textAnchor: 'end' });
  });
  it('never cover each other, and are left out without room', () => {
    const crowd = Array.from({ length: 30 }, (_, i) => ({
      x: 100 + (i % 6) * 12,
      y: 100 + Math.floor(i / 6) * 12,
      r: 4,
    }));
    const places = place(crowd, 30);
    expect(places.some((found) => found === undefined)).toBe(true);
    expect(places.some((found) => found !== undefined)).toBe(true);
  });
});

describe('a dot map', () => {
  it.each([400, 1140])('has a dot for every country, however small, at a width of %s', (width) => {
    const area = { x: 0, y: 0, width, height: width / 2.1 };
    const regions = projectRegions(getWorld(), createProject('naturalEarth', areas.world, area), area);
    const dots = placeDots(regions, area, width / 200, true);
    const missing = regions.filter((region) => dots.get(region)!.length === 0).map(({ region }) => region.name);
    expect(missing).toEqual([]);
  });
  it('knows every country with an ISO code, except for the ice', () => {
    const ids = new Set(getWorld().map(({ id }) => id));
    for (const id of ['GIB', 'TUV', 'REU', 'MYT', 'GLP', 'MTQ', 'TKL', 'BES', 'CXR', 'CCK']) expect(ids).toContain(id);
  });
});

describe('globe', () => {
  it('turns a place into the middle, and its opposite to the back', () => {
    const turn = createTurn([105.8, 21]);
    turn([105.8, 21]).forEach((value, i) => expect(value).toBeCloseTo([0, 0, 1][i]!, 12));
    turn([-74.2, -21]).forEach((value, i) => expect(value).toBeCloseTo([0, 0, -1][i]!, 12));
    expect(createTurn([0, 0])([90, 0])[0]).toBeCloseTo(1);
    expect(createTurn([0, 0])([0, 90])[1]).toBeCloseTo(1);
  });
  it('flies the shortest way, also over the date line', () => {
    const way = followGreatCircle([170, 0], [-170, 0], 0.2);
    expect(way.every(([[longitude, latitude]]) => Math.abs(longitude) > 169.9 && Math.abs(latitude) < 1e-9)).toBe(true);
    const [first, last] = [way[0]!, way.at(-1)!];
    expect([first[1], last[1]]).toEqual([0, 0]);
    // Between Berlin and Tokyo, it goes far to the north.
    expect(followGreatCircle([13.4, 52.5], [139.7, 35.7], 0).some(([[, latitude]]) => latitude > 65)).toBe(true);
    for (const [[x, y]] of followGreatCircle([0, 0], [180, 0], 0.2)) expect(Number.isFinite(x + y)).toBe(true);
  });
  it('has dots everywhere on land at the same distance, and one for the smallest country', () => {
    const dots = placeDotsOnBall(getWorld(), 2);
    expect(dots).toBe(placeDotsOnBall(getWorld(), 2));
    const count = (id: string) => dots.get(getWorld().find((region) => region.id === id)!)!.length;
    expect(count('SGP')).toBe(1);
    // Russia is 2.2 times as large as Australia, whatever a flat map says.
    expect(count('RUS') / count('AUS')).toBeCloseTo(2.2, 0);
  });
});

describe('map', () => {
  const project = createProject('equirectangular', areas.world, box);
  const world = getWorld();
  const find = createRegionFinder(world);

  // The expected values come from d3-geo.
  it.each([
    [1, 0.5, [0.8107116912821046, 0.567481419934245], [1, 0.5222381032784402]],
    [-2.5, -0.9, [-1.7537741145682062, -0.9660154004785126], [-2.5, -1.0539231137410856]],
    [3.1, 1.3, [1.7306980013923516, 1.2492314139750067], [3.1, 1.9933983197463736]],
  ] as Array<[number, number, number[], number[]]>)(
    'projects as d3-geo does: %s, %s',
    (longitude, latitude, equalEarth, mercator) => {
      projections.equalEarth(longitude, latitude).forEach((value, i) => expect(value).toBeCloseTo(equalEarth[i]!, 9));
      projections.mercator(longitude, latitude).forEach((value, i) => expect(value).toBeCloseTo(mercator[i]!, 9));
    },
  );
  it('has the projection of Natural Earth, also as d3-geo does it', () => {
    const expected = [
      [1, 0.5, 0.8368468171386719, 0.505204669921875],
      [-2.5, -0.9, -1.889253755560894, -0.9055579860854176],
      [3.1, 1.3, 1.9449023345689898, 1.263631621627273],
    ] as const;
    for (const [longitude, latitude, x, y] of expected) {
      const result = projections.naturalEarth(longitude, latitude);
      expect(result[0]).toBeCloseTo(x, 9);
      expect(result[1]).toBeCloseTo(y, 9);
    }
  });
  it.each(['naturalEarth', 'equalEarth', 'mercator', 'miller', 'equirectangular'] as const)(
    'fits the area into the chart: %s',
    (name) => {
      for (const area of Object.values(areas)) {
        const place = createProject(name, area, box);
        const [west, south, east, north] = area;
        for (const position of [
          [west, south],
          [east, north],
          [west, north],
          [east, south],
          [(west + east) / 2, north],
        ] as const) {
          const [x, y] = place(position);
          expect(x).toBeGreaterThan(-0.01);
          expect(x).toBeLessThan(800.01);
          expect(y).toBeGreaterThan(-0.01);
          expect(y).toBeLessThan(400.01);
        }
      }
    },
  );
  it('knows every country by code and name', () => {
    expect(world.length).toBeGreaterThan(230);
    expect(new Set(world.map(({ id }) => id)).size).toBe(world.length);
    for (const name of ['VNM', 'vn', 'Vietnam', 'VIETNAM']) expect(find(name)?.id).toBe('VNM');
    for (const id of ['SGP', 'MLT', 'AUS', 'USA', 'RUS', 'FJI', 'XKX']) expect(find(id), id).toBeDefined();
    expect(find('Atlantis')).toBeUndefined();
    expect(find(null)).toBeUndefined();
  });
  it('never draws a border across the whole map', () => {
    for (const { id, polygons, point } of world) {
      expect(polygons.length > 0 || point, id).toBeTruthy();
      for (const ring of polygons.flat()) {
        ring.forEach(([x, y], i) => {
          const [nextX] = ring[(i + 1) % ring.length]!;
          expect(Math.abs(nextX - x), id).toBeLessThan(90);
          expect(Math.abs(x)).toBeLessThanOrEqual(180);
          expect(Math.abs(y)).toBeLessThanOrEqual(90);
        });
      }
    }
  });
  it('puts tooltips inside of the country, and dots where the land is', () => {
    const regions = projectRegions(world, project, box);
    const dots = placeDots(regions, box, 5, true);
    const all = [...dots.values()].flat();
    expect(new Set(all.map(String)).size).toBe(all.length);
    // 29% of the earth is land, more on a map without the Antarctic.
    expect(all.length / ((800 / 5) * (400 / 4.33))).toBeGreaterThan(0.2);
    const [x, y] = project([-135, 25]);
    expect(all.some(([a, b]) => Math.hypot(a - x, b - y) < 35)).toBe(false);
    const chile = regions.find(({ region }) => region.id === 'CHL')!;
    const xs = chile.polygons
      .flat(2)
      .map(([a]) => a)
      .sort((a, b) => a - b);
    expect(chile.center[0]).toBeGreaterThan(xs[0]!);
    expect(chile.center[0]).toBeLessThan(xs.at(-1)!);
  });
  it('draws Hoàng Sa and Trường Sa with Vietnam', () => {
    const place = createProject('mercator', areas.southeastAsia, box);
    const regions = projectRegions(world, place, box);
    const vietnam = regions.find(({ region }) => region.id === 'VNM')!;
    expect(vietnam.islands).toHaveLength(14);
    const dots = placeDots(regions, box, 5, true).get(vietnam)!;
    for (const position of [
      [111.6, 16.53],
      [114.28, 11.05],
      [111.9, 8.6],
    ] as const) {
      const [x, y] = place(position);
      expect(
        dots.some(([a, b]) => Math.hypot(a - x, b - y) < 8),
        String(position),
      ).toBe(true);
    }
    // The tooltip stays on the mainland.
    expect(vietnam.center[0]).toBeLessThan(place([110, 16])[0]);
    // They can be all that is seen of the country.
    const sea = projectRegions(world, createProject('mercator', [111, 7, 115, 17], box), box);
    expect(sea.map(({ region }) => region.id)).toContain('VNM');
    expect(toCirclePath([[10, 20]], 2)).toBe('M8,20a2,2 0 1,0 4,0a2,2 0 1,0 -4,0Z');
  });
  it('leaves out what is not on the map', () => {
    const europe = projectRegions(world, createProject('mercator', areas.europe, box), box);
    const ids = europe.map(({ region }) => region.id);
    expect(ids).toContain('DEU');
    expect(ids).not.toContain('AUS');
  });
  it('reads GeoJSON, and survives features without a shape', () => {
    const ring = [
      [0, 0],
      [10, 0],
      [10, 10],
      [0, 0],
    ];
    const geography = readGeoJson({
      type: 'FeatureCollection',
      features: [
        { properties: { name: 'Hà Nội', code: 'HN' }, geometry: { type: 'Polygon', coordinates: [ring] } },
        { id: 7, geometry: { type: 'MultiPolygon', coordinates: [[ring], [ring]] } },
        { properties: null, geometry: null },
      ],
    });
    expect(geography.map(({ id, polygons }) => [id, polygons.length])).toEqual([
      ['HN', 1],
      ['7', 2],
      ['2', 0],
    ]);
    expect(createRegionFinder(geography)('hà nội')?.id).toBe('HN');
  });
  it('writes short paths', () => {
    expect(
      toPath([
        [
          [
            [0, 0],
            [10, 0],
            [10.1, 0.1],
            [10, 10],
          ],
        ],
      ]),
    ).toBe('M0,0L10,0L10,10Z');
    expect(
      toPath([
        [
          [
            [0, 0],
            [0.1, 0],
            [0, 0.1],
          ],
        ],
      ]),
    ).toBe('');
    // Both directions bend upwards.
    expect(getArc([0, 0], [100, 0], 0.2).middle[1]).toBeLessThan(0);
    expect(getArc([100, 0], [0, 0], 0.2).middle[1]).toBeLessThan(0);
  });
});

describe('too much data', () => {
  const area = { x: 0, y: 0, width: 400, height: 200 };
  const measure = () => ({ width: 10, height: 10 });
  it('a wrong date does not make a calendar endless', () => {
    const { cells } = layoutCalendar({
      entries: ['0001-01-01', '2026-01-01'].map((date) => ({ date, value: 1, payload: undefined })),
      from: undefined,
      to: undefined,
      weekStart: 1,
      area,
      gap: 0,
      measure,
      hasMonths: true,
      hasWeekdays: true,
      locale: 'en',
    });
    expect(cells.length).toBeLessThan(40_000);
    expect(cells.at(-1)!.value).toBe(1);
  });
  it('a heatmap leaves out empty fields when there are too many', () => {
    const entries = Array.from({ length: 2000 }, (_, i) => ({ x: `x${i}`, y: `y${i}`, value: i, payload: i }));
    const { cells } = layoutGrid({
      entries,
      area,
      gap: 0,
      measure,
      formatX: undefined,
      formatY: undefined,
      nameOf: (x, y) => `${x as string}, ${y as string}`,
    });
    expect(cells).toHaveLength(2000);
    expect(cells[1999]).toMatchObject({ value: 1999, name: 'x1999, y1999' });
  });
});
