<!-- Builds its content again when it comes into view, so that its animation is seen. -->
<script lang="ts">
  import type { Snippet } from 'svelte';

  let { children }: { children: Snippet } = $props();

  let isSeen = $state(false);
  const watch = (element: HTMLElement) => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry!.isIntersecting) return;
        isSeen = true;
        observer.disconnect();
      },
      { threshold: 0.35 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  };
</script>

<div {@attach watch}>
  {#key isSeen}{@render children()}{/key}
</div>
