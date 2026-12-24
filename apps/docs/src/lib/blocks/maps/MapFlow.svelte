<script lang="ts">
  import { ResponsiveContainer, Tooltip } from 'svelcharts';
  import { MapChart, MapDots, MapLines, MapMarkers } from 'svelcharts/map';

  const places = {
    Virginia: [-77.5, 39],
    Oregon: [-120.5, 45.8],
    'São Paulo': [-46.6, -23.5],
    Frankfurt: [8.7, 50.1],
    Mumbai: [72.9, 19.1],
    Singapore: [103.8, 1.35],
    Tokyo: [139.7, 35.7],
    Sydney: [151.2, -33.9],
  };
  type Place = keyof typeof places;
  const traffic: [from: Place, to: Place, gigabits: number][] = [
    ['Virginia', 'Oregon', 420],
    ['Virginia', 'Frankfurt', 610],
    ['Virginia', 'São Paulo', 180],
    ['Oregon', 'Tokyo', 260],
    ['Frankfurt', 'Mumbai', 340],
    ['Mumbai', 'Singapore', 390],
    ['Singapore', 'Tokyo', 300],
    ['Singapore', 'Sydney', 150],
  ];
  const lines = traffic.map(([from, to, gigabits]) => ({
    name: `${from} to ${to}: ${gigabits} Gbit/s`,
    from: places[from],
    to: places[to],
  }));
  const servers = Object.entries(places).map(([name, [lon, lat]]) => ({ name, lon, lat }));

  const flows = { Comets: 'comet', Dots: 'dots', Dashes: 'dashes' } as const;
  const directions = { There: 'forward', Back: 'back', 'Both ways': 'both' } as const;
  let flow = $state<keyof typeof flows>('Comets');
  let direction = $state<keyof typeof directions>('There');
  let width = $state(1100);
</script>

{#snippet choice(label: string, names: string[], selected: string, choose: (name: string) => void)}
  <div role="group" aria-label={label}>
    {#each names as name (name)}
      <button type="button" aria-pressed={name === selected} onclick={() => choose(name)}>{name}</button>
    {/each}
  </div>
{/snippet}

<div class="choices">
  {@render choice('What travels', Object.keys(flows), flow, (name) => (flow = name as keyof typeof flows))}
  {@render choice('Direction', Object.keys(directions), direction, (name) => {
    direction = name as keyof typeof directions;
  })}
</div>
<div bind:clientWidth={width}>
  <ResponsiveContainer width="100%" aspect={2.1} initialDimension={{ width: 1100, height: 524 }}>
    <MapChart title="Traffic between data centres">
      <MapDots />
      <MapLines data={lines} stroke="var(--chart-1)" flow={flows[flow]} flowDirection={directions[direction]} />
      <MapMarkers data={servers} radius={width < 600 ? 3 : 5} fill="var(--chart-1)" label={width >= 600} />
      <Tooltip variant="card" />
    </MapChart>
  </ResponsiveContainer>
</div>

<style>
  .choices {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem 1rem;
    margin-bottom: 0.75rem;
  }
  .choices div {
    display: flex;
    padding: 3px;
    border: 1px solid #e6e7eb;
    border-radius: 9px;
  }
  button {
    padding: 0.25rem 0.7rem;
    border: 0;
    border-radius: 6px;
    color: #676c7a;
    background: none;
    font: inherit;
    font-size: 0.8rem;
    font-weight: 500;
    cursor: pointer;
  }
  button[aria-pressed='true'] {
    color: #fff;
    background: #14161f;
  }
</style>
