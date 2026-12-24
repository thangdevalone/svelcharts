<!-- Builds its content again when it scrolls into view, so that its animation is seen. -->
<script lang="ts">
  import type { Snippet } from 'svelte';

  let { children }: { children: Snippet } = $props();

  let isWaiting = $state(false);
  const watch = (element: HTMLElement) => {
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
        isWaiting = false;
        observer.disconnect();
      },
      { rootMargin: '0px 0px -12% 0px' },
    );
    observer.observe(element);
    return () => observer.disconnect();
  };
</script>

<div {@attach watch} style:visibility={isWaiting ? 'hidden' : undefined}>
  {#key isWaiting}{@render children()}{/key}
</div>
