import type { Component } from 'svelte';
import { readEntryFill } from '../core/fill/fillDefinitions.js';
import type { RechartsFill } from '../core/fill/RechartsFill.js';
import type { FillDefinitionProps } from './fills.js';

export const toFillColor = (fill: unknown): string | undefined => {
  if (typeof fill === 'object') return (fill as RechartsFill | null)?.color;
  return fill as string | undefined;
};
export const toFillObject = (fill: unknown): RechartsFill | undefined =>
  typeof fill === 'object' && fill ? (fill as RechartsFill) : undefined;

/** An entry has a gradient or pattern of its own, or that of its series unless it has a colour. */
export function getEntryFill(entry: unknown, ofSeries: RechartsFill | undefined): RechartsFill | undefined {
  const { color, fillObject } = readEntryFill(entry);
  return fillObject ?? (color === undefined ? ofSeries : undefined);
}

interface Paint {
  id: string;
  definition: Component<FillDefinitionProps>;
  color: string | undefined;
}
/** The gradients and patterns of a series. */
export interface Paints {
  list: readonly Paint[];
  /** The attribute for one shape, or `undefined` for one with a plain colour. */
  of: (entry: unknown, index: number) => { fill: string } | undefined;
}

/** Shapes with the same definition and colour share it. Without any, the result is `undefined`. */
export function getPaints(
  id: string,
  entries: readonly unknown[],
  fillOf: (entry: unknown, index: number) => RechartsFill | undefined,
  colorOf: (entry: unknown, index: number) => string | undefined,
): Paints | undefined {
  const list: Paint[] = [];
  const find = ({ definition }: RechartsFill, color: string | undefined) =>
    list.find((paint) => paint.definition === definition && paint.color === color);
  entries.forEach((entry, i) => {
    const fill = fillOf(entry, i);
    if (!fill) return;
    const color = colorOf(entry, i);
    if (!find(fill, color)) list.push({ id: `${id}-fill-${list.length}`, definition: fill.definition as never, color });
  });
  if (list.length === 0) return undefined;
  return {
    list,
    of(entry, index) {
      const fill = fillOf(entry, index);
      const paint = fill && find(fill, colorOf(entry, index));
      return paint && { fill: `url(#${paint.id})` };
    },
  };
}
