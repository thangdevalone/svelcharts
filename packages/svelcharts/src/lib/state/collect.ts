import type { Snippet } from 'svelte';
import { collect as collectForThisSide } from '#collect';
import type { Registry } from './Registry.svelte.js';

/**
 * `#collect` is mapped in package.json, so that code for the server never reaches a browser bundle.
 *
 * Two workarounds for svelte-package, both covered by scripts/test-consumer.mjs: it replaces a mapped import by its
 * `default` path for every side, unless that is nested one level deeper, and it writes a broken path when a declaration
 * refers to one, hence the explicit type.
 */
export const collect: (registry: Registry, children: Snippet | undefined) => void = collectForThisSide;
