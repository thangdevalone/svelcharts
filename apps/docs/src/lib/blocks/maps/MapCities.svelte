<script lang="ts">
  import { ResponsiveContainer, Tooltip } from 'svelcharts';
  import { MapChart, MapMarkers, MapRegions } from 'svelcharts/map';

  const cities = [
    { name: 'Hà Nội', lon: 105.85, lat: 21.03, users: 48 },
    { name: 'TP. Hồ Chí Minh', lon: 106.66, lat: 10.76, users: 61 },
    { name: 'Đà Nẵng', lon: 108.2, lat: 16.05, users: 14 },
    { name: 'Hải Phòng', lon: 106.68, lat: 20.86, users: 9 },
    { name: 'Cần Thơ', lon: 105.78, lat: 10.03, users: 8 },
    { name: 'Nha Trang', lon: 109.19, lat: 12.24, users: 6 },
    { name: 'Huế', lon: 107.58, lat: 16.46, users: 5 },
    { name: 'Vinh', lon: 105.68, lat: 18.67, users: 4 },
    { name: 'Buôn Ma Thuột', lon: 108.05, lat: 12.67, users: 3 },
    { name: 'Lào Cai', lon: 103.97, lat: 22.48, users: 2 },
    { name: 'Phú Quốc', lon: 103.96, lat: 10.22, users: 2 },
  ];
  const vietnam = [{ id: 'VNM', value: 1 }];
  const archipelagos = [
    { name: 'Hoàng Sa', lon: 112, lat: 16.4 },
    { name: 'Trường Sa', lon: 114, lat: 9.8 },
  ];
</script>

<ResponsiveContainer width="100%" height={420} initialDimension={{ width: 340, height: 420 }}>
  <MapChart area={[100, 7.5, 116, 24]} title="Users in Vietnam by city">
    <MapRegions data={vietnam} colors="color-mix(in srgb, var(--chart-1) 24%, #ffffff)" />
    <MapMarkers
      data={cities}
      dataKey="users"
      fill="var(--chart-1)"
      radius={[3, 15]}
      formatter={(value) => `${value}k users`}
      label
    />
    <!-- Only their names: the map draws the islands. -->
    <MapMarkers data={archipelagos} radius={9} fill="none" stroke="none" label />
    <Tooltip variant="card" />
  </MapChart>
</ResponsiveContainer>
