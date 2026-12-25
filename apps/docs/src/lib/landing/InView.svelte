<!--
  A chart that starts when the reader comes to it, and draws itself then, so that its animation is seen.

  The server sends the finished chart. While the page starts, that markup stays as it is: to bring all charts of a page
  to life at once keeps a phone busy for seconds, in which nothing else moves.
-->
<script lang="ts" module>
  // Only the server needs it. In the browser, this is undefined and nothing is loaded.
  const render = import.meta.env.SSR ? (await import('svelte/server')).render : undefined;

  /** Empty comments of Svelte would end the markup too early. They get their old form back before the chart starts. */
  const kept = 'empty';

  let isPageNew = true;
  /** Charts that wait for their turn. One at a time, so that the page can react in between. */
  const queue: Array<() => void> = [];
  function startNext() {
    queue.shift()?.();
    if (queue.length > 0) setTimeout(startNext, 20);
  }
  function enqueue(start: () => void) {
    if (queue.push(start) === 1) setTimeout(startNext, 20);
  }
</script>

<script lang="ts">
  import { getAllContexts, hydrate, mount, onMount, unmount, type Component } from 'svelte';

  let { component: Chart, id }: { component: Component; id: string } = $props();

  const context = getAllContexts();
  /** Pages that are opened from another one have no markup from the server. */
  const isStill = import.meta.env.SSR || isPageNew;
  onMount(() => {
    isPageNew = false;
  });

  let isWaiting = $state(false);

  const markup = () => render!(Chart, { context, idPrefix: id }).body.replaceAll('<!---->', `<!--${kept}-->`);

  function watch(element: HTMLElement) {
    let chart: object | undefined;
    let isGone = false;

    function start(isSeen: boolean) {
      if (isGone) return;
      if (isSeen) {
        const comments = document.createTreeWalker(element, NodeFilter.SHOW_COMMENT);
        while (comments.nextNode()) {
          const comment = comments.currentNode as Comment;
          if (comment.data === kept) comment.data = '';
        }
        chart = hydrate(Chart, { target: element, context });
      } else {
        element.replaceChildren();
        chart = mount(Chart, { target: element, context });
      }
    }

    // What is in view from the start has been drawn already. The rest stays hidden until it is reached: a chart that is
    // there, vanishes and comes back looks like a mistake.
    const observer = new IntersectionObserver(
      ([entry]) => {
        // At first, also what only peeks in from below counts. An empty card looks broken.
        const isPeeking = !isWaiting && entry!.boundingClientRect.top < innerHeight;
        if (!entry!.isIntersecting && !isPeeking) {
          isWaiting = true;
          return;
        }
        if (isStill) {
          const isSeen = !isWaiting;
          enqueue(() => {
            start(isSeen);
            // Not before, or the finished chart would flash up.
            isWaiting = false;
          });
        } else {
          isWaiting = false;
        }
        observer.disconnect();
      },
      { rootMargin: '0px 0px -12% 0px' },
    );
    observer.observe(element);
    return () => {
      isGone = true;
      observer.disconnect();
      if (chart) void unmount(chart);
    };
  }
</script>

{#if isStill}
  <!-- In the browser, this keeps what the server sent. -->
  <!-- svelte-ignore hydration_html_changed -->
  <!-- eslint-disable-next-line svelte/no-at-html-tags -->
  <div {@attach watch} style:visibility={isWaiting ? 'hidden' : undefined}>{@html render ? markup() : ' '}</div>
{:else}
  <div {@attach watch} style:visibility={isWaiting ? 'hidden' : undefined}>
    {#key isWaiting}<Chart />{/key}
  </div>
{/if}
