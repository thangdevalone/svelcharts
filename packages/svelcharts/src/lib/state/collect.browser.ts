import type { Snippet } from 'svelte';
import type { Registry } from './Registry.svelte.js';

/** Nothing to do: in the browser the layers update by themselves once the children have registered. */
export function collect(_registry: Registry, _children: Snippet | undefined): void {}
