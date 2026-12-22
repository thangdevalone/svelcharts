<!-- Paints a view as if it were still where it was declared: it sees the contexts of that place. -->
<script lang="ts">
  import { setContext } from 'svelte';
  import type { View } from './Registry.svelte.js';
  import { markPainting } from './register.svelte.js';

  let { view }: { view: View } = $props();

  // svelte-ignore state_referenced_locally
  for (const [key, value] of view.contexts) setContext(key, value);
  markPainting();
</script>

{@render view.snippet()}
