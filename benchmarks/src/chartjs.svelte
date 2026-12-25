<script>
  import { CategoryScale, Chart, LinearScale, LineElement, PointElement, Tooltip } from 'chart.js';
  import { Line } from 'svelte-chartjs';

  Chart.register(CategoryScale, LinearScale, LineElement, PointElement, Tooltip);

  let { model } = $props();

  const data = $derived({ datasets: [{ data: model.data, borderColor: '#ff5a1f', pointRadius: 0 }] });
  const options = {
    animation: false,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    scales: { x: { type: 'linear' } },
  };
</script>

<div style="width:800px;height:400px"><Line {data} {options} /></div>
