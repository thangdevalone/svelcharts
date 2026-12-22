<!--
  Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/cartesian/CartesianAxis.tsx. Not public: XAxis and YAxis use it.
-->
<svelte:options namespace="svg" />

<script lang="ts">
  import type { Snippet } from 'svelte';
  import Label, { toLabelProps } from '../component/Label.svelte';
  import { setLabelBox } from '../component/labelContext.js';
  import Text, { type TextProps } from '../component/Text.svelte';
  import { getTickLineCoord, getTickTextAnchor, getTickVerticalAnchor } from '../core/cartesian/CartesianAxis.js';
  import { isValidTextAnchor } from '../core/component/Text.js';
  import type { XAxisSettings, YAxisSettings } from '../core/state/cartesianAxisSlice.js';
  import { svgPropertiesNoEvents } from '../core/util/svgPropertiesNoEvents.js';
  import { toStyleString } from '../core/util/style.js';
  import { toSvgAttributes } from '../core/util/svgAttributes.js';
  import { getXAxisSize, getYAxisSize } from '../core/state/selectors/axisSelectors.js';
  import { DefaultZIndexes } from '../core/zIndex/DefaultZIndexes.js';
  import type { AxisPipeline } from '../state/AxisPipeline.svelte.js';
  import type { ChartState } from '../state/ChartState.svelte.js';
  import { useView } from '../state/register.svelte.js';
  import type { AxisTickContentProps, CartesianAxisProps } from './axisTypes.js';

  interface Props extends CartesianAxisProps {
    chart: ChartState;
    axis: AxisPipeline;
    owner: string;
    zIndex: number;
    /** Passed to the text of every tick. */
    tickTextProps?: TextProps;
    labelElement?: SVGTextElement | null;
    /** Called with the labels after they were drawn. */
    onlabels?: (labels: SVGGElement) => void;
  }
  let {
    chart,
    axis,
    owner,
    zIndex,
    tickTextProps,
    onlabels,
    tick = true,
    tickLine = true,
    axisLine = true,
    tickSize = 6,
    tickMargin = 2,
    stroke = '#666',
    strokeWidth,
    strokeOpacity,
    strokeDasharray,
    class: className,
    style,
    hide = false,
    label,
    labelElement = $bindable(null),
    children,
    ...others
  }: Props = $props();

  // svelte-ignore state_referenced_locally
  useView(owner, () => zIndex, lines);
  // svelte-ignore state_referenced_locally
  useView(owner, () => DefaultZIndexes.label, labels);

  const orientation = $derived(axis.settings.orientation);
  const mirror = $derived(axis.settings.mirror);
  const size = $derived(
    axis.kind === 'xAxis'
      ? getXAxisSize(chart.offset, axis.settings as XAxisSettings)
      : getYAxisSize(chart.offset, axis.settings as YAxisSettings),
  );
  const isShown = $derived(!hide && !chart.mainChart && size.width > 0 && size.height > 0);

  setLabelBox(() => (isShown ? { ...axis.position, width: size.width, height: size.height } : undefined));
  const labelProps = $derived(toLabelProps(label));

  const own = $derived(svgPropertiesNoEvents(others) as Record<string, unknown>);
  const strokes = $derived({ stroke, strokeWidth, strokeOpacity, strokeDasharray });

  const axisLineAttributes = $derived.by(() => {
    const { x, y } = axis.position;
    const { width, height } = size;
    const isHorizontal = orientation === 'top' || orientation === 'bottom';
    const atEnd = isHorizontal ? (orientation === 'top') !== mirror : (orientation === 'left') !== mirror;
    const line = isHorizontal
      ? { x1: x, y1: y + Number(atEnd) * height, x2: x + width, y2: y + Number(atEnd) * height }
      : { x1: x + Number(atEnd) * width, y1: y, x2: x + Number(atEnd) * width, y2: y + height };
    return toSvgAttributes({ ...own, ...strokes, ...objectOrNothing(axisLine), fill: 'none', ...line });
  });

  const tickLineAttributes = $derived(
    toSvgAttributes({ ...own, ...strokes, fill: 'none', ...objectOrNothing(tickLine) }),
  );

  const ticks = $derived(
    axis.shownTicks.map((entry) => ({
      entry,
      ...getTickLineCoord(
        entry,
        axis.position.x,
        axis.position.y,
        size.width,
        size.height,
        orientation,
        tickSize,
        mirror,
        tickMargin,
      ),
    })),
  );

  const textProps = $derived.by(() => {
    const textAnchor = own.textAnchor as string | undefined;
    const { angle = tickTextProps?.angle ?? 0 } = others;
    return {
      verticalAnchor: getTickVerticalAnchor(orientation, mirror),
      ...own,
      textAnchor: isValidTextAnchor(textAnchor) ? textAnchor : getTickTextAnchor(orientation, mirror),
      stroke: 'none',
      fill: stroke,
      width: size.width,
      ...tickTextProps,
      angle,
      ...(typeof tick === 'object' ? tick : undefined),
    } as TextProps;
  });

  const tickSnippet = $derived(typeof tick === 'function' ? (tick as Snippet<[AxisTickContentProps]>) : undefined);
  const { tickFormatter, unit = '' } = $derived(others);

  let labelsElement = $state<SVGGElement | null>(null);
  $effect(() => {
    // Reading the ticks makes this run again when they change.
    if (chart.live && labelsElement && axis.shownTicks.length > 0) readFont(labelsElement);
  });
  $effect(() => {
    if (chart.live && labelsElement && ticks) onlabels?.(labelsElement);
  });

  function readFont(element: Element) {
    const label = element.querySelector('text');
    if (!label) return;
    const { fontFamily, fontSize, fontStyle, fontWeight, letterSpacing, textTransform } = getComputedStyle(label);
    const font = { fontFamily, fontSize, fontStyle, fontWeight, letterSpacing, textTransform };
    if (JSON.stringify(font) !== JSON.stringify(axis.tickFont)) axis.tickFont = font;
  }

  function objectOrNothing(option: unknown): Record<string, unknown> | undefined {
    if (typeof option !== 'object' || option === null) return undefined;
    return option as Record<string, unknown>;
  }
  const classOf = (option: unknown) => (option as { class?: string } | undefined)?.class;

  /** Handlers on the axis receive the tick, its index and the event, in the order that Recharts uses. */
  function tickEvents(entry: unknown, index: number) {
    const handlers: Record<string, unknown> = {};
    for (const [name, handler] of Object.entries(others)) {
      if (name.startsWith('on') && typeof handler === 'function') {
        handlers[name] = (event: Event) => (handler as (...args: unknown[]) => void)(entry, index, event);
      }
    }
    return handlers;
  }
</script>

{#if labelProps}<Label {...labelProps} bind:ref={labelElement} />{/if}
{@render children?.()}

{#snippet lines()}
  {#if isShown}
    <g class={['recharts-layer recharts-cartesian-axis', `recharts-${axis.kind} ${axis.kind}`, className]}>
      {#if axisLine}
        <line {...axisLineAttributes} class={['recharts-cartesian-axis-line', classOf(axisLine)]} />
      {/if}
      <g class="recharts-cartesian-axis-ticks recharts-{axis.kind}-ticks">
        {#if tickLine && ticks.length > 0}
          <g class="recharts-cartesian-axis-tick-lines recharts-{axis.kind}-tick-lines">
            {#each ticks as { line }, i (i)}
              <g class="recharts-layer recharts-cartesian-axis-tick">
                <line
                  {...tickLineAttributes}
                  class={['recharts-cartesian-axis-tick-line', classOf(tickLine)]}
                  x1={line.x1}
                  y1={line.y1}
                  x2={line.x2}
                  y2={line.y2}
                />
              </g>
            {/each}
          </g>
        {/if}
      </g>
    </g>
  {/if}
{/snippet}

{#snippet labels()}
  {#if isShown && tick && ticks.length > 0}
    <g
      bind:this={labelsElement}
      class="recharts-cartesian-axis-tick-labels recharts-{axis.kind}-tick-labels"
      style={toStyleString(style)}
    >
      {#each ticks as { entry, tick: { x, y } }, i (i)}
        <g class="recharts-layer recharts-cartesian-axis-tick-label" {...tickEvents(entry, i)}>
          {#if tickSnippet}
            {@render tickSnippet({
              ...textProps,
              class: 'recharts-cartesian-axis-tick-value',
              value: `${tickFormatter ? tickFormatter(entry.value, i) : entry.value}${unit}`,
              x,
              y,
              index: i,
              payload: entry,
              visibleTicksCount: ticks.length,
              tickFormatter,
            })}
          {:else}
            <Text
              {...textProps}
              class={['recharts-cartesian-axis-tick-value', classOf(tick)]}
              value="{tickFormatter ? tickFormatter(entry.value, i) : entry.value}{unit}"
              {x}
              {y}
            />
          {/if}
        </g>
      {/each}
    </g>
  {/if}
{/snippet}
