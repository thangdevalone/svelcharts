<script lang="ts">
  import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'svelcharts';
  import type { TooltipProps } from 'svelcharts';

  const data = [
    { month: 'January', search: 620, social: 240, direct: 380 },
    { month: 'February', search: 740, social: 390, direct: 450 },
    { month: 'March', search: 640, social: 400, direct: 380 },
    { month: 'April', search: 700, social: 560, direct: 430 },
    { month: 'May', search: 760, social: 690, direct: 460 },
    { month: 'June', search: 790, social: 810, direct: 460 },
  ];

  const share: TooltipProps['formatter'] = (value, _name, { payload }) => {
    const { search, social, direct } = payload as (typeof data)[number];
    return `${Math.round((Number(value) / (search + social + direct)) * 100)}%`;
  };
</script>

<ResponsiveContainer width="100%" height={230} initialDimension={{ width: 340, height: 230 }}>
  <AreaChart
    {data}
    stackOffset="expand"
    margin={{ top: 8, right: 16, bottom: 0, left: 0 }}
    title="Where visitors come from, in percent"
  >
    <CartesianGrid vertical={false} stroke="#c5c9d3" strokeDasharray="1 5" strokeLinecap="round" />
    <XAxis
      dataKey="month"
      tickLine={false}
      axisLine={false}
      tickMargin={10}
      tickFormatter={(month) => month.slice(0, 3)}
    />
    <YAxis
      width={40}
      ticks={[0, 0.5, 1]}
      tickLine={false}
      axisLine={false}
      tickFormatter={(value) => `${value * 100}%`}
    />
    <Tooltip variant="card" formatter={share} />
    <Area
      type="natural"
      dataKey="search"
      name="Search"
      stackId="all"
      stroke="var(--chart-1)"
      strokeWidth={2}
      fill="var(--chart-1)"
      fillOpacity={0.4}
    />
    <Area
      type="natural"
      dataKey="social"
      name="Social"
      stackId="all"
      stroke="var(--chart-2)"
      strokeWidth={2}
      fill="var(--chart-2)"
      fillOpacity={0.4}
    />
    <Area
      type="natural"
      dataKey="direct"
      name="Direct"
      stackId="all"
      stroke="var(--chart-5)"
      strokeWidth={2}
      fill="var(--chart-5)"
      fillOpacity={0.5}
    />
  </AreaChart>
</ResponsiveContainer>
