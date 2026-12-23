<script lang="ts">
  import { Line, LineChart, YAxis } from 'svelcharts';

  const rows = [
    { page: 'Home', views: [310, 325, 300, 342, 360, 351, 388, 402] },
    { page: 'Prices', views: [120, 118, 131, 126, 122, 115, 109, 104] },
    { page: 'Blog', views: [64, 80, 71, 96, 88, 110, 97, 125] },
  ];
</script>

<table>
  <thead><tr><th>Page</th><th>Last 8 weeks</th><th>Views</th></tr></thead>
  <tbody>
    {#each rows as { page, views } (page)}
      <tr>
        <td>{page}</td>
        <td>
          <LineChart
            data={views.map((value) => ({ value }))}
            width={120}
            height={36}
            margin={{ top: 5, right: 5, bottom: 5, left: 5 }}
            accessibilityLayer={false}
            title="Views of {page}"
          >
            <YAxis hide domain={['dataMin', 'dataMax']} />
            <Line dataKey="value" stroke="#ff3e00" strokeWidth={2}>
              {#snippet dot({ cx, cy, index })}
                {#if index === views.length - 1}<circle {cx} {cy} r="3.5" fill="#ff3e00" />{/if}
              {/snippet}
            </Line>
          </LineChart>
        </td>
        <td>{views.at(-1)}</td>
      </tr>
    {/each}
  </tbody>
</table>

<style>
  td {
    vertical-align: middle;
  }
</style>
