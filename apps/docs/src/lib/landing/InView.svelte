<!-- Builds its content again when it scrolls into view, so that its animation is seen. -->
<script lang="ts">
  import type { Snippet } from 'svelte';

  let { children }: { children: Snippet } = $props();

  let isSeen = $state(false);
  const watch = (element: HTMLElement) => {
    let isFirst = true;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry!.isIntersecting) {
          // What is in view from the start has been drawn already.
          if (!isFirst) isSeen = true;
          observer.disconnect();
        }
        isFirst = false;
      },
      { threshold: 0.25 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  };
</script>

<div {@attach watch}>
  {#key isSeen}{@render children()}{/key}
</div>
