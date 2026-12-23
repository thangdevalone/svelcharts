<script lang="ts">
  export let label: string | number | undefined = undefined;
  export let payload: ReadonlyArray<{ value?: unknown }> = [];
</script>

<p class="card">{label}: {payload[0]?.value}</p>
