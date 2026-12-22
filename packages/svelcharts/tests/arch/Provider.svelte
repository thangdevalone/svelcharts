<script lang="ts">
  import { setContext, type Snippet } from 'svelte';

  let { value, children }: { value: string; children: Snippet } = $props();

  // svelte-ignore state_referenced_locally
  setContext('user', value);
</script>

{@render children()}
