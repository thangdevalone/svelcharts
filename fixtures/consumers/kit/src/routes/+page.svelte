<script lang="ts">
  import { Cross, Dot, Layer, Surface } from 'svelcharts';

  let clicks = $state(0);
</script>

<Surface width={200} height={100} title="Shapes">
  <Layer class="shapes" fill="teal">
    <Dot cx={20} cy={20} r={5 + clicks} strokeWidth={2} onclick={() => (clicks += 1)} />
    <Cross x={50} y={50} width={100} height={80} stroke="black" />
  </Layer>
</Surface>
