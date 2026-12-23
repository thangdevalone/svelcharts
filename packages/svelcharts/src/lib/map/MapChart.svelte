<!-- Not in Recharts. -->
<script lang="ts" module>
  import type { DiagramProps } from '../chart/chartProps.js';
  import type { GeoJson, Geography } from './geography.js';
  import type { AreaName, Bounds, ProjectionName, RawProjection } from './projection.js';

  export interface MapChartProps extends Omit<DiagramProps, 'fill'> {
    /** Regions of your own as GeoJSON, for example the provinces of a country. By default all countries. */
    geography?: GeoJson | Geography;
    /** `'equalEarth'` shows every country in its true size. */
    projection?: ProjectionName | RawProjection;
    /** The part to show: a name, or `[west, south, east, north]` in degrees. */
    area?: AreaName | Bounds;
  }
</script>

<script lang="ts">
  import ChartRoot from '../chart/ChartRoot.svelte';
  import type { ChartOptions } from '../state/ChartState.svelte.js';
  import { readGeography } from './geography.js';
  import { setMapSettings } from './mapContext.svelte.js';
  import { areas, getBounds } from './projection.js';

  let {
    geography: ownGeography,
    projection = 'equalEarth',
    area,
    margin = { top: 0, right: 0, bottom: 0, left: 0 },
    svgRef = $bindable(null),
    children,
    ...others
  }: MapChartProps = $props();

  const options: ChartOptions = {
    chartName: 'MapChart',
    defaultTooltipEventType: 'item',
    validateTooltipEventTypes: ['item'],
    tooltipPayloadSearcher: (entries, index) => (entries && index ? (entries as never)[index] : undefined),
  };

  const geography = $derived(readGeography(ownGeography));
  const bounds = $derived(
    typeof area === 'string' ? areas[area] : (area ?? (ownGeography ? getBounds(geography) : areas.world)),
  );
  setMapSettings({
    get geography() {
      return geography;
    },
    get projection() {
      return projection;
    },
    get area() {
      return bounds;
    },
  });
</script>

<ChartRoot {...others} {options} {margin} bind:svgRef {children} />
