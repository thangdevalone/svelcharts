<script lang="ts">
  import { Funnel, FunnelChart, LabelList, ResponsiveContainer, Tooltip } from 'svelcharts';

  const data = [
    { step: 'Visits', people: 5200, fill: 'var(--chart-3)' },
    { step: 'Sign-ups', people: 3100, fill: 'var(--chart-1)' },
    { step: 'Projects', people: 1900, fill: 'var(--chart-4)' },
    { step: 'Payments', people: 780, fill: 'var(--chart-2)' },
  ];
</script>

<ResponsiveContainer width="100%" height={230} initialDimension={{ width: 340, height: 230 }}>
  <FunnelChart margin={{ top: 0, right: 60, bottom: 0, left: 45 }} title="From the first visit to the first payment">
    <Tooltip variant="card" />
    <Funnel {data} dataKey="people" nameKey="step" lastShapeType="rectangle" stroke="#fff" strokeWidth={3}>
      <LabelList dataKey="step" position="right" offset={12} fill="#71717a" />
      <LabelList
        dataKey="people"
        position="left"
        offset={12}
        fill="#14161f"
        fontWeight={600}
        formatter={(people) => people?.toLocaleString('en')}
      />
    </Funnel>
  </FunnelChart>
</ResponsiveContainer>
