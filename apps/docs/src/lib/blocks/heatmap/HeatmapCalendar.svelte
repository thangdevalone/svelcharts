<script lang="ts">
  import { CalendarHeatmap, ColorLegend, ResponsiveContainer, Tooltip } from 'svelcharts';

  // A year of commits, made up from quiet weekends, a holiday in August and some noise.
  const noise = (i: number, seed: number) => Math.abs(Math.sin((i + 1) * seed) * 43758.5453) % 1;
  const data = Array.from({ length: 365 }, (_, i) => {
    const day = new Date(Date.UTC(2026, 0, 1 + i));
    const isWeekend = day.getUTCDay() % 6 === 0;
    const isHoliday = day.getUTCMonth() === 7 && day.getUTCDate() < 20;
    const busy = isHoliday ? 0 : isWeekend ? 2 : 7 + 4 * Math.sin(i / 25);
    return { date: day.toISOString().slice(0, 10), commits: Math.round(busy * noise(i, 12.9898)) || undefined };
  });
</script>

<div class="scroll">
  <div class="year">
    <ResponsiveContainer width="100%" height={155} initialDimension={{ width: 1100, height: 155 }}>
      <CalendarHeatmap {data} dataKey="commits" colors="var(--chart-1)" title="Commits per day">
        <Tooltip variant="card" />
      </CalendarHeatmap>
    </ResponsiveContainer>
  </div>
</div>
<ColorLegend colors="var(--chart-1)" steps={5} from="Less" to="More" width={90} />

<style>
  .scroll {
    overflow-x: auto;
    margin-bottom: 0.75rem;
  }
  .year {
    min-width: 760px;
  }
</style>
