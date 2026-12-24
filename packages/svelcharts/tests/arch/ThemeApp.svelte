<!-- Charts in a theme, and with round shapes. -->
<script lang="ts">
  import {
    Area,
    AreaChart,
    Bar,
    BarChart,
    BarStack,
    Label,
    Legend,
    Line,
    LineChart,
    Pie,
    PieChart,
    RadialBar,
    RadialBarChart,
    ThemeProvider,
    Tooltip,
    XAxis,
    YAxis,
  } from 'svelcharts-src/index.js';
  import type { ThemeModel } from './themeModel.svelte.js';

  let { model }: { model: ThemeModel } = $props();

  const size = { width: 300, height: 200 };
  const still = { isAnimationActive: false };
  const data = [
    { name: 'A', uv: 100, pv: 50, range: [20, 80] },
    { name: 'B', uv: -100, pv: -50, range: [40, 60] },
    { name: 'C', uv: 80, pv: 0, range: [0, 90] },
  ];
  const slices = [
    { name: 'A', value: 1 },
    { name: 'B', value: 2 },
  ];
</script>

<ThemeProvider theme={model.around}>
  <LineChart class="line" {...size} {data} theme={model.theme}>
    <XAxis dataKey="name" />
    <Tooltip {...still} defaultIndex={0} />
    <Legend />
    <Line dataKey="uv" {...model.line} isAnimationActive={model.animate} />
  </LineChart>
  <AreaChart class="area" {...size} {data} theme={model.theme}><Area dataKey="uv" {...still} /></AreaChart>
  <BarChart class="bars" {...size} {data} theme={model.theme}>
    <Bar dataKey="uv" {...model.bar} {...still} />
  </BarChart>
  <BarChart class="lying" layout="vertical" {...size} {data} theme={model.theme}>
    <XAxis type="number" />
    <YAxis type="category" dataKey="name" />
    <Bar dataKey="uv" {...still} />
  </BarChart>
  <BarChart class="stack" stackOffset="sign" {...size} {data} theme={model.theme}>
    <Bar dataKey="uv" stackId="a" {...still} />
    <Bar dataKey="pv" stackId="a" {...still} />
  </BarChart>
  <BarChart class="ranges" {...size} {data} theme={model.theme}><Bar dataKey="range" {...still} /></BarChart>
  <BarChart class="clipped" {...size} {data} theme={model.theme}>
    <BarStack radius={4}><Bar dataKey="uv" {...still} /></BarStack>
  </BarChart>
  <PieChart class="pie" {...size} theme={model.theme}>
    <Pie data={slices} innerRadius={30} {...still}><Label value="3" position="center" fontSize="28" /></Pie>
  </PieChart>
  <RadialBarChart class="radial" {...size} data={slices} theme={model.theme}>
    <RadialBar dataKey="value" {...still} />
  </RadialBarChart>
</ThemeProvider>
