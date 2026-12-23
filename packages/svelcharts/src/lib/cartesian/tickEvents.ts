/** Handlers on an axis or legend receive the tick or entry, its index and the event, in the order that Recharts uses. */
export function bindTickEvents(props: object, entry: unknown, index: number): Record<string, (event: Event) => void> {
  const handlers: Record<string, (event: Event) => void> = {};
  for (const [name, handler] of Object.entries(props)) {
    if (name.startsWith('on') && typeof handler === 'function')
      handlers[name] = (event) => handler(entry, index, event);
  }
  return handlers;
}
