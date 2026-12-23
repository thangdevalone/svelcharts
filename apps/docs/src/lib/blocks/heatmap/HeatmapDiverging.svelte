<script lang="ts">
  import { Heatmap, ResponsiveContainer, Tooltip } from 'svelcharts';

  const names = ['Ads', 'Sales', 'Price', 'Returns', 'Rating'];
  const matrix = [
    [1, 0.82, -0.12, 0.31, 0.05],
    [0.82, 1, -0.46, 0.38, 0.52],
    [-0.12, -0.46, 1, 0.21, -0.35],
    [0.31, 0.38, 0.21, 1, -0.71],
    [0.05, 0.52, -0.35, -0.71, 1],
  ];
  const data = names.flatMap((row, i) => names.map((column, j) => ({ row, column, value: matrix[i]![j] })));
</script>

<ResponsiveContainer width="100%" height={230} initialDimension={{ width: 340, height: 230 }}>
  <Heatmap
    {data}
    xKey="column"
    yKey="row"
    colors={['var(--chart-3)', '#f0f1f4', 'var(--chart-1)']}
    domain={[-1, 0, 1]}
    radius={6}
    title="Correlation of five numbers"
  >
    <Tooltip variant="card" />
  </Heatmap>
</ResponsiveContainer>
