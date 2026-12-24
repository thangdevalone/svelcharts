<!-- Not in Recharts. -->
<script lang="ts" module>
  import type { DiagramProps } from '../chart/chartProps.js';
  import type { GeoJson, Geography } from './geography.js';
  import type { Rotation } from './globe.js';

  export interface GlobeChartProps extends Omit<DiagramProps, 'fill' | 'rotate'> {
    /** Regions of your own as GeoJSON. By default all countries. */
    geography?: GeoJson | Geography;
    /** The place in front at the start: longitude and latitude in degrees. */
    rotate?: Rotation;
    /** Degrees per second that the globe turns by itself, unless the user prefers reduced motion. 0 keeps it still. */
    autoRotate?: number;
    /** Lets the reader turn the globe. */
    draggable?: boolean;
    /** Colour of the sea. `none` leaves it out. */
    seaFill?: string;
  }
</script>

<script lang="ts">
  import { prefersReducedMotion } from 'svelte/motion';
  import { SvelteSet } from 'svelte/reactivity';
  import ChartRoot from '../chart/ChartRoot.svelte';
  import type { ChartOptions } from '../state/ChartState.svelte.js';
  import { readGeography } from './geography.js';
  import GlobeBall from './GlobeBall.svelte';
  import { GlobeSpin } from './GlobeSpin.svelte.js';
  import { setMapSettings, type MapSettings } from './mapContext.svelte.js';
  import { areas } from './projection.js';

  let {
    geography: ownGeography,
    rotate = [105, 15],
    autoRotate = 6,
    draggable = true,
    seaFill,
    style,
    margin = { top: 4, right: 4, bottom: 4, left: 4 },
    svgRef = $bindable(null),
    children,
    ...others
  }: GlobeChartProps = $props();

  const options: ChartOptions = {
    chartName: 'GlobeChart',
    defaultTooltipEventType: 'item',
    validateTooltipEventTypes: ['item'],
    tooltipPayloadSearcher: (entries, index) => (entries && index ? (entries as never)[index] : undefined),
  };

  let radius = $state(100);
  // svelte-ignore state_referenced_locally
  const spin = new GlobeSpin(rotate, {
    radius: () => radius,
    speed: () => autoRotate,
    isStill: () => prefersReducedMotion.current,
  });
  let last: Rotation | undefined;
  $effect.pre(() => {
    // Only when the place changes, and not whenever the parent renders.
    const [longitude, latitude] = rotate;
    if (last && (last[0] !== longitude || last[1] !== latitude)) spin.turnTo(rotate);
    last = [longitude, latitude];
  });

  const geography = $derived(readGeography(ownGeography));
  const circles: MapSettings['circles'] = new SvelteSet();
  const grounds: MapSettings['grounds'] = new SvelteSet();
  setMapSettings({
    circles,
    grounds,
    get geography() {
      return geography;
    },
    projection: 'equirectangular',
    area: areas.world,
    globe: spin,
  });

  function listen(anchor: HTMLElement) {
    const wrapper = anchor.parentElement!;
    const observer = new ResizeObserver(() => (radius = Math.min(wrapper.clientWidth, wrapper.clientHeight) / 2));
    observer.observe(wrapper);
    const stop = draggable || autoRotate !== 0 ? spin.listen(wrapper) : undefined;
    return () => {
      observer.disconnect();
      stop?.();
    };
  }
</script>

<ChartRoot
  {...others}
  {options}
  {margin}
  style={{
    ...(draggable ? { cursor: spin.isHeld ? 'grabbing' : 'grab', touchAction: 'pan-y' } : {}),
    userSelect: 'none',
    ...style,
  }}
  footer={anchor}
  bind:svgRef
>
  <GlobeBall fill={seaFill} />
  {@render children?.()}
</ChartRoot>

{#snippet anchor()}<span {@attach listen} hidden></span>{/snippet}
