<!-- Runs a component of an older Svelte inside of a chart. -->
<script lang="ts" module>
  import { BROWSER } from 'esm-env';
  import { untrack, type Snippet } from 'svelte';
  import type { Attachment } from 'svelte/attachments';

  type Props = Record<string, unknown>;

  /** The class that Svelte 3 and 4 make of a component. On the server it is an object with `$$render`. */
  export type OldComponent = (new (options: { target: Element; props: Props }) => {
    $set(props: Props): void;
    $destroy(): void;
  }) & { $$render?: (result: unknown, props: Props, bindings: object, slots: object) => string };

  // The compiler makes functions of snippets. In the browser their arguments are functions too, on the server values.
  type Compiled = (anchor: unknown, ...args: unknown[]) => void;
  const make = (snippet: unknown, component: OldComponent) =>
    ((anchor: unknown, props: unknown) =>
      (snippet as Compiled)(anchor, BROWSER ? () => component : component, props)) as unknown as Snippet<[never]>;

  /** Turns your component, whose root is an element of an svg, into a value for `shape`, `dot`, `tick` and the like. */
  export const svg = (component: OldComponent) => make(inSvg, component);

  /** Turns your component into a value for the `content` of a tooltip or legend. */
  export const html = (component: OldComponent) => make(inHtml, component);

  /** Without the warnings of the old development mode about every prop that the component does not declare. */
  function create(Component: OldComponent, target: Element, props: Props) {
    const { warn } = console;
    console.warn = (...message: unknown[]) => {
      if (!/^<\w+> was created with unknown prop/.test(String(message[0]))) warn(...message);
    };
    try {
      return new Component({ target, props: { ...props } });
    } finally {
      console.warn = warn;
    }
  }

  /** After a move to Svelte 5, the component of the app is no class any more. The rest of the chart goes on. */
  function isOld(component: OldComponent): boolean {
    // Hot reloading wraps a component in a class without `$set`.
    const isClass = component.prototype?.$set !== undefined || /^class\b/.test(String(component));
    if (BROWSER ? isClass : component.$$render) return true;
    console.error(
      'svelcharts/legacy: svg() and html() take components of Svelte 3 and 4. With Svelte 5, import from "svelcharts" and use a snippet.',
    );
    return false;
  }

  const run =
    (Component: OldComponent, props: () => Props): Attachment =>
    (target) => {
      if (!isOld(Component)) return;
      const instance = untrack(() => create(Component, target, props()));
      $effect(() => instance.$set({ ...props() }));
      return () => instance.$destroy();
    };

  const markup = (component: OldComponent, props: Props) =>
    isOld(component) ? component.$$render!({ title: '', head: '', css: new Set() }, { ...props }, {}, {}) : '';
</script>

{#snippet inSvg(component: OldComponent, props: Props)}
  {#if BROWSER}
    <g {@attach run(component, () => props)}></g>
  {:else}
    <!-- eslint-disable-next-line svelte/no-at-html-tags -->
    <g>{@html markup(component, props)}</g>
  {/if}
{/snippet}

{#snippet inHtml(component: OldComponent, props: Props)}
  {#if BROWSER}
    <div {@attach run(component, () => props)}></div>
  {:else}
    <!-- eslint-disable-next-line svelte/no-at-html-tags -->
    <div>{@html markup(component, props)}</div>
  {/if}
{/snippet}
