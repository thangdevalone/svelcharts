<script lang="ts">
  import { ResponsiveContainer, Sankey, Tooltip } from 'svelcharts';

  const data = {
    nodes: [
      { name: 'Salary' },
      { name: 'Extra' },
      { name: 'Budget' },
      { name: 'Housing' },
      { name: 'Food' },
      { name: 'Leisure' },
      { name: 'Savings' },
    ],
    // source and target are positions in the list of nodes
    links: [
      { source: 0, target: 2, value: 2800 },
      { source: 1, target: 2, value: 400 },
      { source: 2, target: 3, value: 1350 },
      { source: 2, target: 4, value: 620 },
      { source: 2, target: 5, value: 480 },
      { source: 2, target: 6, value: 750 },
    ],
  };
</script>

<ResponsiveContainer width="100%" height={300}>
  <Sankey
    {data}
    nodeWidth={12}
    nodePadding={24}
    margin={{ top: 10, right: 80, bottom: 10, left: 10 }}
    node={{ fill: '#ff3e00', radius: 3 }}
    link={{ stroke: '#ffb59c', strokeOpacity: 0.45 }}
    label={{ position: 'right', fill: '#3b4660' }}
    title="A monthly budget"
  >
    <Tooltip formatter={(value) => `€${value}`} />
  </Sankey>
</ResponsiveContainer>
