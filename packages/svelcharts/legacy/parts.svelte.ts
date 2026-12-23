import { flushSync, mount, unmount, type Component } from 'svelte';
import Tree from './Tree.svelte';

type Props = Record<string, unknown>;

let created = 0;

/** One component of a chart, as an older Svelte described it. */
export class Part {
  readonly id = created++;
  readonly component: Component<Props>;
  props = $state.raw<Props>({});
  parts = $state.raw<readonly Part[]>([]);
  /** An element at the place of this part in the page, once there is one. */
  marker: Element | undefined;

  constructor(component: Component<Props>, props: Props) {
    this.component = component;
    this.update(props);
  }

  update(props: Props): void {
    // Svelte adds entries such as $$slots to the props.
    this.props = Object.fromEntries(Object.entries(props).filter(([name]) => !name.startsWith('$$')));
  }

  add(part: Part): void {
    this.parts = [...this.parts, part];
  }

  /** Puts a part that was added late, for example by an {#if}, where it stands in the page. */
  place(part: Part, marker: Element): void {
    part.marker = marker;
    const isInOrder = this.parts.every(({ marker: next }, i) => {
      const before = this.parts[i - 1]?.marker;
      return !before || !next || isBefore(before, next);
    });
    if (isInOrder) return;
    this.parts = this.parts.toSorted((a, b) => {
      if (!a.marker || !b.marker || a === b) return 0;
      return isBefore(a.marker, b.marker) ? -1 : 1;
    });
  }

  remove(part: Part): void {
    this.parts = this.parts.filter((other) => other !== part);
  }
}

const isBefore = (a: Node, b: Node) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;

/** Draws a chart into an element. Returns a function that removes it. */
export function mountPart(part: Part, target: Element): () => void {
  target.replaceChildren();
  const chart = mount(Tree, { target, props: { part } });
  flushSync();
  return () => void unmount(chart);
}
