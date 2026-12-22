// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/component/DefaultTooltipContent.tsx (the parts that need no React)

import sortBy from 'es-toolkit/compat/sortBy';
import type * as React from '../platform.js';
import type { ReactNode, SVGProps } from '../platform.js';
import { isNumOrStr } from '../util/DataUtils.js';
import type { DataKey } from '../util/types.js';

export function defaultFormatter(value: ValueType | undefined): React.ReactNode {
  return Array.isArray(value) && isNumOrStr(value[0]) && isNumOrStr(value[1]) ? value.join(' ~ ') : value;
}

export type TooltipType = 'none';

/**
 * @public
 */
export type ValueType = number | string | ReadonlyArray<number | string>;

export type NameType = number | string;

export type Formatter<TValue extends ValueType = ValueType, TName extends NameType = NameType> = (
  value: TValue | undefined,
  name: TName | undefined,
  item: Payload<TValue, TName>,
  index: number,
  payload: ReadonlyArray<Payload<TValue, TName>>,
) => [React.ReactNode, TName] | React.ReactNode;

/**
 * @public
 */
export interface Payload<TValue extends ValueType = ValueType, TName extends NameType = NameType> extends Omit<
  SVGProps<SVGElement>,
  'name'
> {
  type?: TooltipType;
  color?: string;
  formatter?: Formatter<TValue, TName>;
  name?: TName;
  value?: TValue;
  unit?: ReactNode;
  fill?: string;
  dataKey?: DataKey<any>;
  nameKey?: DataKey<any>;
  payload?: any;
  chartType?: string;
  stroke?: string;
  strokeDasharray?: string | number;
  strokeWidth?: number | string;
  className?: string;
  hide?: boolean;
  /**
   * The id of the graphical item that the data point belongs to
   */
  graphicalItemId: string;
}

/**
 * @inline
 * @public
 */
export type TooltipItemSorter<TValue extends ValueType = ValueType, TName extends NameType = NameType> =
  'dataKey' | 'value' | 'name' | ((item: Payload<TValue, TName>) => number | string | undefined);

export function lodashLikeSortBy<T>(
  array: ReadonlyArray<T>,
  itemSorter: TooltipItemSorter | undefined,
): ReadonlyArray<T> {
  if (itemSorter == null) {
    return array;
  }
  // @ts-expect-error sortBy types somehow are returning a number type.
  return sortBy(array, itemSorter);
}
