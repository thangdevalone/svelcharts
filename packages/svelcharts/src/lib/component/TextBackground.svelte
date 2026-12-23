<!-- Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/component/Text.tsx (the background). Not public. -->
<svelte:options namespace="svg" />

<script lang="ts">
  import type { TextAnchor } from '../core/component/Text.js';
  import {
    getTextBackgroundRect,
    getTextPathBackgroundGeometry,
    type TextBox,
    type TextPathMetrics,
  } from '../core/component/textBackground.js';
  import { getLabelBackgroundZIndex } from '../core/zIndex/labelBackgroundZIndex.js';
  import { findChart } from '../state/ChartState.svelte.js';
  import { useView } from '../state/register.svelte.js';
  import { toStyleString } from '../core/util/style.js';
  import { toSvgAttributes } from '../core/util/svgAttributes.js';
  import { getPageBackground } from '../theme/looks.js';
  import { getLabelLayer } from './labelContext.js';
  import type { TextBackgroundProps } from './Text.svelte';

  interface Props {
    settings: TextBackgroundProps;
    text: SVGTextElement | null;
    /** Everything that the size of the text depends on. */
    content: unknown;
    transform?: string;
    /** For text along a path. */
    path?: { element: SVGPathElement | null; d: string; textAnchor: TextAnchor; startOffset: number };
  }
  let { settings, text, content, transform, path }: Props = $props();

  const chart = findChart();
  let box = $state<TextBox>();
  let metrics = $state<TextPathMetrics>();

  // The size comes from the text as it was drawn, so that font, lines and anchor are those of the text.
  $effect(() => {
    void [content, chart?.font];
    if (!text) return;
    if (path) {
      if (!path.element) return;
      metrics = {
        pathLength: path.element.getTotalLength(),
        textLength: text.getComputedTextLength(),
        textHeight: Number.parseFloat(getComputedStyle(text).fontSize) || text.getBBox().height,
        startOffset: path.startOffset,
      };
    } else {
      const { x, y, width, height } = text.getBBox();
      if (box?.x !== x || box.y !== y || box.width !== width || box.height !== height) box = { x, y, width, height };
    }
  });

  const color = $derived(
    (settings.fill as string | undefined) ?? getPageBackground(chart?.theme) ?? (chart?.isThemed ? undefined : '#fff'),
  );
  const { padding, zIndex: _, class: className, style, fill: __, ...others } = $derived(settings);
  const rect = $derived(box && getTextBackgroundRect(box, padding));
  const stripe = $derived(metrics && path && getTextPathBackgroundGeometry(metrics, padding, path.textAnchor));
  const css = $derived(typeof style === 'object' ? toStyleString(style) : style);
  const { fillOpacity, stroke, strokeOpacity, strokeWidth, ...stripeProps } = $derived(others);
  const outline = $derived(stroke && stroke !== 'none' ? Math.max(0, Number.parseFloat(String(strokeWidth ?? 1))) : 0);

  const layer = getLabelLayer();
  if (layer) {
    // Labels of the lowest layer have none below, so theirs is made.
    const zIndex = () => getLabelBackgroundZIndex(layer.zIndex(), settings) ?? layer.zIndex() - 0.5;
    useView(layer.owner, zIndex, background);
  }
</script>

{#if !layer}{@render background()}{/if}

{#snippet band(width: number, color: string | undefined, opacity: number | string | undefined, name: string)}
  <path
    {...toSvgAttributes(stripeProps)}
    class={['recharts-text-background', name, className]}
    style={css}
    d={path?.d}
    fill="none"
    stroke={color}
    stroke-opacity={opacity}
    stroke-width={width}
    stroke-linecap="round"
    stroke-dasharray="{stripe?.length}px {metrics?.pathLength}px"
    stroke-dashoffset="{-(stripe?.start ?? 0)}px"
  />
{/snippet}

{#snippet background()}
  {#if stripe}
    {#if outline}
      {@render band(
        stripe.strokeWidth + 2 * outline,
        String(stroke),
        strokeOpacity as string,
        'recharts-text-path-background-outline',
      )}
    {/if}
    {@render band(stripe.strokeWidth, color, fillOpacity as string, 'recharts-text-path-background')}
  {:else if rect}
    <rect
      rx="4"
      {...toSvgAttributes(others)}
      class={['recharts-text-background', className]}
      style={css}
      fill={color}
      {transform}
      x={rect.x}
      y={rect.y}
      width={rect.width}
      height={rect.height}
    />
  {/if}
{/snippet}
