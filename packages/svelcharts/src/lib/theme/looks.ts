// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/theme/useBackwardsCompatibleTheme.ts, useGraphicalItemIdentity.ts and labelTheme.ts
import { isOutsidePosition } from '../core/cartesian/getCartesianPosition.js';
import { resolveLabelBackground, type LabelBackground } from '../core/component/textBackground.js';
import { getActiveStyleOverrides } from '../core/theme/activeStyles.js';
import {
  getEntryStyleOverrides,
  getOwnStyles,
  hasOwnColors,
  withoutColors,
  type UnthemedColors,
} from '../core/theme/dataEntryStyles.js';
import { graphicalItemIdentity } from '../core/theme/graphicalItemIdentity.js';
import { getEffectivePageBackground } from '../core/theme/pageBackground.js';
import type { RechartsFill } from '../core/fill/RechartsFill.js';
import type { GraphicalItemStyle, LabelTheme, RechartsTheme } from '../core/theme/RechartsTheme.js';
import { withFillColor, type ColorGraphicalItemStyle, type ColorStyles2D } from '../core/theme/themeFill.js';
import type { StyleObject } from '../core/util/style.js';
import type { DataKey } from '../core/util/types.js';
import { getEntryFill, toFillColor, toFillObject } from '../fill/paints.js';
import type { TextBackgroundProps } from '../component/Text.svelte';
import type { ChartState } from '../state/ChartState.svelte.js';
import type { ChartTheme } from './ChartTheme.js';

/** Colours and strokes of one part of a chart, after props, theme and defaults. */
export type Look = ColorStyles2D;
/** The same props as a component receives them. */
type Own = Record<string, unknown>;

const keys = ['fill', 'fillOpacity', 'stroke', 'strokeOpacity', 'strokeWidth', 'strokeDasharray'] as const;

function pick(own: Own, base: ColorStyles2D | undefined): Look {
  const look: Record<string, unknown> = {};
  for (const key of keys) {
    const value = own[key] ?? base?.[key];
    if (value !== undefined) look[key] = Array.isArray(value) ? value.join() : value;
  }
  return look;
}

type Part = 'axis' | 'grid' | 'reference' | 'errorBar' | 'brush' | 'cursor' | 'barBackground';

/** The look of a part that a theme names. Without a theme `legacy`, the default look of Recharts, fills the gaps. */
export function getLook(theme: ChartTheme | undefined, part: Part, own: Own, legacy: Look): Look {
  const slice = withFillColor(theme?.[part]);
  return pick({ ...own, fill: toFillColor(own.fill) }, theme?.graphicalItems ? slice : { ...legacy, ...slice });
}

/**
 * The texts of a theme, without what a text says about itself. A theme is written as CSS, which would win over the
 * attributes of the text.
 */
export function getTypography(theme: ChartTheme | undefined, own: Own): StyleObject | undefined {
  const typography = theme?.typography as Own | undefined;
  if (!typography) return undefined;
  const result = { ...typography };
  for (const key of Object.keys(typography)) {
    const value = own[key];
    // `fontSize="28"` is fine as an attribute, but not as CSS.
    if (value !== undefined) result[key] = typeof value === 'string' && value !== '' && !isNaN(+value) ? +value : value;
  }
  return result as StyleObject;
}

/** Names at an axis have its colour, as in Recharts. A theme without lines at the axes still has names there. */
export const getAxisTextFill = (theme: ChartTheme | undefined, stroke: string | undefined) =>
  stroke === 'none' ? ((theme?.typography?.color as string | undefined) ?? stroke) : stroke;

export interface SeriesLook {
  look: Look;
  /** Changes for the active shape. `option` is the prop that describes it, `entry` the data. */
  active: (option: unknown, entry: unknown) => Look | undefined;
  /** An entry with a colour of its own takes none from the theme. */
  forEntry: (entry: unknown) => UnthemedColors | undefined;
  label: ColorGraphicalItemStyle['label'];
  /** The gradient or pattern of a shape. */
  paint: (entry?: unknown) => RechartsFill | undefined;
}
const nothing = () => undefined;

const paintWith = (fill: RechartsFill | undefined) => (entry?: unknown) => getEntryFill(entry, fill);

const seriesLook = (props: Own, style: GraphicalItemStyle | undefined): SeriesLook => {
  const own: Own = { ...props, fill: toFillColor(props.fill) };
  const entry = withFillColor(style);
  const isColored = hasOwnColors(own);
  const activeStyle = isColored ? withoutColors(entry?.active) : entry?.active;
  const unthemed = { fill: own.fill, stroke: own.stroke } as UnthemedColors;
  return {
    look: pick(own, isColored ? withoutColors(entry) : entry),
    active: (option, data) => getActiveStyleOverrides(option, activeStyle, data),
    forEntry: (data) => getEntryStyleOverrides(data, unthemed),
    label: entry?.label,
    paint: paintWith(toFillObject(props.fill) ?? (isColored ? undefined : toFillObject(style?.fill))),
  };
};

/** The look of a series: every `dataKey` of the chart gets its own entry of the theme. */
export function getSeriesLook(
  chart: ChartState,
  dataKey: DataKey<any> | undefined, // eslint-disable-line @typescript-eslint/no-explicit-any
  own: Own,
  legacy: Look,
): SeriesLook {
  const items = chart.theme?.graphicalItems;
  if (!items) {
    const look = pick({ ...own, fill: toFillColor(own.fill) }, legacy);
    return { look, active: nothing, forEntry: nothing, label: undefined, paint: paintWith(toFillObject(own.fill)) };
  }
  const entry = dataKey == null ? undefined : items[graphicalItemIdentity({ dataKey }, chart.dataKeys, items.length)];
  return seriesLook(own, entry);
}

/** For series whose shapes take one entry of the theme each, in turn. `undefined` without a theme. */
export function getIndexedLooks(theme: ChartTheme | undefined, own: Own) {
  const items = theme?.graphicalItems;
  if (!items?.length) return undefined;
  const looks = items.map((item) => seriesLook(own, item));
  return (index: number, entry?: unknown) => {
    const { look, active, forEntry, label, paint } = looks[index % looks.length]!;
    return {
      look: { ...look, ...forEntry(entry), ...getOwnStyles(entry as Look) },
      active,
      label,
      paint: paint(entry),
    };
  };
}

export const getPageBackground = (theme: ChartTheme | undefined) =>
  getEffectivePageBackground(theme as RechartsTheme | undefined);

const isPainted = (color: string | undefined) => color != null && color !== 'none' && color !== 'transparent';
const outsidePolarPositions: readonly unknown[] = ['outside', 'end', 'center', 'centerTop', 'centerBottom'];

/** The colour of a label that says nothing about it: like the background on a filled shape, like the shape next to it. */
export function getLabelFill(
  theme: ChartTheme,
  position: unknown,
  isPolar: boolean,
  isFilled: boolean,
  shape: { fill?: string; stroke?: string } | undefined,
  hasHalo: boolean,
): string | undefined {
  if (typeof position === 'object' && position !== null) return undefined;
  const isOutside = isPolar ? outsidePolarPositions.includes(position) : isOutsidePosition(position as never);
  if (isFilled && isPainted(shape?.fill) && !isOutside && !hasHalo) return getPageBackground(theme);
  if (isPainted(shape?.fill)) return shape?.fill;
  return isPainted(shape?.stroke) ? shape?.stroke : undefined;
}

/** Colour and style that a theme gives a label. What the label says itself wins. */
export function getLabelLook(
  theme: LabelTheme | undefined,
  own: { fill?: unknown; style?: unknown; background?: unknown },
) {
  if (!theme) return undefined;
  const background = resolveLabelBackground(own.background as LabelBackground, theme.background) as
    boolean | TextBackgroundProps | undefined;
  if (!theme.style || typeof own.style === 'string') return { background };
  const { fill, color, ...style } = theme.style;
  return {
    background,
    fill: (own.fill ?? fill ?? color) as string | undefined,
    style: { ...style, ...(own.style as StyleObject | undefined) } as StyleObject,
  };
}
