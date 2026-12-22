import { getContext, setContext } from 'svelte';
import type { ChartTheme } from './ChartTheme.js';

const THEME = Symbol('svelcharts.theme');
type ReadTheme = () => ChartTheme | null | undefined;

export const setTheme = (read: ReadTheme) => setContext(THEME, read);
/** The theme from the nearest ThemeProvider. Pass it on as a function, so that it stays up to date. */
export const findTheme = () => getContext<ReadTheme | undefined>(THEME);
