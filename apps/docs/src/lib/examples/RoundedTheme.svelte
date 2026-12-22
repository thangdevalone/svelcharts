<script lang="ts">
  import {
    Bar,
    CartesianGrid,
    ComposedChart,
    darkTheme,
    Legend,
    lightTheme,
    Line,
    ResponsiveContainer,
    rounded,
    Tooltip,
    XAxis,
    YAxis,
  } from 'svelcharts';

  const data = [
    { month: 'Jan', done: 24, open: 13, goal: 30 },
    { month: 'Feb', done: 30, open: 9, goal: 34 },
    { month: 'Mar', done: 28, open: 18, goal: 38 },
    { month: 'Apr', done: 41, open: 11, goal: 42 },
  ];
  let isRounded = $state(true);
  let isDark = $state(false);
  // Themes are plain objects: put them together as you like.
  const theme = $derived({ ...(isDark ? darkTheme : lightTheme), ...(isRounded ? rounded : {}) });
</script>

<label><input type="checkbox" bind:checked={isRounded} /> Rounded</label>
<label><input type="checkbox" bind:checked={isDark} /> Dark</label>

<div class={{ dark: isDark }}>
  <ResponsiveContainer width="100%" height={280}>
    <ComposedChart {data} {theme} title="Tasks per month">
      <CartesianGrid vertical={false} />
      <XAxis dataKey="month" />
      <YAxis />
      <Tooltip />
      <Legend />
      <Bar dataKey="done" stackId="tasks" />
      <Bar dataKey="open" stackId="tasks" />
      <Line dataKey="goal" strokeWidth={3} />
    </ComposedChart>
  </ResponsiveContainer>
</div>

<style>
  div {
    border-radius: 8px;
    padding: 0.75rem;
  }
  .dark {
    background: #18181b; /* what darkTheme is made for */
  }
</style>
