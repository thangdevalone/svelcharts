import { installCommands } from '#lib/install.server.js';
import { exampleSource, highlight } from '#lib/server.js';

export const load = async () => ({
  install: await installCommands(),
  first: await exampleSource('First'),
  recharts: await highlight(`<LineChart width={480} height={260} data={data}>
  <XAxis dataKey="day" />
  <YAxis />
  <Tooltip content={<OrderCard />} />
  <Line dataKey="orders" stroke="#1f63d0" onClick={select} />
</LineChart>`),
  svelcharts: await highlight(`<LineChart width={480} height={260} {data}>
  <XAxis dataKey="day" />
  <YAxis />
  <Tooltip>
    {#snippet content(props)}<OrderCard {...props} />{/snippet}
  </Tooltip>
  <Line dataKey="orders" stroke="#1f63d0" onclick={select} />
</LineChart>`),
});
