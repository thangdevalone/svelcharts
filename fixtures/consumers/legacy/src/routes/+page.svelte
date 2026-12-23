<script lang="ts">
  import {
    Bar,
    BarChart,
    BoxPlot,
    Candlestick,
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
  import { MapChart, MapDots, MapMarkers } from 'svelcharts/legacy/map';
  import Card from '$lib/Card.svelte';
  import Peg from '$lib/Peg.svelte';

  let data = [
    { month: 'Jan', visits: 100, orders: 40 },
    { month: 'Feb', visits: 300, orders: 90 },
    { month: 'Mar', visits: 200, orders: 60 },
  ];
  const prices = [
    { day: 'Mon', open: 10, high: 16, low: 8, close: 14, values: [1, 2, 3, 4] },
    { day: 'Tue', open: 14, high: 15, low: 6, close: 7, values: [3, 5, 9, 11] },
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

<div id="new">
  <BarChart width={400} height={200} data={prices}>
    <Candlestick isAnimationActive={false} />
    <BoxPlot dataKey="values" isAnimationActive={false} />
  </BarChart>
  <MapChart width={400} height={200}>
    <MapDots data={[{ id: 'VNM', value: 3 }]} />
    <MapMarkers data={[{ name: 'Hanoi', lon: 105.8, lat: 21 }]} />
    <Tooltip />
  </MapChart>
</div>
