/** A handler of a series: receives the data of the shape and its index before the DOM event. */
export type ItemEventHandler<Item, E extends Event = MouseEvent> = (item: Item, index: number, event: E) => void;

export interface ItemEventProps<Item> {
  onclick?: ItemEventHandler<Item>;
  ondblclick?: ItemEventHandler<Item>;
  oncontextmenu?: ItemEventHandler<Item>;
  onmousedown?: ItemEventHandler<Item>;
  onmouseup?: ItemEventHandler<Item>;
  onmousemove?: ItemEventHandler<Item>;
  onmouseenter?: ItemEventHandler<Item>;
  onmouseleave?: ItemEventHandler<Item>;
  onmouseover?: ItemEventHandler<Item>;
  onmouseout?: ItemEventHandler<Item>;
}

/** Tell which shape an element belongs to. Only set when single shapes have a tooltip. */
export const ITEM_INDEX = 'data-recharts-item-index';
export const ITEM_ID = 'data-recharts-item-id';

type Handlers = Record<string, (...args: never[]) => void>;

/** Tells the event handlers of a series from its attributes. */
export function splitEvents<P extends object>(props: P): { handlers: Handlers | undefined; attributes: P } {
  let handlers: Handlers | undefined;
  const attributes: Record<string, unknown> = {};
  for (const [name, value] of Object.entries(props)) {
    if (name.startsWith('on') && typeof value === 'function') (handlers ??= {})[name] = value;
    else attributes[name] = value;
  }
  return { handlers, attributes: attributes as P };
}

/** What a shape has to do besides calling the handlers of the user. */
export interface ItemTooltip {
  id: () => string;
  enter: (item: never, index: number) => void;
  leave: () => void;
  click: (item: never, index: number) => void;
}

/** The listeners of one shape. `undefined` when nothing listens, which spares thousands of listeners. */
export function bindItemEvents(
  handlers: Handlers | undefined,
  tooltip: ItemTooltip | undefined,
  item: unknown,
  index: number,
  /** What the tooltip calls this shape, when that is no number. */
  name: number | string = index,
): Record<string, unknown> | undefined {
  if (!handlers && !tooltip) return undefined;
  const bound: Record<string, (event: Event) => void> = {};
  for (const name in handlers) bound[name] = (event) => handlers[name]!(item as never, index as never, event as never);
  if (tooltip) {
    Object.assign(bound, { [ITEM_ID]: tooltip.id(), [ITEM_INDEX]: name });
    const { onmouseenter, onmouseleave, onclick } = bound;
    bound.onmouseenter = (event) => {
      tooltip.enter(item as never, index);
      onmouseenter?.(event);
    };
    bound.onmouseleave = (event) => {
      tooltip.leave();
      onmouseleave?.(event);
    };
    bound.onclick = (event) => {
      tooltip.click(item as never, index);
      onclick?.(event);
    };
  }
  return bound;
}
