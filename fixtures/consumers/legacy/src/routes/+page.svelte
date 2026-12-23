<script lang="ts">
  import {
    Bar,
    BarChart,
    CartesianGrid,
    Legend,
    Line,
    LineChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
    html,
    svg,
  } from 'svelcharts/legacy';
  import Card from '$lib/Card.svelte';
  import Peg from '$lib/Peg.svelte';

  let data = [
    { month: 'Jan', visits: 100, orders: 40 },
    { month: 'Feb', visits: 300, orders: 90 },
    { month: 'Mar', visits: 200, orders: 60 },
  ];
  let stroke = 'red';
  let isFirstShown = false;
  let isShown = true;
  let clicked = '';
</script>

<button id="change" on:click={() => ((stroke = 'blue'), (data = [...data, { month: 'Apr', visits: 250, orders: 70 }]))}>
  Change
</button>
<button id="add" on:click={() => (isFirstShown = true)}>Add</button>
<button id="remove" on:click={() => (isShown = false)}>Remove</button>
<output>{clicked}</output>

{#if isShown}
  <div id="lines" style="width: 500px">
    <ResponsiveContainer width="100%" height={250} initialDimension={{ width: 500, height: 250 }}>
      <LineChart {data} title="Visits">
        <CartesianGrid />
        <XAxis dataKey="month" />
        <YAxis />
        <Tooltip />
        <Legend />
        {#if isFirstShown}
          <Line dataKey="orders" isAnimationActive={false} />
        {/if}
        <Line dataKey="visits" {stroke} isAnimationActive={false} />
      </LineChart>
    </ResponsiveContainer>
  </div>
{/if}

<div id="bars">
  <BarChart width={400} height={200} {data} title="Orders" onclick={() => (clicked = 'yes')}>
    <XAxis dataKey="month" />
    <Tooltip content={html(Card)} />
    <Bar dataKey="orders" shape={svg(Peg)} isAnimationActive={false} />
  </BarChart>
</div>
