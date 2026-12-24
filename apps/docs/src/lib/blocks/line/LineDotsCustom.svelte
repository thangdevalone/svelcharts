<script lang="ts">
  import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis } from 'svelcharts';

  const data = [
    { month: 'Mar', hours: 128 },
    { month: 'Apr', hours: 171 },
    { month: 'May', hours: 218 },
    { month: 'Jun', hours: 236 },
    { month: 'Jul', hours: 251 },
    { month: 'Aug', hours: 229 },
    { month: 'Sep', hours: 164 },
  ];
</script>

<ResponsiveContainer width="100%" height={230} initialDimension={{ width: 340, height: 230 }}>
  <LineChart {data} margin={{ top: 10, right: 14, bottom: 0, left: 14 }} title="Hours of sunshine per month">
    <CartesianGrid vertical={false} stroke="#c5c9d3" strokeDasharray="1 5" strokeLinecap="round" />
    <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={10} />
    <Tooltip variant="card" formatter={(value) => `${value} h`} />
    <Line type="monotone" dataKey="hours" name="Sunshine" stroke="var(--chart-2)" strokeWidth={2} activeDot={false}>
      {#snippet dot({ cx, cy })}
        <g transform="translate({cx} {cy})" stroke="var(--chart-1)" stroke-width="2" stroke-linecap="round">
          <circle r="12" fill="#ffffff" stroke="none" />
          <circle r="3.5" fill="var(--chart-1)" />
          <path d="M0-7v-1M0 7v1M-7 0h-1M7 0h1M-5-5l-.7-.7M5 5l.7.7M-5 5l-.7.7M5-5l.7-.7" />
        </g>
      {/snippet}
    </Line>
  </LineChart>
</ResponsiveContainer>
