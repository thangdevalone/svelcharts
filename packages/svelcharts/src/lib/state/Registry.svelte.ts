import { DEV } from 'esm-env';
import { untrack, type Snippet } from 'svelte';

export interface Registration {
  readonly id: string;
  readonly kind: string;
}

/** Settings that a child component announces to its chart. They are read lazily, so they always match the props. */
export class Entry<Settings = unknown> implements Registration {
  readonly id: string;
  readonly kind: string;
  #read: () => Settings;
  settings: Settings = $derived.by(() => this.#read());

  constructor(kind: string, id: string, read: () => Settings) {
    this.kind = kind;
    this.id = id;
    this.#read = read;
  }
}

/** What a series announces besides its settings. Kept apart, so that a new colour does not touch the geometry. */
export interface ItemReader<Settings> {
  settings: (id: string) => Settings;
  /** The shapes, where other parts of the chart need them too. */
  geometry?: (settings: Settings) => unknown;
  legend?: (id: string) => readonly unknown[];
  tooltip?: (id: string) => unknown;
}

export class ItemEntry<Settings = unknown> extends Entry<Settings> {
  #reader: ItemReader<Settings>;
  geometry: unknown = $derived.by(() => this.#reader.geometry?.(this.settings));
  legend: readonly unknown[] = $derived.by(() => this.#reader.legend?.(this.id) ?? []);
  tooltip: unknown = $derived.by(() => this.#reader.tooltip?.(this.id));

  constructor(kind: string, id: string, reader: ItemReader<Settings>) {
    super(kind, id, () => reader.settings(id));
    this.#reader = reader;
  }
}

/** Something to paint: a snippet, and the layer it belongs to. */
export interface View extends Registration {
  readonly owner: string;
  readonly zIndex: () => number;
  /** HTML views such as the tooltip sit next to the svg instead of in a layer. */
  readonly slot: string | undefined;
  /** Replaced by the real component's snippet once it claims a view that was seeded on the server. */
  snippet: Snippet;
  contexts: Map<unknown, unknown>;
}

export interface Layer {
  readonly zIndex: number;
  readonly views: readonly View[];
}

type ListName = 'axes' | 'items' | 'views' | 'extras';

/**
 * Everything the children of one chart have announced. Children never paint in place: they register here while they
 * initialise, and the chart paints their views layer by layer afterwards.
 */
export class Registry {
  readonly uid: string;

  axes = $state.raw<readonly Entry[]>([]);
  items = $state.raw<readonly ItemEntry[]>([]);
  /** Settings of the parts that a chart has one of: legend and tooltip. */
  extras = $state.raw<readonly Entry[]>([]);
  views = $state.raw<readonly View[]>([]);

  /**
   * The same lists without reactivity. Components leave in the teardown of an effect, and there Svelte shows state as it
   * was before the update. A series that has just taken the place of another one would be missing in it, and be lost.
   */
  #lists: Record<ListName, readonly Registration[]> = { axes: [], items: [], views: [], extras: [] };

  /** Set when the server could not collect registrations up front; layers below the children are then left out. */
  degraded = false;

  #documentOrder = $state.raw<ReadonlyMap<string, number> | null>(null);
  #counters = new Map<string, number>();
  /** Registrations in the order they were made. Only recorded by forks, so that a live chart retains nothing. */
  #log: Registration[] | null = null;
  #seed: readonly Registration[] = [];
  #cursor = 0;

  constructor(uid: string) {
    this.uid = uid;
  }

  layers: readonly Layer[] = $derived.by(() => {
    const byZIndex = new Map<number, View[]>();
    for (const view of this.#orderedViews) {
      if (view.slot !== undefined) continue;
      const zIndex = view.zIndex();
      const views = byZIndex.get(zIndex);
      if (views) views.push(view);
      else byZIndex.set(zIndex, [view]);
    }
    return [...byZIndex].sort(([a], [b]) => a - b).map(([zIndex, views]) => ({ zIndex, views }));
  });

  #orderedViews: readonly View[] = $derived.by(() => {
    const order = this.#documentOrder;
    return order ? sortByPosition(this.views, (view) => order.get(view.owner)) : this.views;
  });

  addAxis<S>(kind: string, read: () => S): Entry<S> {
    return this.#claim(kind, (id) => this.#push('axes', new Entry(kind, id, read)));
  }

  addItem<S>(kind: string, reader: ItemReader<S>): ItemEntry<S> {
    return this.#claim(kind, (id) => this.#push('items', new ItemEntry(kind, id, reader)));
  }

  addExtra<S>(kind: string, read: () => S): Entry<S> {
    return this.#claim(kind, (id) => this.#push('extras', new Entry(kind, id, read)));
  }

  addView(view: Omit<View, 'id' | 'kind'>): View {
    const claimed = this.#claim('view', (id) => this.#push('views', { kind: 'view', id, ...view }));
    claimed.snippet = view.snippet;
    claimed.contexts = view.contexts;
    return claimed;
  }

  remove(list: ListName, registration: Registration): void {
    untrack(() => {
      this.#write(
        list,
        this.#lists[list].filter((other) => other !== registration),
      );
    });
  }

  /** An empty registry with the same identity, used by the server to collect registrations before painting. */
  fork(): Registry {
    const probe = this.createEmpty();
    probe.#log = [];
    return probe;
  }

  /** Overridden by subclasses that need more than an id. */
  protected createEmpty(): Registry {
    return new Registry(this.uid);
  }

  /**
   * Starts from the registrations of an earlier pass over the same children. As the children initialise again, each one
   * receives the registration it made before instead of adding a second one.
   */
  seed(collected: Registry): void {
    this.#seed = collected.#log ?? [];
    this.#counters = new Map(collected.#counters); // ids created from here on must not repeat a seeded one
    for (const list of ['axes', 'items', 'views', 'extras'] as const) this.#write(list, collected.#lists[list]);
  }

  /**
   * Sorts items, extras and views by where their component sits in the document. Registration order alone is not enough: a series
   * that `{#if}` adds in the middle registers last, which would change stacking and paint order.
   */
  setDocumentOrder(ids: readonly string[]): void {
    const order = new Map(ids.map((id, index) => [id, index]));
    untrack(() => {
      const sorted = sortByPosition(this.#lists.items as readonly ItemEntry[], (item) => order.get(item.id));
      if (sorted.some((item, index) => item !== this.items[index])) this.#write('items', sorted);
      const extras = sortByPosition(this.#lists.extras, (extra) => order.get(extra.id));
      if (extras.some((extra, index) => extra !== this.extras[index])) this.#write('extras', extras);
      const current = this.#documentOrder;
      if (current?.size !== order.size || ids.some((id, index) => current.get(id) !== index)) {
        this.#documentOrder = order;
      }
    });
  }

  #write(list: ListName, registrations: readonly Registration[]): void {
    this.#lists[list] = registrations;
    this[list] = registrations as never;
  }

  #claim<R extends Registration>(kind: string, create: (id: string) => R): R {
    const seeded = this.#seed[this.#cursor];
    if (seeded) {
      this.#cursor += 1;
      if (seeded.kind === kind) return seeded as R;
      if (DEV) {
        console.warn(
          `[svelcharts] Chart children rendered differently the second time (expected ${seeded.kind}, got ${kind}). ` +
            'On the server their scripts run twice, so they must not depend on side effects.',
        );
      }
    }
    const count = (this.#counters.get(kind) ?? 0) + 1;
    this.#counters.set(kind, count);
    return create(`${this.uid}-${kind}-${count}`);
  }

  #push<R extends Registration>(list: ListName, registration: R): R {
    untrack(() => {
      this.#write(list, [...this.#lists[list], registration]);
    });
    this.#log?.push(registration);
    return registration;
  }
}

/** Stable sort. Entries without a position go last. */
function sortByPosition<T>(list: readonly T[], position: (entry: T) => number | undefined): readonly T[] {
  return [...list].sort((a, b) => (position(a) ?? Infinity) - (position(b) ?? Infinity) || 0);
}
