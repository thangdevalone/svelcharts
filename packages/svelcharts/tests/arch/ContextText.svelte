<svelte:options namespace="svg" />

<script lang="ts">
  import { getContext } from 'svelte';

  const id = $props.id();
</script>

<text class="context" {id}>{getContext('user') ?? 'missing'}</text>
