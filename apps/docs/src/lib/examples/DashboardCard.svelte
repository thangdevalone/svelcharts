<script lang="ts">
  import { Area, AreaChart, ResponsiveContainer, Tooltip, YAxis } from 'svelcharts';

  const data = [31, 34, 33, 38, 36, 41, 40, 44, 43, 48].map((value, i) => ({ week: `Week ${i + 1}`, value }));
  const last = data.at(-1)!.value;
  const change = Math.round((last / data[0]!.value - 1) * 100);
</script>

<article>
  <h3>Revenue</h3>
  <p><strong>€{last}k</strong> <span>▲ {change}% in ten weeks</span></p>
  <ResponsiveContainer width="100%" height={90}>
    <AreaChart {data} margin={{ top: 6, right: 0, bottom: 0, left: 0 }} title="Revenue in the last ten weeks">
      <YAxis hide domain={[20, 'dataMax']} />
      <Tooltip formatter={(value) => [`€${value}k`, 'Revenue']} labelFormatter={(_, [entry]) => entry?.payload.week} />
      <Area type="monotone" dataKey="value" stroke="#3454d1" strokeWidth={2} fill="#3454d1" fillOpacity={0.1} />
    </AreaChart>
  </ResponsiveContainer>
</article>

<style>
  article {
    max-width: 320px;
    margin-inline: auto;
    overflow: hidden;
    border: 1px solid #e6e7eb;
    border-radius: 12px;
  }
  h3,
  p {
    margin: 0;
    padding: 0 1.1rem;
  }
  h3 {
    padding-top: 1rem;
    color: #66718a;
    font-size: 0.9rem;
    font-weight: 500;
  }
  strong {
    color: #14213d;
    font-size: 1.9rem;
  }
  span {
    color: #0f766e;
    font-size: 0.9rem;
  }
</style>
