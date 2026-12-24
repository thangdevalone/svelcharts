import type { CartesianViewBoxRequired } from '../core/util/types.js';

/** A field of a heatmap. */
export interface HeatmapCell extends CartesianViewBoxRequired {
  index: number;
  /** `undefined` where there is no data. */
  value: number | undefined;
  /** Heading of the tooltip. */
  name: string;
  /** The data entry. */
  payload: unknown;
}
export interface HeatmapTick {
  text: string;
  x: number;
  y: number;
  textAnchor: 'start' | 'middle' | 'end';
}
export interface HeatmapLayout {
  cells: HeatmapCell[];
  ticks: HeatmapTick[];
}

export type Measure = (text: string) => { width: number; height: number };

const TICK_SPACE = 8;
const MOST_FIELDS = 100_000;
const getWidest = (texts: readonly string[], measure: Measure) =>
  texts.reduce((widest, text) => Math.max(widest, measure(text).width), 0);

export interface GridOptions {
  entries: ReadonlyArray<{ x: unknown; y: unknown; value: number | undefined; payload: unknown }>;
  /** Columns and rows in their order. By default as they come in the data. */
  columns?: ReadonlyArray<unknown>;
  rows?: ReadonlyArray<unknown>;
  area: CartesianViewBoxRequired;
  gap: number;
  measure: Measure;
  formatX: ((value: unknown) => string) | undefined;
  formatY: ((value: unknown) => string) | undefined;
  nameOf: (x: unknown, y: unknown) => string;
}

/** Fields by two categories. */
export function layoutGrid(options: GridOptions): HeatmapLayout {
  const { entries, area, gap, measure, formatX, formatY, nameOf } = options;
  const columns = options.columns ?? [...new Set(entries.map(({ x }) => x))];
  const rows = options.rows ?? [...new Set(entries.map(({ y }) => y))];
  if (columns.length === 0 || rows.length === 0) return { cells: [], ticks: [] };

  const rowTexts = formatY ? rows.map(formatY) : [];
  const columnTexts = formatX ? columns.map(formatX) : [];
  const left = formatY ? getWidest(rowTexts, measure) + TICK_SPACE : 0;
  const lineHeight = measure('0').height;
  const bottom = formatX ? lineHeight + TICK_SPACE : 0;
  const stepX = (area.width - left + gap) / columns.length;
  const stepY = (area.height - bottom + gap) / rows.length;
  const width = Math.max(stepX - gap, 0);
  const height = Math.max(stepY - gap, 0);

  const columnOf = new Map(columns.map((x, i) => [x, i]));
  const rowOf = new Map(rows.map((y, i) => [y, i]));
  // An entry that comes twice counts once, and the last one wins.
  const known = new Map<number, (typeof entries)[number]>();
  for (const entry of entries) {
    const column = columnOf.get(entry.x);
    const row = rowOf.get(entry.y);
    if (column !== undefined && row !== undefined) known.set(row * columns.length + column, entry);
  }
  const createCell = (index: number): HeatmapCell => {
    const [row, column] = [Math.floor(index / columns.length), index % columns.length];
    const entry = known.get(index);
    return {
      index,
      x: area.x + left + column * stepX,
      y: area.y + row * stepY,
      width,
      height,
      value: entry?.value,
      name: nameOf(columns[column], rows[row]),
      payload: entry?.payload,
    };
  };
  const count = rows.length * columns.length;
  // Two thousand names on both sides are millions of fields. Then only those with data are drawn.
  const cells =
    count > MOST_FIELDS
      ? [...known.keys()].sort((a, b) => a - b).map(createCell)
      : Array.from({ length: count }, (_, index) => createCell(index));

  // As many names as have room, at the same distance from each other.
  const widest = getWidest(columnTexts, measure);
  const everyColumn = Math.max(1, Math.ceil((widest + TICK_SPACE / 2) / stepX));
  const everyRow = Math.max(1, Math.ceil(lineHeight / stepY));
  const ticks: HeatmapTick[] = [];
  rowTexts.forEach((text, row) => {
    if (row % everyRow === 0)
      ticks.push({ text, x: area.x + left - TICK_SPACE, y: area.y + row * stepY + height / 2, textAnchor: 'end' });
  });
  columnTexts.forEach((text, column) => {
    if (column % everyColumn === 0)
      ticks.push({
        text,
        x: area.x + left + column * stepX + width / 2,
        y: area.y + area.height - lineHeight / 2,
        textAnchor: 'middle',
      });
  });
  return { cells, ticks };
}

const DAY = 86_400_000;

/**
 * The day as a number that has no time zone. `'2026-03-01'` is that day everywhere, while a Date and a timestamp are the
 * day that they are where the code runs.
 */
export function toDay(value: unknown): number | undefined {
  if (typeof value === 'string') {
    const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
    if (match) return Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])) / DAY;
  }
  if (typeof value !== 'string' && typeof value !== 'number' && !(value instanceof Date)) return undefined;
  const date = new Date(value);
  const day = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / DAY;
  return Number.isNaN(day) ? undefined : day;
}
/** A hundred years of days. */
const LONGEST = 36_525;
const toDate = (day: number) => new Date(day * DAY);

export interface CalendarOptions {
  entries: ReadonlyArray<{ date: unknown; value: number | undefined; payload: unknown }>;
  from: unknown;
  to: unknown;
  /** 0 is Sunday, 1 is Monday. */
  weekStart: number;
  area: CartesianViewBoxRequired;
  gap: number;
  measure: Measure;
  hasMonths: boolean;
  hasWeekdays: boolean;
  locale: string;
}

/** Days in columns of a week. The fields are square and as large as possible. */
export function layoutCalendar(options: CalendarOptions): HeatmapLayout {
  const { entries, area, gap, measure, weekStart, hasMonths, hasWeekdays, locale } = options;
  const known = new Map<number, (typeof entries)[number]>();
  let first = Infinity;
  let last = -Infinity;
  for (const entry of entries) {
    const day = toDay(entry.date);
    if (day === undefined) continue;
    known.set(day, entry);
    if (day < first) first = day;
    if (day > last) last = day;
  }
  first = toDay(options.from) ?? first;
  last = toDay(options.to) ?? last;
  if (!Number.isFinite(first) || !Number.isFinite(last) || last < first) return { cells: [], ticks: [] };

  // One wrong date, such as the year 1, must not freeze the page.
  first = Math.max(first, last - LONGEST);

  // The first of January 1970 was a Thursday.
  const rowOf = (day: number) => (((day + 4 - weekStart) % 7) + 7) % 7;
  const origin = first - rowOf(first);
  const weeks = Math.floor((last - origin) / 7) + 1;

  const format = (style: Intl.DateTimeFormatOptions) => {
    const formatter = new Intl.DateTimeFormat(locale, { ...style, timeZone: 'UTC' });
    return (day: number) => formatter.format(toDate(day));
  };
  const weekday = format({ weekday: 'short' });
  const month = format({ month: 'short' });
  const full = format({ weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });

  const lineHeight = measure('0').height;
  const shownRows = hasWeekdays ? [0, 1, 2, 3, 4, 5, 6].filter((row) => (row + weekStart) % 2 === 1) : [];
  const left = hasWeekdays
    ? getWidest(
        shownRows.map((row) => weekday(origin + row)),
        measure,
      ) + TICK_SPACE
    : 0;
  const top = hasMonths ? lineHeight + TICK_SPACE / 2 : 0;
  const step = Math.max(Math.min((area.width - left + gap) / weeks, (area.height - top + gap) / 7), 0);
  const size = Math.max(step - gap, 0);
  const startX = area.x + left;
  const startY = area.y + top;

  const cells: HeatmapCell[] = [];
  const ticks: HeatmapTick[] = [];
  let lastTickEnd = -Infinity;
  for (let day = first; day <= last; day++) {
    const row = rowOf(day);
    const x = startX + Math.floor((day - origin) / 7) * step;
    const entry = known.get(day);
    cells.push({
      index: cells.length,
      x,
      y: startY + row * step,
      width: size,
      height: size,
      value: entry?.value,
      name: full(day),
      payload: entry?.payload,
    });
    // The name of a month is above the first week that starts in it.
    if (hasMonths && row === 0 && toDate(day).getUTCDate() <= 7) {
      const text = month(day);
      const { width } = measure(text);
      if (x >= lastTickEnd && x + width <= area.x + area.width) {
        ticks.push({ text, x, y: startY - TICK_SPACE / 2 - lineHeight / 2, textAnchor: 'start' });
        lastTickEnd = x + width + TICK_SPACE;
      }
    }
  }
  if (step >= lineHeight / 2)
    for (const row of shownRows)
      ticks.push({
        text: weekday(origin + row),
        x: startX - TICK_SPACE,
        y: startY + row * step + size / 2,
        textAnchor: 'end',
      });
  return { cells, ticks };
}
