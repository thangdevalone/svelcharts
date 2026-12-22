import { getContext, setContext } from 'svelte';
import type { Size } from '../core/util/types.js';

const key = Symbol('svelcharts.container');
type ReadSize = () => Size | undefined;

export const setContainerSize = (size: ReadSize) => setContext(key, size);
/** Size of the ResponsiveContainer around this component, if there is one. */
export const findContainerSize = () => getContext<ReadSize | undefined>(key);
