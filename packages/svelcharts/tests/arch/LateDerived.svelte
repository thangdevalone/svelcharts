<!-- Calculates a value only when it goes away. -->
<script lang="ts">
  let count = $state(1);
  const double = $derived(count * 2);
  $effect(() => () => void double);
</script>

<button onclick={() => count++}>{count}</button>
