<script lang="ts">
  import { ResponsiveContainer, Sankey, Tooltip } from 'svelcharts';

  const names = [
    'Plans',
    'Services',
    'Licences',
    'Revenue',
    'Profit',
    'Office',
    'Delivery',
    'Salaries',
    'Marketing',
    'Rent',
    'Hosting',
    'Support',
  ];
  const flows = [
    ['Plans', 'Revenue', 620],
    ['Services', 'Revenue', 240],
    ['Licences', 'Revenue', 140],
    ['Revenue', 'Profit', 190],
    ['Revenue', 'Office', 520],
    ['Revenue', 'Delivery', 290],
    ['Delivery', 'Hosting', 170],
    ['Delivery', 'Support', 120],
    ['Office', 'Salaries', 330],
    ['Office', 'Marketing', 130],
    ['Office', 'Rent', 60],
  ] as const;

  const data = {
    nodes: names.map((name) => ({ name })),
    links: flows.map(([from, to, value]) => ({ source: names.indexOf(from), target: names.indexOf(to), value })),
  };
</script>

<ResponsiveContainer width="100%" height={340} initialDimension={{ width: 1100, height: 340 }}>
  <Sankey
    {data}
    nodeWidth={10}
    nodePadding={26}
    margin={{ top: 10, right: 65, bottom: 10, left: 5 }}
    node={{ fill: 'var(--chart-1)', radius: 3 }}
    link={{ stroke: 'var(--chart-2)', strokeOpacity: 0.4 }}
    sort={false}
    label={{ position: 'right', fill: '#14161f' }}
    title="Where the money of a company comes from and goes to"
  >
    <Tooltip variant="card" formatter={(value) => `€${value}k`} />
  </Sankey>
</ResponsiveContainer>
