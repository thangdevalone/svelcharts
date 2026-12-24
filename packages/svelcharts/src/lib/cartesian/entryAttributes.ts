import { readEntryFill } from '../core/fill/fillDefinitions.js';
import { getEntrySvgProps } from '../core/theme/dataEntryStyles.js';
import { toSafeEntry } from '../state/safeEntry.js';

// Fields of the data that are far more likely to be numbers of the user than attributes, or that place the shape.
const notAttributes = ['name', 'values', 'x', 'y', 'width', 'height', 'cx', 'cy', 'r', 'radius', 'd', 'points'];

/** Attributes in the data itself, such as `fill`. They override those of the series. */
export function getEntryAttributes(payload: unknown): Record<string, unknown> | undefined {
  const props = getEntrySvgProps(toSafeEntry(payload));
  for (const name of notAttributes) delete props[name];
  for (const _ in props) return props;
  return undefined;
}

const text = (source: unknown, name: string): string | undefined => {
  const value = (source as Record<string, unknown> | null | undefined)?.[name];
  return typeof value === 'string' ? value : undefined;
};

/** The colour that a shape ends up with, for its line in the tooltip. */
export function getEntryColor(entry: unknown, fill: string | undefined, stroke: string | undefined) {
  const style = (entry as { style?: unknown } | null | undefined)?.style;
  return (
    text(style, 'fill') ??
    readEntryFill(entry).color ??
    fill ??
    text(style, 'stroke') ??
    text(entry, 'stroke') ??
    stroke
  );
}
