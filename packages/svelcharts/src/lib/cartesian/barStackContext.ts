import { getContext, setContext } from 'svelte';

const KEY = Symbol('svelcharts.barStack');

export interface BarStackContext {
  readonly stackId: string;
  clipPath: (index: number) => string;
}

export const setBarStack = (context: BarStackContext) => setContext(KEY, context);
/** `undefined` outside of a BarStack. */
export const getBarStack = () => getContext<BarStackContext | undefined>(KEY);
