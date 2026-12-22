import { scaleBand, scaleLinear, scaleLog, scalePoint } from 'd3-scale';
import { describe, expect, it } from 'vitest';
import { createRandom, type Random } from '../../src/random.js';
import { ours, theirs, type Library } from './libraries.js';

/**
 * Recharts has no unit tests for the functions that turn data into shapes. So both implementations get the same random
 * input, awkward values included, and have to return the same.
 */
const cases = 400;

const awkward = [0, -0, null, undefined, '7', 'text', '', NaN, [3, 9], [9, -3], Infinity, 1e-9];
const value = (random: Random) => (random.chance(0.2) ? random.pick(awkward) : random.integer(-500, 1000) / 10);
const makeData = (random: Random, length = random.integer(0, 9)) =>
  Array.from({ length }, (_, i) => ({
    name: random.chance(0.1) ? 'same' : `n${i}`,
    a: value(random),
    b: value(random),
    c: value(random),
    size: value(random),
    fill: random.chance(0.2) ? 'red' : undefined,
  }));
type Data = ReturnType<typeof makeData>;

/** Describes an axis, so that each library can build it with its own scale wrapper. */
function makeAxis(random: Random, data: Data, category: boolean, range: [number, number], dataKey?: string) {
  if (random.chance(0.3)) range = [range[1], range[0]];
  const shared = { id: 0, dataKey, name: random.pick([undefined, 'Axis']), unit: 'px', allowDuplicatedCategory: true };
  if (category) {
    const domain = data.map((_, i) => i);
    const scale = random.chance(0.5)
      ? scaleBand<number>(domain, range)
      : scalePoint<number>(domain, range).padding(random.pick([0, 0.5]));
    const band = scale.bandwidth();
    const ticks = data.map((entry, index) => ({
      value: entry.name,
      index,
      coordinate: scale(index)! + band / 2,
      offset: band / 2,
    }));
    return { band: band || 10, ticks, build: (lib: Library) => wrap(lib, scale, { ...shared, type: 'category' }) };
  }
  const domain = random.pick([
    [0, 100],
    [-50, 100],
    [-80, -10],
    [100, 0],
    [0, 0],
  ]);
  const scale = random.chance(0.15) ? scaleLog([1, 100], range) : scaleLinear(domain, range);
  const ticks = scale.ticks(5).map((tick, index) => ({ value: tick, index, coordinate: scale(tick), offset: 0 }));
  return { band: 0, ticks, build: (lib: Library) => wrap(lib, scale, { ...shared, type: 'number' }) };
}
const wrap = (lib: Library, scale: unknown, axis: object) => ({ ...axis, scale: lib.rechartsScaleFactory(scale) });

const outcome = (run: () => unknown) => {
  try {
    return { result: run() };
  } catch (error) {
    return { threw: (error as Error).constructor.name };
  }
};

/** Runs both on many inputs. `usable` counts the ones that produced something, to notice a test that tests nothing. */
function compare(name: string, makeCall: (random: Random) => (lib: Library) => unknown) {
  it(name, () => {
    let usable = 0;
    for (let seed = 1; seed <= cases; seed++) {
      const call = makeCall(createRandom(seed));
      const expected = outcome(() => call(theirs));
      expect(
        outcome(() => call(ours)),
        `seed ${seed}`,
      ).toEqual(expected);
      const result = expected.result as { length?: number } | undefined;
      if (result != null && result.length !== 0) usable++;
    }
    expect(usable).toBeGreaterThan(cases / 2);
  });
}

const offset = { left: 40, top: 10, width: 400, height: 200, right: 5, bottom: 5, brushBottom: 5 };
const viewBox = { x: 40, y: 10, width: 400, height: 200 };

function makeChart(random: Random) {
  const data = makeData(random);
  const layout = random.pick(['horizontal', 'vertical']);
  const x = makeAxis(random, data, layout === 'horizontal', [40, 440], layout === 'horizontal' ? 'name' : undefined);
  const y = makeAxis(random, data, layout === 'vertical', [210, 10], layout === 'vertical' ? 'name' : undefined);
  const common = { layout, xAxisTicks: x.ticks, yAxisTicks: y.ticks, bandSize: x.band || y.band, displayedData: data };
  return { data, layout, axes: (lib: Library) => ({ xAxis: x.build(lib), yAxis: y.build(lib) }), common };
}
const makeStack = (random: Random, data: Data) => {
  const offsetType = random.pick(['none', 'sign', 'expand', 'positive', 'silhouette', 'wiggle']);
  return (lib: Library) => lib.getStackedData(data, ['a', 'b', 'c'], offsetType);
};

describe('the same shapes as Recharts for random data', () => {
  compare('Line', (random) => {
    const { axes, common } = makeChart(random);
    return (lib) => lib.computeLinePoints({ ...common, ...axes(lib), dataKey: 'a' });
  });

  compare('Area', (random) => {
    const { data, axes, common } = makeChart(random);
    const stack = random.chance(0.4) ? makeStack(random, data) : undefined;
    const areaSettings = {
      dataKey: 'b',
      connectNulls: random.chance(0.5),
      baseValue: random.pick([undefined, 5, 'dataMin', 'dataMax']),
    };
    const chartBaseValue = random.pick([undefined, 'dataMin', 20]);
    return (lib) =>
      lib.computeArea({
        ...common,
        ...axes(lib),
        areaSettings,
        chartBaseValue,
        stackedData: stack?.(lib)[1],
        stackDataKeys: stack && ['a', 'b', 'c'],
        dataStartIndex: 0,
      });
  });

  compare('Bar', (random) => {
    const { data, axes, common } = makeChart(random);
    const stack = random.chance(0.4) ? makeStack(random, data) : undefined;
    const barSettings = {
      dataKey: 'b',
      minPointSize: random.pick([0, 0, 5, (v: unknown, i: number) => i]),
      hasCustomShape: random.chance(0.3),
    };
    const pos = { offset: random.integer(0, 10), size: random.integer(0, 30) };
    const shift = random.chance(0.2) ? data.map(() => random.integer(-5, 5)) : undefined;
    const cells = random.chance(0.2) ? data.map((_, i) => ({ props: { fill: `c${i}` } })) : undefined;
    return (lib) =>
      lib.computeBarRectangles({
        ...common,
        ...axes(lib),
        barSettings,
        pos,
        stackedData: stack?.(lib)[1],
        stackedMinPointSizeShift: shift,
        offset,
        cells,
        parentViewBox: viewBox,
        dataStartIndex: 0,
      });
  });

  compare('Scatter', (random) => {
    const data = makeData(random, random.integer(1, 9));
    const x = makeAxis(random, data, random.chance(0.3), [40, 440], 'a');
    const y = makeAxis(random, data, false, [210, 10], 'b');
    const z = random.chance(0.6) ? makeAxis(random, data, false, [20, 200], 'size') : undefined;
    const scatterSettings = { id: 's', name: 'S', dataKey: random.pick([undefined, 'c']), tooltipType: undefined };
    return (lib) =>
      lib.computeScatterPoints({
        displayedData: data,
        xAxis: x.build(lib),
        yAxis: y.build(lib),
        zAxis: z && { ...z.build(lib), range: [20, 200] },
        scatterSettings,
        xAxisTicks: x.ticks,
        yAxisTicks: y.ticks,
        cells: undefined,
        layout: 'horizontal',
        seriesFill: 'blue',
        seriesStroke: undefined,
        unthemedColors: undefined,
      });
  });

  compare('Funnel', (random) => {
    const data = makeData(random, random.integer(1, 7));
    const input = {
      dataKey: 'a',
      nameKey: 'name',
      displayedData: data,
      tooltipType: undefined,
      lastShapeType: random.pick(['triangle', 'rectangle']),
      reversed: random.chance(0.5),
      offset,
      customWidth: random.pick([undefined, 200, '50%', 'nonsense']),
      graphicalItemId: 'f',
    };
    return (lib) => lib.computeFunnelTrapezoids(input);
  });

  compare('Pie', (random) => {
    const start = random.pick([0, 90, 180, -45]);
    const pieSettings = {
      type: 'pie',
      id: 'p',
      name: 'P',
      dataKey: 'a',
      nameKey: 'name',
      fill: '#808080',
      legendType: 'rect',
      tooltipType: undefined,
      cx: random.pick(['50%', 100]),
      cy: '50%',
      startAngle: start,
      endAngle: start + random.pick([360, -360, 180, 0, 90]),
      paddingAngle: random.pick([0, 0, 5, 40]),
      minAngle: random.pick([0, 0, 15, 100]),
      innerRadius: random.pick([0, 20, '40%']),
      outerRadius: random.pick(['80%', 70, (entry: { a: unknown }) => 50 + Number(entry.a) / 10]),
      maxRadius: undefined,
      cornerRadius: random.pick([undefined, 4, '10%']),
      presentationProps: random.pick([null, { stroke: '#fff' }]),
    };
    const displayedData = makeData(random, random.integer(1, 8));
    return (lib) => lib.computePieSectors({ pieSettings, displayedData, cells: undefined, offset });
  });

  compare('Radar', (random) => {
    const data = makeData(random, random.integer(1, 8));
    const angle = makeAxis(random, data, true, [90, -270]);
    const range = random.pick([
      [90, -270],
      [0, 360],
    ]);
    const radius = makeAxis(random, data, false, [0, 80]);
    return (lib) =>
      lib.computeRadarPoints({
        angleAxis: { ...angle.build(lib), cx: 100, cy: 90, range },
        radiusAxis: { ...radius.build(lib), cx: 100, cy: 90 },
        displayedData: data,
        dataKey: 'a',
        bandSize: angle.band,
      })['points'];
  });

  compare('RadialBar', (random) => {
    const data = makeData(random, random.integer(1, 8));
    const layout = random.pick(['radial', 'centric']);
    const angle = makeAxis(random, data, layout === 'centric', [0, 360], layout === 'centric' ? 'name' : undefined);
    const radius = makeAxis(random, data, layout === 'radial', [10, 90], layout === 'radial' ? 'name' : undefined);
    const stack = random.chance(0.4) ? makeStack(random, data) : undefined;
    const input = {
      displayedData: data,
      dataStartIndex: 0,
      stackedDomain: stack ? [0, 100] : null,
      dataKey: 'a',
      baseValue: 0,
      layout,
      radiusAxisTicks: radius.ticks,
      angleAxisTicks: angle.ticks,
      bandSize: radius.band || angle.band,
      pos: { offset: random.integer(0, 4), size: random.integer(1, 12) },
      minAngle: random.pick([0, 0, 10, -10]),
      minPointSize: random.pick([0, 0, 5]),
      cx: 100,
      cy: 90,
      cells: undefined,
      startAngle: 0,
      endAngle: 360,
    };
    return (lib) =>
      lib.computeRadialBarDataItems({
        ...input,
        stackedData: stack?.(lib)[0],
        radiusAxis: radius.build(lib),
        angleAxis: angle.build(lib),
      });
  });

  compare('Sankey', (random) => {
    const count = random.integer(2, 8);
    const nodes = Array.from({ length: count }, (_, i) => ({ name: `n${i}` }));
    const links = Array.from({ length: random.integer(1, 12) }, () => {
      const source = random.integer(0, count - 2);
      return { source, target: random.integer(source + 1, count - 1), value: random.integer(0, 50) };
    });
    const input = {
      data: { nodes, links },
      width: 400,
      height: 200,
      iterations: random.pick([0, 1, 32]),
      nodeWidth: 10,
      nodePadding: random.pick([0, 10, 60]),
      sort: random.chance(0.5),
      verticalAlign: random.pick(['justify', 'top']),
      align: random.pick(['left', 'justify']),
    };
    return (lib) => lib.computeData(input);
  });
});

describe('the same numbers as Recharts for random input', () => {
  const bound = (random: Random) =>
    random.pick([0, 1, -1, 1e-7, 0.3, 12, 99.9, -250, 1e6, 123456789, 1e15, NaN, Infinity, random.next() * 1000]);

  compare('nice ticks', (random) => {
    const domain = [bound(random), bound(random)];
    const [count, decimals] = [random.integer(1, 12), random.chance(0.7)];
    const mode = random.pick(['auto', 'adaptive', 'snap125', 'equidistant']);
    return (lib) => [
      lib.getNiceTickValues(domain, count, decimals, mode),
      lib.getTickValuesFixedDomain(domain, count, decimals, mode),
    ];
  });

  compare('stacks', (random) => makeStack(random, makeData(random)));

  compare('the point under the pointer', (random) => {
    const data = makeData(random, random.integer(1, 9));
    const { ticks } = makeAxis(random, data, true, [0, 360]);
    const coordinate = random.integer(-20, 380);
    const type = random.pick(['angleAxis', 'xAxis', 'yAxis']);
    const range = random.pick([undefined, [0, 360], [360, 0], [90, -270]]);
    return (lib) => [lib.calculateActiveTickIndex(coordinate, ticks, ticks, type, range)];
  });
});
