<!-- Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/component/Label.tsx (the polar parts). Not public. -->
<svelte:options namespace="svg" />

<script lang="ts">
  import { isValidTextAnchor } from '../core/component/Text.js';
  import { resolveBackgroundPadding } from '../core/component/textBackground.js';
  import {
    getAttrsOfPolarLabel,
    getRadialLabelPath,
    isPolarViewBox,
    isRadialLabelPosition,
  } from '../core/polar/polarLabel.js';
  import { cssStylesToSvgStyles } from '../core/theme/cssStylesToSvgStyles.js';
  import { isNullish } from '../core/util/DataUtils.js';
  import { toStyleString, type StyleObject } from '../core/util/style.js';
  import { toSvgAttributes } from '../core/util/svgAttributes.js';
  import { findChart } from '../state/ChartState.svelte.js';
  import { getTypography } from '../theme/looks.js';
  import LabelText, { type LabelTextProps } from './LabelText.svelte';
  import Text from './Text.svelte';
  import TextBackground from './TextBackground.svelte';

  let { ref = $bindable(null), ...props }: LabelTextProps = $props();

  const uid = $props.id();
  const {
    viewBox,
    parentViewBox,
    position = 'middle',
    offset = 5,
    value,
    formatter,
    content,
    index,
    textBreakAll = false,
    class: className,
    style,
    fill,
    textAnchor,
    background,
    ...others
  } = $derived(props);

  const box = $derived(isPolarViewBox(viewBox) ? viewBox : undefined);
  const text = $derived(formatter ? formatter(value) : value);
  const anchor = $derived(isValidTextAnchor(textAnchor) ? textAnchor : undefined);
  const settings = $derived(background === true ? {} : background || undefined);
  const padding = $derived(settings ? resolveBackgroundPadding(settings.padding).x : 0);
  const path = $derived(
    box && isRadialLabelPosition(position) ? getRadialLabelPath(position, offset, box, padding) : undefined,
  );
  let pathElement = $state<SVGPathElement | null>(null);
  const place = $derived(box && !path ? getAttrsOfPolarLabel(box, offset, position) : undefined);
  const chart = findChart();
  const color = $derived(
    fill ??
      chart?.theme?.typography?.fill ??
      chart?.theme?.typography?.color ??
      (chart?.isThemed ? undefined : '#808080'),
  );
  const typography = $derived(getTypography(chart?.theme, others));
  const css = $derived(
    typeof style === 'string'
      ? `${toStyleString({ ...typography, fill: color } as StyleObject)};${style}`
      : toStyleString(
          cssStylesToSvgStyles({
            ...typography,
            fill: color,
            ...(style as object | undefined),
          } as never) as StyleObject,
        ),
  );
</script>

{#if !box}
  <LabelText {...props} bind:ref />
{:else if content}
  {@render content({
    x: place?.x ?? box.cx,
    y: place?.y ?? box.cy,
    ...others,
    fill,
    style,
    textAnchor,
    class: className,
    background,
    value,
    position,
    offset,
    viewBox: box as typeof viewBox & {},
    parentViewBox,
    index,
  })}
{:else if isNullish(value)}
  <!-- Nothing to write. -->
{:else if place}
  <Text
    {...others}
    {fill}
    {style}
    {background}
    bind:ref
    class={['recharts-label', className]}
    x={place.x}
    y={place.y}
    textAnchor={anchor ?? place.textAnchor}
    verticalAnchor={place.verticalAnchor}
    breakAll={textBreakAll}
    value={text}
  />
{:else}
  <defs><path bind:this={pathElement} id="{uid}-path" d={path} /></defs>
  {#if settings}
    <TextBackground
      {settings}
      text={ref}
      content={[text, css, others]}
      path={{ element: pathElement, d: path!, textAnchor: anchor ?? 'start', startOffset: padding }}
    />
  {/if}
  <text
    bind:this={ref}
    {...toSvgAttributes(others)}
    class={['recharts-text recharts-radial-bar-label', className]}
    style={css}
    text-anchor={anchor ?? 'start'}
    dominant-baseline="central"
  >
    <textPath href="#{uid}-path" startOffset={padding || undefined}>{text}</textPath>
  </text>
{/if}
