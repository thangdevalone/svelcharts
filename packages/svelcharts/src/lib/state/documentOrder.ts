import type { Registry } from './Registry.svelte.js';

/** Attribute on the empty `<g>` that every item leaves where it was declared. */
export const MARKER = 'data-rc';

/**
 * Keeps the registry in document order while children come, go and move. A MutationObserver is needed because a keyed
 * `{#each}` moves nodes without telling the components. It never fires on hover: nothing in `children` changes then.
 */
export function watchDocumentOrder(registry: Registry, children: Element): () => void {
  const observer = new MutationObserver(() => {
    const markers = children.querySelectorAll(`[${MARKER}]`);
    registry.setDocumentOrder(Array.from(markers, (marker) => marker.getAttribute(MARKER) ?? ''));
  });
  observer.observe(children, { childList: true, subtree: true });
  return () => observer.disconnect();
}
