<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { Registry } from './Registry.svelte.js';
  import { setRegistry } from './register.svelte.js';

  let { registry, children }: { registry: Registry; children?: Snippet } = $props();

  // svelte-ignore state_referenced_locally
  setRegistry(registry);
</script>

{@render children?.()}
