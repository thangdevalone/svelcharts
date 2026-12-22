import { createContext, getAllContexts, getContext, setContext, type Snippet } from 'svelte';
import type { Entry, ItemEntry, ItemReader, Registry } from './Registry.svelte.js';

export const [getRegistry, setRegistry] = createContext<Registry>();

const PAINTING = Symbol('svelcharts.painting');

/** Called by Bridge: from here down, components initialise while the layers are being painted. */
export const markPainting = () => setContext(PAINTING, true);
/** Called by a chart: its own children register, even if it is drawn as a part of another chart. */
export const markCollecting = () => setContext(PAINTING, false);

// The hooks below run while a component initialises, which also happens on the server. Removal goes through $effect and
// not onDestroy, because onDestroy runs on the server too and would empty the registry before it is painted.

export function useAxis<S>(kind: string, read: () => S): Entry<S> {
  const registry = getRegistry();
  const axis = registry.addAxis(kind, read);
  $effect(() => () => registry.remove('axes', axis));
  return axis;
}

export function useExtra<S>(kind: string, read: () => S): Entry<S> {
  const registry = getRegistry();
  const extra = registry.addExtra(kind, read);
  $effect(() => () => registry.remove('extras', extra));
  return extra;
}

export function useItem<S>(kind: string, reader: ItemReader<S>): ItemEntry<S> {
  const registry = getRegistry();
  const item = registry.addItem(kind, reader);
  $effect(() => () => registry.remove('items', item));
  return item;
}

export function useView(owner: string, zIndex: () => number, snippet: Snippet, slot?: string): void {
  const registry = getRegistry();
  const contexts = getAllContexts();
  const add = () => registry.addView({ owner, zIndex, slot, snippet, contexts });
  if (getContext(PAINTING)) {
    // A layer that appears while layers are being painted would be lost without an error, so wait for the next flush.
    $effect(() => {
      const view = add();
      return () => registry.remove('views', view);
    });
  } else {
    const view = add();
    $effect(() => () => registry.remove('views', view));
  }
}
