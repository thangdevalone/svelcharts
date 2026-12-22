import { getAllContexts, type Snippet } from 'svelte';
import { render } from 'svelte/server';
import Probe from './Probe.svelte';
import type { Registry } from './Registry.svelte.js';

/**
 * Runs the children once, painting nothing, to learn what the chart contains. The grid is painted before the axes are
 * declared, so without this pass the server could not draw it.
 *
 * It needs a registry of its own: on the server a derived is computed once and never again, so one that is read during
 * this pass would stay incomplete.
 */
export function collect(registry: Registry, children: Snippet | undefined): void {
  const probe = registry.fork();
  try {
    // Reading `body` is what makes Svelte render synchronously.
    void render(Probe, {
      props: { registry: probe, children },
      context: new Map(getAllContexts()),
      idPrefix: `${registry.uid}-collect`,
    }).body;
  } catch {
    // Children that await cannot be rendered synchronously. The real pass reports any genuine error again.
    registry.degraded = true;
    return;
  }
  registry.seed(probe);
}
