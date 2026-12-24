<!-- Not in Recharts. Not public: what travels along one line of MapLines. -->
<svelte:options namespace="svg" />

<script lang="ts" module>
  export type MapFlowKind = 'comet' | 'dots' | 'dashes';
  export type MapFlowDirection = 'forward' | 'back' | 'both';

  /** Pixels of the tail of a comet. */
  const TAIL = 150;
  /**
   * A stroke cannot fade along its way, so a comet is many strokes on top of each other, each shorter than the one
   * before. Their opacities are chosen so that the sum grows evenly, without a visible step.
   */
  const COUNT = 16;
  const getStrength = (i: number) => (i / COUNT) ** 1.6;
  const layers = Array.from({ length: COUNT }, (_, i) => ({
    share: 1 - i / COUNT,
    opacity: 1 - (1 - getStrength(i + 1)) / (1 - getStrength(i)),
  }));
  /** Dash and gap in pixels. A dash without length and with round ends is a dot. */
  const patterns = { dots: [0.01, 34], dashes: [9, 11] } as const;
</script>

<script lang="ts">
  import { untrack } from 'svelte';

  interface Props {
    d: string;
    stroke: string;
    strokeWidth: number;
    kind: MapFlowKind;
    direction: MapFlowDirection;
    /** Pixels per second. */
    speed: number;
    /** Milliseconds until it begins, when the line has been drawn. */
    delay: number;
    index: number;
  }
  let { d, stroke, strokeWidth, kind, direction, speed, delay, index }: Props = $props();

  const signs = $derived(direction === 'both' ? [1, -1] : [direction === 'back' ? -1 : 1]);
  const width = $derived(kind === 'dots' ? strokeWidth * 2 + 1 : strokeWidth + 0.5);

  /** The browser moves the dashes by itself. When the line changes, because the map moves, they stay on it. */
  function travel(group: SVGGElement, sign: number) {
    const animations: Animation[] = [];
    const paths = [...group.children] as SVGPathElement[];
    if (kind === 'comet') {
      const length = Math.max(paths[0]!.getTotalLength(), 1);
      const tail = Math.min(TAIL / length, 0.6);
      const duration = ((length * (1 + tail)) / speed) * 1000;
      paths.forEach((path, i) => {
        const own = tail * layers[i]!.share;
        path.setAttribute('stroke-dasharray', `${own} 3`);
        // All layers have their head at the same place. It goes on until the tail has arrived.
        const offsets = sign > 0 ? [own, own - 1 - tail] : [-1, tail];
        animations.push(
          path.animate(
            offsets.map((strokeDashoffset) => ({ strokeDashoffset })),
            // Not all at once: every line is at another place of its way.
            { duration, delay: -((index * 0.381966 + (sign < 0 ? 0.5 : 0)) % 1) * duration, iterations: Infinity },
          ),
        );
      });
    } else {
      const period = patterns[kind][0] + patterns[kind][1];
      // Those that come back fill the gaps between the others.
      const start = sign < 0 ? period / 2 : 0;
      animations.push(
        paths[0]!.animate([{ strokeDashoffset: start }, { strokeDashoffset: start - sign * period }], {
          duration: (period / speed) * 1000,
          iterations: Infinity,
        }),
      );
    }
    const entrance = group.animate({ opacity: [0, 1] }, { duration: 400, delay, fill: 'both' });
    // Nobody pays for what is out of sight.
    const observer = new IntersectionObserver(([entry]) => {
      for (const animation of animations)
        if (entry!.isIntersecting) animation.play();
        else animation.pause();
    });
    observer.observe(group.ownerSVGElement!);
    return () => {
      observer.disconnect();
      entrance.cancel();
      for (const animation of animations) animation.cancel();
    };
  }
</script>

{#key `${kind}/${speed}`}
  {#each signs as sign (sign)}
    <!-- Hidden until it moves: on the server, and for readers who prefer less motion. -->
    <g
      {@attach (group: SVGGElement) => untrack(() => travel(group, sign))}
      class="svelcharts-map-flow"
      opacity="0"
      fill="none"
      {stroke}
      stroke-width={width}
      stroke-linecap={kind === 'dots' ? 'round' : 'butt'}
      stroke-linejoin="round"
      pointer-events="none"
    >
      {#if kind === 'comet'}
        {#each layers as { share, opacity } (share)}
          <path {d} pathLength="1" stroke-opacity={opacity} />
        {/each}
      {:else}
        <path {d} stroke-dasharray={patterns[kind].join(' ')} />
      {/if}
    </g>
  {/each}
{/key}
