<script>
  import { HTMLTooltip, Line, Plot } from 'svelteplot';

  let { model } = $props();
</script>

<div style="width:800px">
  <Plot grid height={400}>
    <Line data={model.data} x="x" y="y" />
    {#snippet overlay()}
      <HTMLTooltip data={model.data} x="x" y="y">
        {#snippet children({ datum })}{datum.y}{/snippet}
      </HTMLTooltip>
    {/snippet}
  </Plot>
</div>
