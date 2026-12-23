<!-- The content of a Legend: a small square and a name for every series. -->
<script lang="ts">
  import type { LegendPayload } from 'svelcharts';

  let { payload = [] }: { payload?: ReadonlyArray<LegendPayload> } = $props();
</script>

<ul>
  {#each payload as { value, color }, i (i)}
    <li><i style:background={color}></i>{value}</li>
  {/each}
</ul>

<style>
  ul {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.25rem 1rem;
    margin: 0;
    padding: 0.75rem 0 0;
    list-style: none;
    color: #14161f;
    font-size: 12px;
  }
  li {
    display: flex;
    align-items: center;
    gap: 0.4rem;
  }
  i {
    width: 8px;
    height: 8px;
    border-radius: 2px;
  }
</style>
