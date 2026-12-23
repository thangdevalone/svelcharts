<script lang="ts">
  import { Funnel, FunnelChart, LabelList, ResponsiveContainer, Tooltip } from 'svelcharts';

  const data = [
    { step: 'Visited', people: 5200, fill: '#174a9c' },
    { step: 'Signed up', people: 3100, fill: '#3454d1' },
    { step: 'Tried it', people: 1900, fill: '#7186e0' },
    { step: 'Paid', people: 820, fill: '#a9b8f0' },
  ];
</script>

<ResponsiveContainer width="100%" height={280}>
  <FunnelChart margin={{ top: 5, right: 90, bottom: 5, left: 5 }} title="From visit to payment">
    <Tooltip />
    <Funnel {data} dataKey="people" nameKey="step" lastShapeType="rectangle" stroke="#fff" strokeWidth={2}>
      <LabelList dataKey="step" position="right" fill="#3b4660" />
      <LabelList dataKey="people" position="center" fill="#fff" fontWeight={600} />
    </Funnel>
  </FunnelChart>
</ResponsiveContainer>
