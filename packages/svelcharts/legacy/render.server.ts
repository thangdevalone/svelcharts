import { render } from 'svelte/server';
import type { Part } from './parts.svelte.js';
import Tree from './Tree.svelte';

/** The markup of a chart, for the server. */
export const renderPart = (part: Part): string => render(Tree, { props: { part } }).body;
