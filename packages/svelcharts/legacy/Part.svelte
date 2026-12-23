<!-- Written for Svelte 3 and 4, whose compiler reads it in the app: no runes, no TypeScript, no new syntax. -->
<script>
  import { getContext, onDestroy, onMount, setContext } from 'svelte';
  import { mountPart, Part, renderPart } from 'svelcharts/legacy/engine';

  export let of;
  export let props;

  const isServer = typeof window === 'undefined';
  const parent = getContext('svelcharts');
  const part = new Part(of, props);
  let element;
  let unmount;

  setContext('svelcharts', part);
  if (parent) parent.add(part);
  $: part.update(props);

  onMount(() => {
    if (parent) parent.place(part, element);
    else unmount = mountPart(part, element);
  });
  onDestroy(() => {
    if (parent) parent.remove(part);
    else if (unmount) unmount();
  });
</script>

{#if parent}
  <span bind:this={element} hidden><slot /></span>
{:else}
  <span hidden><slot /></span>
  <div bind:this={element} style="display: contents">
    <!-- Svelte 5 takes over other markup than its own without a word only if a condition is around it. -->
    <!-- eslint-disable-next-line svelte/no-at-html-tags -->
    {#if isServer}{@html renderPart(part)}{/if}
  </div>
{/if}
