<!-- The first thing that a visitor sees: a globe that can be turned, and the same orders as bars. -->
<script lang="ts">
  import { Bar, BarChart, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'svelcharts';
  import { GlobeChart, MapDots, MapLines, MapMarkers } from 'svelcharts/map';

  const hanoi = { name: 'Hanoi', lon: 105.8, lat: 21 };
  const cities = [
    { name: 'Berlin', lon: 13.4, lat: 52.5 },
    { name: 'Nairobi', lon: 36.8, lat: -1.3 },
    { name: 'Dubai', lon: 55.3, lat: 25.2 },
    { name: 'Tokyo', lon: 139.7, lat: 35.7 },
    { name: 'Sydney', lon: 151.2, lat: -33.9 },
    { name: 'San Francisco', lon: -122.4, lat: 37.8 },
    { name: 'New York', lon: -74, lat: 40.7 },
    { name: 'São Paulo', lon: -46.6, lat: -23.5 },
  ];
  const routes = cities.map(({ name, lon, lat }) => ({
    name: `Hanoi to ${name}`,
    from: [hanoi.lon, hanoi.lat],
    to: [lon, lat],
  }));
  const orders = [
    { city: 'Tokyo', orders: 412 },
    { city: 'Berlin', orders: 356 },
    { city: 'Sydney', orders: 241 },
    { city: 'Dubai', orders: 198 },
  ];
</script>

<div class="globe">
  <ResponsiveContainer width="100%" aspect={1} initialDimension={{ width: 540, height: 540 }}>
    <GlobeChart rotate={[88, 16]} autoRotate={7} seaFill="#ff5a1f" title="Routes from Hanoi on a globe">
      <MapDots emptyFill="#ffe3d6" />
      <MapLines data={routes} stroke="#fff" strokeWidth={2} />
      <MapMarkers data={cities} radius={4} fill="#fff" stroke="none" />
      <MapMarkers data={[hanoi]} radius={6} fill="#fff" stroke="none" pulse />
      <Tooltip variant="card" />
    </GlobeChart>
  </ResponsiveContainer>
  <div class="orders">
    <p>Orders from Hanoi</p>
    <ResponsiveContainer width="100%" height={116} initialDimension={{ width: 206, height: 116 }}>
      <BarChart
        data={orders}
        layout="vertical"
        barCategoryGap="22%"
        margin={{ top: 0, right: 30, bottom: 0, left: 0 }}
        title="Orders from Hanoi by city"
      >
        <XAxis type="number" hide />
        <YAxis type="category" dataKey="city" width={50} axisLine={false} tickLine={false} tick={{ fill: '#434857' }} />
        <Bar dataKey="orders" fill="#ff5a1f" radius={4}>
          <LabelList dataKey="orders" position="right" fill="#14161f" fontWeight={600} />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  </div>
</div>

<style>
  .globe {
    position: relative;
  }
  /* Routes that fly high leave the picture. */
  .globe > :global(.recharts-responsive-container svg) {
    overflow: visible;
  }
  .orders {
    position: absolute;
    bottom: 0;
    left: -3.5rem;
    width: 13.5rem;
    padding: 0.9rem 1.1rem 0.8rem;
    border-radius: 14px;
    border: 1px solid var(--line);
    background: #fff;
  }
  .orders :global(.recharts-wrapper) {
    font-size: 12px;
  }
  .orders p {
    margin: 0 0 0.5rem;
    color: #14161f;
    font-size: 0.85rem;
    font-weight: 600;
  }
  @media (max-width: 900px) {
    .orders {
      bottom: -0.5rem;
      left: -1.5rem;
      width: 11.5rem;
    }
  }
  @media (max-width: 680px) {
    .orders {
      bottom: -3rem;
      left: 0;
    }
  }
</style>
