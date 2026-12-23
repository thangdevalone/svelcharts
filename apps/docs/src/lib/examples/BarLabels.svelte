<script lang="ts">
  import { Bar, BarChart, LabelList, ResponsiveContainer, XAxis, YAxis } from 'svelcharts';

  const data = [
    { language: 'TypeScript', projects: 148 },
    { language: 'Python', projects: 121 },
    { language: 'Go', projects: 74 },
    { language: 'Rust', projects: 52 },
  ];
</script>

<ResponsiveContainer width="100%" height={240}>
  <BarChart {data} layout="vertical" barCategoryGap={6} title="Projects per language">
    <XAxis type="number" hide />
    <YAxis type="category" dataKey="language" hide />
    <Bar dataKey="projects" fill="#3454d1" radius={6}>
      <LabelList dataKey="language" position="insideLeft" offset={12} fill="#fff" />
      <LabelList dataKey="projects" position="insideRight" offset={12} fill="#fff" fontWeight={600} />
    </Bar>
  </BarChart>
</ResponsiveContainer>
