<!-- Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/component/Text.tsx. Text along a path is not a part of it. -->
<svelte:options namespace="svg" />

<script lang="ts" module>
  import type { TextAnchor, TextHaloProps, TextVerticalAnchor } from '../core/component/Text.js';
  import type { SvgProps } from '../types.js';

  export type { TextAnchor, TextVerticalAnchor };
  /** What is behind a text: attributes of a `<rect>`, which gets its place and size from the text. */
  export interface TextBackgroundProps extends Omit<
    SvgProps<SVGRectElement>,
    'x' | 'y' | 'width' | 'height' | 'ref' | 'children' | 'transform'
  > {
    /** Space around the text in pixels. Defaults to 4 at the sides, and 2 above and below. */
    padding?: number | { x?: number; y?: number };
    /** Layer of the background of a label. Defaults to 100 below the label. */
    zIndex?: number;
  }
  export interface TextProps extends Omit<SvgProps<SVGTextElement>, 'children' | 'textAnchor'> {
    /** What to write. */
    value?: string | number | boolean | null;
    x?: number | string;
    y?: number | string;
    dx?: number | string;
    dy?: number | string;
    /** Rotation in degrees around x and y. */
    angle?: number;
    /** Breaks the text into lines that are no wider than this. */
    width?: number | string;
    /** Cuts the text off with an ellipsis after so many lines. */
    maxLines?: number;
    /** Allows breaks within words. */
    breakAll?: boolean;
    scaleToFit?: boolean;
    lineHeight?: number | string;
    capHeight?: number | string;
    textAnchor?: TextAnchor;
    verticalAnchor?: TextVerticalAnchor;
    /** An outline in the colour of the background, which keeps text readable on top of lines. */
    halo?: boolean | TextHaloProps;
    /** A box behind the text, `true` for one in the colour of the page. It appears once the browser has drawn the text. */
    background?: boolean | TextBackgroundProps;
    ref?: SVGTextElement | null;
  }
</script>

<script lang="ts">
  import { onMount } from 'svelte';
  import { getWordsByLines, resolveHaloSettings } from '../core/component/Text.js';
  import { getEffectivePageBackground } from '../core/theme/pageBackground.js';
  import { cssStylesToSvgStyles } from '../core/theme/cssStylesToSvgStyles.js';
  import { isNumber } from '../core/util/DataUtils.js';
  import { isWellBehavedNumber } from '../core/util/isWellBehavedNumber.js';
  import { reduceCSSCalc } from '../core/util/ReduceCSSCalc.js';
  import { toStyleString, type StyleObject } from '../core/util/style.js';
  import { toSvgAttributes } from '../core/util/svgAttributes.js';
  import { findChart } from '../state/ChartState.svelte.js';
  import { getTypography } from '../theme/looks.js';
  import TextBackground from './TextBackground.svelte';

  let {
    value,
    x: xProp = 0,
    y: yProp = 0,
    dx,
    dy,
    angle = 0,
    width,
    maxLines,
    breakAll = false,
    scaleToFit = false,
    lineHeight = '1em',
    capHeight = '0.71em',
    textAnchor = 'start',
    verticalAnchor = 'end',
    halo,
    background,
    fill,
    style,
    class: className,
    ref = $bindable(null),
    ...others
  }: TextProps = $props();

  // Text cannot be measured on the server. The first render in the browser has to match it, so it does not break lines
  // either.
  const chart = findChart();
  let isMounted = $state(false);
  onMount(() => {
    isMounted = true;
  });
  const canMeasure = $derived(chart ? chart.live : isMounted);

  const x = $derived(Number(xProp) + (isNumber(dx) ? dx : 0));
  const y = $derived(Number(yProp) + (isNumber(dy) ? dy : 0));

  const svgStyle: StyleObject = $derived(
    cssStylesToSvgStyles({
      ...(chart?.isThemed ? undefined : { fill: '#808080' }),
      ...getTypography(chart?.theme, others),
      ...(fill === undefined ? undefined : { fill }),
      ...(typeof style === 'object' ? style : undefined),
    }) as StyleObject,
  );
  const lines = $derived.by(() => {
    const breaks = canMeasure ? { width, maxLines, scaleToFit } : {};
    return getWordsByLines({ breakAll, children: value, style: svgStyle, ...breaks });
  });

  const startDy = $derived.by(() => {
    if (verticalAnchor === 'start') return reduceCSSCalc(`calc(${capHeight})`);
    if (verticalAnchor === 'middle') {
      return reduceCSSCalc(`calc(${(lines.length - 1) / 2} * -${lineHeight} + (${capHeight} / 2))`);
    }
    return reduceCSSCalc(`calc(${lines.length - 1} * -${lineHeight})`);
  });

  const transform = $derived.by(() => {
    const parts: string[] = [];
    const lineWidth = lines[0]?.width;
    if (scaleToFit && lines[0]) parts.push(`scale(${isNumber(width) && isNumber(lineWidth) ? width / lineWidth : 1})`);
    if (angle) parts.push(`rotate(${angle}, ${x}, ${y})`);
    return parts.join(' ') || undefined;
  });

  const haloAttributes = $derived.by(() => {
    const settings = resolveHaloSettings(halo);
    return (
      settings && {
        stroke: settings.stroke ?? (getEffectivePageBackground(chart?.theme as never) || '#fff'),
        'stroke-width': settings.strokeWidth ?? 3,
        'stroke-linejoin': settings.strokeLinejoin ?? 'round',
        'stroke-opacity': settings.strokeOpacity,
        'paint-order': 'stroke fill',
      }
    );
  });

  const attributes = $derived(toSvgAttributes(others));
  const css = $derived((toStyleString(svgStyle) ?? '') + (typeof style === 'string' ? style : ''));
</script>

{#if isWellBehavedNumber(x) && isWellBehavedNumber(y) && lines.length > 0}
  {#if background}
    <TextBackground
      settings={background === true ? {} : background}
      text={ref}
      content={[lines, css, x, y, startDy, lineHeight, textAnchor, attributes]}
      {transform}
    />
  {/if}
  <text
    bind:this={ref}
    {transform}
    {...attributes}
    {...haloAttributes}
    style={css}
    {x}
    {y}
    class={['recharts-text', className]}
    text-anchor={textAnchor}
  >
    {#each lines as line, i (i)}
      <tspan {x} dy={i === 0 ? startDy : lineHeight}>{line.words.join(breakAll ? '' : ' ')}</tspan>
    {/each}
  </text>
{/if}
