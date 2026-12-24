import { palettes } from './content.js';
import { tint } from './colors.js';
import type { ChartSpec, ChartType, Row } from './spec.js';
import { Constant, Func, part, toCode, type Design, type LegendEntry, type Part } from './tree.js';

/** A mistake in the request, told so that the model can correct it. */
export class SpecError extends Error {}

const isNumber = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value);
const DAY = /^\d{4}-\d{2}(-\d{2})?([T ].*)?$/;
const isDay = (value: unknown) => typeof value === 'string' && DAY.test(value) && !Number.isNaN(Date.parse(value));

export const themes = {
  light: { text: '#14161f', muted: '#71717a', line: '#e6e7eb', background: '#ffffff', quiet: '#b9bdc9' },
  dark: { text: '#f4f5f7', muted: '#a1a6b3', line: '#2b2f3a', background: '#14161f', quiet: '#4d5262' },
};

/** Width of a text at 12 pixels, roughly. */
const widthOf = (text: string) =>
  [...text].reduce((sum, letter) => sum + (/[A-Z0-9mwMW%]/.test(letter) ? 7.4 : 6.2), 0);

interface Series {
  key: string;
  name: string;
  color: string;
  as?: 'bar' | 'line';
}

export function design(spec: ChartSpec): Design {
  const notes: string[] = [];
  const theme = themes[spec.theme];
  let rows: Row[] = spec.data;
  const first = rows[0]!;
  const keys = [...new Set(rows.flatMap((row) => Object.keys(row)))];
  const hasNumbers = (key: string) =>
    rows.some((row) => isNumber(row[key])) && rows.every((row) => row[key] == null || isNumber(row[key]));

  for (const key of [spec.x, spec.y, spec.size, ...(spec.series ?? []).map(({ key }) => key)]) {
    if (key !== undefined && !keys.includes(key))
      throw new SpecError(`There is no field "${key}" in the data. Its fields are: ${keys.join(', ')}.`);
  }

  let type: Exclude<ChartType, 'auto'>;
  const x =
    spec.x ?? keys.find((key) => isDay(first[key])) ?? keys.find((key) => typeof first[key] === 'string') ?? keys[0]!;
  const wanted =
    spec.series ??
    keys
      .filter((key) => key !== x && key !== spec.y && key !== spec.size && hasNumbers(key))
      .slice(0, 5)
      .map((key) => ({ key }));
  const isTime = rows.every((row) => isDay(row[x]));
  const names = rows.map((row) => String(row[x] ?? ''));
  if (spec.type !== 'auto') type = spec.type;
  else if (['open', 'high', 'low', 'close'].every((key) => keys.includes(key))) type = 'candlestick';
  else if (Array.isArray(first[wanted[0]?.key ?? keys.find((key) => Array.isArray(first[key])) ?? ''])) type = 'box';
  else if (isTime || rows.length > 24) type = 'line';
  else if (wanted.length === 1 && (rows.length > 8 || names.some((name) => name.length > 12))) type = 'horizontal-bar';
  else type = 'bar';
  if (spec.type === 'auto') notes.push(`Chose the type "${type}".`);

  const base = spec.colors ?? palettes[spec.palette]!;
  // The dark colour of a palette cannot be seen on a dark page.
  const colours = spec.colors || spec.theme === 'light' ? base : [base[0]!, base[1]!, base[3]!, base[4]!];
  const colourAt = (i: number) => colours[i % colours.length]!;
  const accent = colourAt(0);

  const listKey = keys.find((key) => rows.some((row) => Array.isArray(row[key])));
  let series: Series[] = (wanted as NonNullable<ChartSpec['series']>).map(({ key, name, color, as }, i) => ({
    key,
    name: name ?? key,
    color: color ?? colourAt(i),
    as,
  }));
  if (type === 'box' && !spec.series && listKey) series = [{ key: listKey, name: listKey, color: accent }];
  const single = [
    'horizontal-bar',
    'pie',
    'donut',
    'treemap',
    'funnel',
    'heatmap',
    'calendar',
    'map',
    'scatter',
    'box',
  ];
  if (type !== 'candlestick') {
    if (series.length === 0)
      throw new SpecError(
        `No field with numbers was found. The fields are: ${keys.join(', ')}. Numbers have to be numbers, not text.`,
      );
    if (single.includes(type) && type !== 'horizontal-bar' && series.length > 1) {
      notes.push(`This type shows one series: "${series[0]!.name}".`);
      series = [series[0]!];
    }
    if (type !== 'box')
      for (const { key } of series)
        if (!hasNumbers(key)) throw new SpecError(`"${key}" has values that are no numbers.`);
  }
  const main = series[0] ?? { key: 'close', name: 'Close', color: accent };
  const valueOf = (row: Row, key = main.key) => (isNumber(row[key]) ? row[key] : 0);

  // How values are written.
  const { prefix = '', suffix = '', decimals, compact } = spec.format ?? {};
  const options = {
    ...(compact ? { notation: 'compact' as const } : {}),
    ...(decimals === undefined
      ? { maximumFractionDigits: 2 }
      : { minimumFractionDigits: decimals, maximumFractionDigits: decimals }),
  };
  const write = (value: unknown) =>
    (prefix && Number(value) < 0 ? '−' : '') +
    prefix +
    (prefix ? Math.abs(Number(value)) : Number(value)).toLocaleString(spec.language, options) +
    suffix;
  const number = prefix ? 'Math.abs(value)' : 'Number(value)';
  const join = (inner: string) =>
    [prefix && `(value < 0 ? '−' : '')`, prefix && toCode(prefix), inner, suffix && toCode(suffix)]
      .filter(Boolean)
      .join(' + ');
  const functions: Record<string, Func> = {};
  const use = (name: string, func: Func) => {
    functions[name] = func;
    return new Func(name, func.call);
  };
  const format = () =>
    use(
      'format',
      new Func(`(value) => ${join(`${number}.toLocaleString(${toCode(spec.language)}, ${toCode(options)})`)}`, write),
    );

  const constants: Constant[] = [];
  const data = (value: unknown, name = 'data') => {
    const constant = new Constant(name, value);
    constants.push(constant);
    return constant;
  };

  const tick = { fill: theme.muted };
  const quietAxis = { tickLine: false, axisLine: false, tick };
  const grid = (isVertical = false) =>
    part('CartesianGrid', { [isVertical ? 'horizontal' : 'vertical']: false, stroke: theme.line });
  const tooltip = (props = {}) => part('Tooltip', { variant: 'card', formatter: format(), ...props });
  const root = { title: spec.title };
  const legendOf = (list: Series[], lines = false): LegendEntry[] =>
    list.length > 1 ? list.map(({ name, color, as }) => ({ name, color, isLine: lines || as === 'line' })) : [];

  const shortNames = (limit: number) =>
    names.some((name) => name.length > limit)
      ? use(
          'shorten',
          new Func(`(name) => (name.length > ${limit} ? name.slice(0, ${limit - 1}) + '…' : name)`, (name: string) =>
            name.length > limit ? `${name.slice(0, limit - 1)}…` : name,
          ),
        )
      : undefined;
  /** Dates are short on the axis, and in the language of the reader. */
  const dates = () => {
    const isMonthly = rows.every((row) => /^\d{4}-\d{2}(-01)?$/.test(String(row[x])));
    const style = isMonthly ? { month: 'short', year: '2-digit' } : { day: 'numeric', month: 'short' };
    const formatter = new Intl.DateTimeFormat(spec.language, {
      ...style,
      timeZone: 'UTC',
    } as Intl.DateTimeFormatOptions);
    return use(
      'formatDate',
      new Func(
        `(date) => new Date(date).toLocaleDateString(${toCode(spec.language)}, ${toCode({ ...style, timeZone: 'UTC' })})`,
        (date: string) => formatter.format(new Date(date)),
      ),
    );
  };
  const xAxis = () =>
    part('XAxis', {
      dataKey: x,
      ...quietAxis,
      tickMargin: 10,
      ...(isTime
        ? { tickFormatter: dates(), minTickGap: 32 }
        : { minTickGap: 12, tickFormatter: shortNames(rows.length > 6 ? 10 : 16) }),
    });
  const all = (list: Series[]) => rows.flatMap((row) => list.map(({ key }) => valueOf(row, key)));
  const highest = (values: number[]) => values.reduce((most, value) => Math.max(most, value), -Infinity);
  const lowest = (values: number[]) => values.reduce((least, value) => Math.min(least, value), Infinity);
  /** Round numbers that leave little space above the data. */
  const roundTicks = (values: number[], isFromZero: boolean) => {
    const low = isFromZero ? Math.min(lowest(values), 0) : lowest(values);
    const high = isFromZero ? Math.max(highest(values), 0) : highest(values);
    const span = high - low || Math.abs(high) || 1;
    const rough = span / 5;
    const power = 10 ** Math.floor(Math.log10(rough));
    const step = [1, 2, 2.5, 5, 10].map((factor) => factor * power).find((size) => size >= rough * 0.95)!;
    const ticks: number[] = [];
    const start = Math.floor(low / step + 1e-9);
    for (let i = start; i <= Math.ceil(high / step - 1e-9); i++) ticks.push(Number((i * step).toPrecision(12)));
    return { ticks, domain: [ticks[0], ticks.at(-1)] };
  };
  const yAxis = (values: number[], props = {}) => {
    const width = Math.max(widthOf(write(highest(values) * 1.2)), widthOf(write(lowest(values)))) + 12;
    const axis = part('YAxis', {
      ...quietAxis,
      width: Math.round(Math.min(width, 90)),
      tickFormatter: format(),
      ...props,
    });
    return { ...axis, picture: roundTicks(values, !('domain' in props)) };
  };
  const sums = (list: Series[]) =>
    rows.map((row) => list.reduce((sum, { key }) => sum + Math.max(valueOf(row, key), 0), 0));

  const sortRows = (isOn: boolean) => {
    if (isOn) rows = [...rows].sort((a, b) => valueOf(b) - valueOf(a));
  };
  /** Gives one bar the colour, and the others grey. */
  const emphasise = (list: Row[]): Row[] => {
    if (spec.highlight === undefined) return list;
    const most = highest(list.map((row) => valueOf(row)));
    const isIt = (row: Row) =>
      spec.highlight === 'max' ? valueOf(row) === most : String(row[x]) === String(spec.highlight);
    if (!list.some(isIt))
      throw new SpecError(`"${spec.highlight}" is none of the categories: ${names.slice(0, 20).join(', ')}.`);
    return list.map((row) => ({ ...row, fill: isIt(row) ? main.color : theme.quiet }));
  };
  const finish = (chart: Part, height: number, legend: LegendEntry[] = []): Design => ({
    chart,
    constants,
    functions,
    height: spec.height ?? height,
    legend,
    notes,
  });
  const valueLabel = (position: string) =>
    part('LabelList', {
      dataKey: main.key,
      position,
      formatter: format(),
      fill: theme.text,
      fontSize: 12,
      fontWeight: 600,
    });

  switch (type) {
    case 'bar': {
      const hasNegative = lowest(all(series)) < 0;
      const room = (spec.width - 40) / rows.length;
      const isLabelled =
        series.length === 1 && !hasNegative && rows.every((row) => widthOf(write(valueOf(row))) + 6 < room);
      if (rows.length > 40) notes.push('That are many bars. A line is easier to read.');
      if (spec.sort) sortRows(true);
      return finish(
        part(
          'BarChart',
          {
            ...root,
            data: data(series.length === 1 ? emphasise(rows) : rows),
            margin: { top: isLabelled ? 24 : 8, right: 4, bottom: 0, left: 4 },
          },
          !isLabelled && grid(),
          xAxis(),
          isLabelled ? part('YAxis', { hide: true }) : yAxis(all(series)),
          tooltip(),
          hasNegative && part('ReferenceLine', { y: 0, stroke: theme.muted }),
          series.map(({ key, name, color }) =>
            part(
              'Bar',
              { dataKey: key, name, fill: color, radius: rows.length > 24 ? 2 : 6, maxBarSize: 72 },
              isLabelled && valueLabel('top'),
            ),
          ),
        ),
        320,
        legendOf(series),
      );
    }
    case 'horizontal-bar': {
      sortRows(spec.sort ?? !isTime);
      const isLabelled = series.length === 1;
      const values = all(series);
      const labelWidth = isLabelled ? highest(values.map((value) => widthOf(write(value)))) + 14 : 8;
      const limit = 26;
      const nameWidth = Math.min(highest(names.map((name) => widthOf(name.slice(0, limit)))) + 14, spec.width * 0.4);
      const hasNegative = lowest(values) < 0;
      return finish(
        part(
          'BarChart',
          {
            ...root,
            layout: 'vertical',
            data: data(isLabelled ? emphasise(rows) : rows),
            margin: { top: 0, right: Math.round(labelWidth), bottom: 0, left: 0 },
          },
          part('XAxis', { type: 'number', hide: true, domain: hasNegative ? undefined : [0, 'dataMax'] }),
          part('YAxis', {
            type: 'category',
            dataKey: x,
            width: Math.round(nameWidth),
            interval: 0,
            ...quietAxis,
            tickFormatter: isTime ? dates() : shortNames(limit),
          }),
          tooltip(),
          series.map(({ key, name, color }) =>
            part('Bar', { dataKey: key, name, fill: color, radius: 6 }, isLabelled && valueLabel('right')),
          ),
        ),
        Math.max(rows.length * Math.max(42, series.length * 22), 120),
        legendOf(series),
      );
    }
    case 'stacked-bar': {
      const last = series.length - 1;
      return finish(
        part(
          'BarChart',
          { ...root, data: data(rows), margin: { top: 8, right: 4, bottom: 0, left: 4 } },
          grid(),
          xAxis(),
          yAxis(sums(series)),
          tooltip(),
          series.map(({ key, name, color }, i) =>
            part('Bar', {
              dataKey: key,
              name,
              stackId: 'all',
              fill: color,
              maxBarSize: 72,
              radius: i === last ? [6, 6, 0, 0] : undefined,
            }),
          ),
        ),
        320,
        legendOf(series),
      );
    }
    case 'line':
    case 'area':
    case 'stacked-area': {
      const isStacked = type === 'stacked-area';
      const values = isStacked ? sums(series) : all(series);
      const [low, high] = [lowest(values), highest(values)];
      // A line may start above zero when it would be flat otherwise. A filled shape may not.
      const isZoomed = type === 'line' && low > 0 && low > high * 0.6;
      if (isZoomed) notes.push('The value axis does not start at zero, so that the changes can be seen.');
      return finish(
        part(
          type === 'line' ? 'LineChart' : 'AreaChart',
          { ...root, data: data(rows), margin: { top: 8, right: 16, bottom: 0, left: 4 } },
          grid(),
          xAxis(),
          yAxis(values, isZoomed ? { domain: ['auto', 'auto'] } : {}),
          tooltip(),
          series.map(({ key, name, color }) =>
            type === 'line'
              ? part('Line', {
                  type: 'monotone',
                  dataKey: key,
                  name,
                  stroke: color,
                  strokeWidth: 2.5,
                  dot: rows.length <= 1,
                })
              : part('Area', {
                  type: 'monotone',
                  dataKey: key,
                  name,
                  stackId: isStacked ? 'all' : undefined,
                  stroke: color,
                  strokeWidth: 2,
                  fill: color,
                  fillOpacity: isStacked ? 0.45 : 0.18,
                }),
          ),
        ),
        320,
        legendOf(series, type === 'line'),
      );
    }
    case 'combo': {
      const typed = series.map((entry, i) => {
        const isLast = i === series.length - 1 && series.length > 1;
        const as = entry.as ?? (isLast ? ('line' as const) : ('bar' as const));
        // On top of bars, only a strong contrast can be followed.
        const hasOwn = spec.series?.[i]?.color !== undefined || spec.colors !== undefined;
        return { ...entry, as, color: as === 'line' && !hasOwn ? theme.text : entry.color };
      });
      return finish(
        part(
          'ComposedChart',
          { ...root, data: data(rows), margin: { top: 8, right: 8, bottom: 0, left: 4 } },
          grid(),
          xAxis(),
          yAxis(all(series)),
          tooltip(),
          typed.map(({ key, name, color, as }) =>
            as === 'bar'
              ? part('Bar', { dataKey: key, name, fill: color, radius: 6, maxBarSize: 72 })
              : part('Line', {
                  type: 'monotone',
                  dataKey: key,
                  name,
                  stroke: color,
                  strokeWidth: 2.5,
                  dot: { r: 3, fill: color },
                }),
          ),
        ),
        320,
        legendOf(typed),
      );
    }
    case 'pie':
    case 'donut':
    case 'funnel': {
      sortRows(spec.sort ?? true);
      if (rows.some((row) => valueOf(row) < 0)) throw new SpecError('Shares of a whole cannot be negative. Use bars.');
      let slices = rows.map((row) => ({ name: String(row[x]), value: valueOf(row) }));
      const total = slices.reduce((sum, { value }) => sum + value, 0);
      if (total === 0) throw new SpecError('All values are zero.');
      if (type !== 'funnel') {
        const kept = slices
          .filter(({ value }, i) => i < 6 && value / total >= 0.025)
          .slice(0, slices.length > 6 ? 5 : 6);
        const rest = slices.filter((slice) => !kept.includes(slice));
        if (rest.length > 1) {
          const other = spec.language.startsWith('vi') ? 'Khác' : 'Other';
          notes.push(
            `${rest.length} small parts are together as "${other}", because slivers and many colours are hard to read.`,
          );
          slices = [...kept, { name: other, value: rest.reduce((sum, { value }) => sum + value, 0) }];
        }
      }
      const spread = [...colours, theme.quiet, tint(accent, 0.5, theme.background)];
      // Steps of a process are one thing that gets less, and parts of a whole are different things.
      const steps = Math.max(slices.length - 1, 1);
      const filled = slices.map((slice, i) => ({
        ...slice,
        fill: type === 'funnel' ? tint(accent, 1 - (0.65 * i) / steps, theme.background) : spread[i % spread.length]!,
      }));
      const labels = { fill: theme.text, fontSize: 12 };
      if (type === 'funnel') {
        const left = highest(filled.map(({ value }) => widthOf(write(value)))) + 24;
        const right = highest(filled.map(({ name }) => widthOf(name))) + 24;
        return finish(
          part(
            'FunnelChart',
            { ...root, margin: { top: 0, right: Math.round(right), bottom: 0, left: Math.round(left) } },
            tooltip(),
            part(
              'Funnel',
              {
                data: data(filled),
                dataKey: 'value',
                nameKey: 'name',
                lastShapeType: 'rectangle',
                stroke: theme.background,
                strokeWidth: 3,
              },
              part('LabelList', { dataKey: 'name', position: 'right', offset: 12, ...labels, fill: theme.muted }),
              part('LabelList', {
                dataKey: 'value',
                position: 'left',
                offset: 12,
                formatter: format(),
                ...labels,
                fontWeight: 600,
              }),
            ),
          ),
          Math.max(filled.length * 56, 200),
        );
      }
      const percent = (value: number) => `${Math.round((value / total) * 100)}%`;
      return finish(
        part(
          'PieChart',
          root,
          tooltip(),
          part(
            'Pie',
            {
              data: data(filled),
              dataKey: 'value',
              nameKey: 'name',
              innerRadius: type === 'donut' ? '64%' : 0,
              outerRadius: '96%',
              startAngle: 90,
              endAngle: -270,
              stroke: theme.background,
              strokeWidth: 3,
            },
            type === 'donut' &&
              part('Label', {
                value: write(total),
                position: 'center',
                fontSize: 26,
                fontWeight: 650,
                fill: theme.text,
              }),
          ),
        ),
        280,
        filled.map(({ name, value, fill }) => ({ name: `${name} ${percent(value)}`, color: fill })),
      );
    }
    case 'radar':
      if (rows.length < 3) throw new SpecError('A radar needs at least 3 rows.');
      return finish(
        part(
          'RadarChart',
          { ...root, data: data(rows), outerRadius: '74%' },
          part('PolarGrid', { stroke: theme.line }),
          part('PolarAngleAxis', { dataKey: x, tick, tickLine: false, axisLine: false, tickFormatter: shortNames(16) }),
          tooltip(),
          series.map(({ key, name, color }) =>
            part('Radar', {
              dataKey: key,
              name,
              stroke: color,
              strokeWidth: 2,
              fill: color,
              fillOpacity: series.length > 1 ? 0.15 : 0.25,
            }),
          ),
        ),
        340,
        legendOf(series),
      );
    case 'scatter': {
      const across = spec.x ?? keys.filter(hasNumbers).find((key) => key !== main.key);
      if (!across || !hasNumbers(across))
        throw new SpecError('A scatter chart needs two fields with numbers. Set x and series.');
      const up = spec.series
        ? main
        : {
            ...main,
            key: keys.filter((key) => hasNumbers(key) && key !== across)[0]!,
            name: keys.filter((key) => hasNumbers(key) && key !== across)[0]!,
          };
      return finish(
        part(
          'ScatterChart',
          { ...root, margin: { top: 12, right: 20, bottom: 0, left: 4 } },
          part('CartesianGrid', { stroke: theme.line }),
          {
            ...part('XAxis', {
              type: 'number',
              dataKey: across,
              name: across,
              domain: ['auto', 'auto'],
              ...quietAxis,
              tickMargin: 10,
              height: 50,

              label: { value: across, position: 'insideBottom', offset: 4, fill: theme.text, fontWeight: 500 },
            }),
            picture: roundTicks(
              rows.map((row) => valueOf(row, across)),
              false,
            ),
          },
          yAxis(
            rows.map((row) => valueOf(row, up.key)),
            {
              type: 'number',
              dataKey: up.key,
              name: up.name,
              domain: ['auto', 'auto'],
              width: 72,
              label: {
                value: up.name,
                angle: -90,
                position: 'insideLeft',
                offset: 8,
                fill: theme.text,
                fontWeight: 500,
              },
            },
          ),
          spec.size !== undefined && part('ZAxis', { dataKey: spec.size, range: [40, 700] }),
          part('Tooltip', { variant: 'card', indicator: 'none', cursor: false }),
          part('Scatter', { data: data(rows), name: up.name, fill: main.color, fillOpacity: 0.55, stroke: main.color }),
        ),
        340,
      );
    }
    case 'heatmap': {
      const y = spec.y ?? keys.find((key) => key !== x && key !== main.key);
      if (!y) throw new SpecError('A heatmap needs x, y and a field with numbers.');
      rows = rows.filter((row) => row[x] != null && row[y] != null);
      if (rows.length === 0) throw new SpecError(`No row has both "${x}" and "${y}".`);
      const values = rows.map((row) => valueOf(row));
      const isDiverging = lowest(values) < 0 && highest(values) > 0;
      const reach = Math.max(Math.abs(lowest(values)), highest(values));
      const count = new Set(rows.map((row) => row[y])).size;
      const columns = new Set(rows.map((row) => row[x])).size;
      if (count * columns > 20_000)
        throw new SpecError(`A heatmap of ${columns} by ${count} fields is too fine to read. Group the data first.`);
      return finish(
        part(
          'Heatmap',
          {
            ...root,
            data: data(rows),
            xKey: x,
            yKey: y,
            dataKey: main.key,
            colors: isDiverging ? [colourAt(2), tint(theme.text, 0.06, theme.background), main.color] : main.color,
            domain: isDiverging ? [-reach, 0, reach] : undefined,
            radius: 5,
            label: (spec.width - 100) / columns > 44 && count * columns <= 150 && !isDiverging ? format() : undefined,
          },
          tooltip(),
        ),
        Math.min(Math.max(count * 38 + 24, 160), 700),
      );
    }
    case 'calendar': {
      if (!isTime) throw new SpecError(`"${x}" has to hold days such as "2026-03-01".`);
      const days = rows.map((row) => Date.parse(String(row[x])) / 86_400_000);
      if (highest(days) - lowest(days) > 3660)
        throw new SpecError('A calendar has room for 10 years at most. Is there a wrong date in the data?');
      const weeks = Math.ceil((highest(days) - lowest(days)) / 7) + 2;
      const field = Math.min((spec.width - 90) / weeks, 22);
      return finish(
        part(
          'CalendarHeatmap',
          { ...root, data: data(rows), dateKey: x, dataKey: main.key, colors: main.color, locale: spec.language },
          tooltip(),
        ),
        Math.round(field * 7 + 26),
      );
    }
    case 'candlestick': {
      for (const key of ['open', 'high', 'low', 'close'])
        if (!hasNumbers(key)) throw new SpecError('Candles need the fields open, high, low and close with numbers.');
      return finish(
        part(
          'ComposedChart',
          { ...root, data: data(rows), margin: { top: 8, right: 4, bottom: 0, left: 4 } },
          grid(),
          xAxis(),
          yAxis(
            rows.flatMap((row) => [valueOf(row, 'low'), valueOf(row, 'high')]),
            { domain: ['auto', 'auto'] },
          ),
          tooltip(),
          part('Candlestick', {
            maxBarSize: 16,
            ...(spec.colors ? { upColor: colourAt(0), downColor: colourAt(1) } : {}),
          }),
        ),
        340,
      );
    }
    case 'box':
      if (!rows.every((row) => typeof row[main.key] === 'object'))
        throw new SpecError(
          'Every row of a box plot needs a list of numbers, for example {"city":"Lyon","hours":[18,21,24]}.',
        );
      return finish(
        part(
          'BarChart',
          { ...root, data: data(rows), margin: { top: 8, right: 4, bottom: 0, left: 4 } },
          grid(),
          xAxis(),
          yAxis(
            rows.flatMap((row) =>
              Array.isArray(row[main.key])
                ? (row[main.key] as unknown[]).filter(isNumber)
                : Object.values(row[main.key] as object).filter(isNumber),
            ),
          ),
          tooltip(),
          part('BoxPlot', { dataKey: main.key, name: main.name, fill: main.color, maxBarSize: 44 }),
        ),
        320,
      );
    case 'treemap': {
      sortRows(spec.sort ?? true);
      const most = highest(rows.map((row) => valueOf(row)));
      const whole = rows.reduce((sum, row) => sum + valueOf(row), 0);
      const tiles = rows
        .filter((row) => valueOf(row) > 0)
        .map((row) => ({
          name: valueOf(row) / whole > 0.2 ? `${String(row[x])} · ${write(valueOf(row))}` : String(row[x]),
          value: valueOf(row),
          fill: tint(main.color, valueOf(row) === most ? 1 : 0.2 + (0.5 * valueOf(row)) / most, theme.background),
        }));
      return finish(
        part(
          'Treemap',
          {
            ...root,
            data: data(tiles),
            dataKey: 'value',
            stroke: theme.background,
            strokeWidth: 3,
            label: { position: 'insideTopLeft', offset: 12, fill: theme.text, fontSize: 13, fontWeight: 500 },
          },
          tooltip(),
        ),
        320,
      );
    }
    case 'map':
      return finish(
        part(
          'MapChart',
          { ...root, zoomable: true },
          part('MapDots', {
            data: data(rows.map((row) => ({ id: row[x], value: valueOf(row) }))),
            spacing: 6,
            colors: main.color,
            formatter: format(),
            locale: spec.language,
          }),
          part('Tooltip', { variant: 'card' }),
        ),
        Math.round((spec.width - 40) * 0.5),
      );
  }
}
