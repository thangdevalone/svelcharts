<!-- Not in Recharts. -->
<svelte:options namespace="svg" />

<script lang="ts" module>
  import type { RegionDataProps } from './regionData.svelte.js';
  import type { MapRegionHandler, MapRegionShape } from './MapRegions.svelte';

  export interface MapDotsProps extends RegionDataProps {
    /** Distance between two dots in pixels. */
    spacing?: number;
    /** Size of a dot as a share of that distance. */
    size?: number;
    /** `'grid'` puts them in columns, `'staggered'` moves every second row by half a dot. */
    pattern?: 'staggered' | 'grid';
    /** Square dots. */
    square?: boolean;
    onclick?: MapRegionHandler;
    onmouseenter?: MapRegionHandler;
    onmouseleave?: MapRegionHandler;
  }
</script>

<script lang="ts">
  import { faint } from '../color/colorScale.js';
  import { MARKER } from '../state/documentOrder.js';
  import { MapState } from './mapContext.svelte.js';
  import { useMapItem } from './mapItem.svelte.js';
  import { RegionData } from './regionData.svelte.js';
  import { placeDots, toDotPath } from './shapes.js';

  let {
    spacing = 7,
    size = 0.6,
    pattern = 'staggered',
    square = false,
    emptyFill = faint(20),
    onclick,
    onmouseenter,
    onmouseleave,
    ...data
  }: MapDotsProps = $props();

  const map = new MapState('MapDots');
  const regions = new RegionData(map, () => data);
  const projected = $derived(map.getRegions());
  const dots = $derived(placeDots(projected, map.box, Math.max(spacing, 2), pattern === 'staggered'));
  /** The land without data is one path. */
  const land = $derived(
    toDotPath(projected.flatMap((entry) => (regions.values.has(entry.region) ? [] : dots.get(entry)!))),
  );
  /** A country with data always has a dot, however small it is. */
  const drawn = $derived(
    projected.flatMap((entry, index) => {
      const known = regions.values.get(entry.region);
      if (!known) return [];
      const own = dots.get(entry)!;
      const d = toDotPath(own.length > 0 ? own : [entry.center]);
      return [{ key: `region-${index}`, region: entry.region, x: entry.center[0], y: entry.center[1], d, ...known }];
    }),
  );
  const item = useMapItem<MapRegionShape>({
    kind: 'mapDots',
    entries: () =>
      drawn.map(({ key, region, x, y, payload }) => ({ key, x, y, payload, rows: regions.rowsOf(region) })),
    handlers: () => ({ onclick, onmouseenter, onmouseleave }),
    view: layer,
  });
  const cap = $derived(square ? 'square' : 'round');
  const width = $derived(spacing * size);
</script>

<g {...{ [MARKER]: item.id }}></g>

{#snippet layer()}
  <g class="recharts-layer svelcharts-map-dots" fill="none" stroke-linecap={cap} transform={map.transform}>
    <path class="svelcharts-map-land" d={land} stroke={emptyFill} stroke-width={width} pointer-events="none" />
    {#each drawn as { key, region, d, x, y, fill, value, payload } (region)}
      <g {...item.listen(key, { id: region.id, name: regions.nameOf(region), value, payload, d, x, y, fill })}>
        <!-- The pointer does not leave the country between two dots. -->
        <path {d} stroke="transparent" stroke-width={spacing * 1.3} stroke-linecap="round" pointer-events="stroke" />
        <path
          class="svelcharts-map-country"
          {d}
          stroke={fill}
          stroke-width={item.isActive(key) ? Math.min(width * 1.25, spacing) : width}
          pointer-events="none"
          style="transition:stroke .3s,stroke-width .2s"
        />
      </g>
    {/each}
  </g>
{/snippet}
