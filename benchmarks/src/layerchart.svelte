<!-- The version for SVG, which LayerChart recommends for a small bundle. -->
<script>
  import 'layerchart/core.css';
  import { LineChart } from 'layerchart/svg';

  let { model } = $props();
</script>

<div style="width:800px;height:400px">
  <LineChart data={model.data} x="x" y="y" grid />
</div>
