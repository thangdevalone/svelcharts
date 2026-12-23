<!-- The mascot as a real chart: its tail and neck are the bars, and its shape comes from a snippet. -->
<script lang="ts">
  import { Bar, BarChart, ResponsiveContainer, YAxis } from 'svelcharts';

  const colours = ['#00bfa5', '#ff4a1c', '#ffc01f', '#00bfa5', '#ff4a1c'];
  const first = [16, 29, 43, 60, 84];

  let values = $state.raw(first);
  let width = $state(1200);
  let look = $state({ x: 0.5, y: 0.1 });
  let head = $state<SVGGElement>();
  let box = $state<HTMLElement>();
  let dragged = $state(-1);

  const data = $derived(values.map((value, i) => ({ value, fill: colours[i] })));
  /** Room for the head, which is as wide as two bars, and for the feet. */
  const margin = $derived({ top: 4, left: 0, right: width / 6, bottom: (width / 6) * 0.17 });

  const setBar = (index: number, value: number) => {
    const next = Math.round(Math.max(index === 4 ? 45 : 6, Math.min(index === 4 ? 100 : 78, value)));
    values = values.map((old, i) => (i === index ? next : old));
  };
  const read = (event: PointerEvent) => {
    const { left, top, height } = box!.getBoundingClientRect();
    const floor = height - margin.bottom;
    return {
      index: Math.floor((event.clientX - left) / (width / 6)),
      value: (1 - (event.clientY - top - 4) / (floor - 4)) * 100,
    };
  };
  function grab(event: PointerEvent) {
    if (event.pointerType === 'touch') return; // a finger scrolls the page
    const { index } = read(event);
    if (index > 4) return;
    dragged = index;
    box!.setPointerCapture(event.pointerId);
    event.preventDefault();
  }
  function watch(event: PointerEvent) {
    if (dragged >= 0) setBar(dragged, read(event).value);
    const face = head?.getBoundingClientRect();
    if (!face) return;
    const [x, y] = [event.clientX - face.x - face.width / 2, event.clientY - face.y - face.height / 2];
    const distance = Math.hypot(x, y) || 1;
    look = { x: x / distance, y: y / distance };
  }
  /** From and to. Low enough at the end of the tail to leave the headline alone. */
  const limits = [
    [8, 34],
    [12, 38],
    [22, 48],
    [35, 72],
    [68, 98],
  ] as const;
  const shuffle = () => {
    values = limits.map(([from, to]) => Math.round(from + Math.random() * (to - from)));
  };
</script>

<svelte:window onpointermove={watch} onpointerup={() => (dragged = -1)} />

<div class="dino">
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div class="stage" bind:this={box} bind:clientWidth={width} onpointerdown={grab}>
    <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 1200, height: 600 }}>
      <BarChart {data} {margin} barCategoryGap={0} title="A dinosaur. Its tail is a bar chart.">
        <YAxis hide domain={[0, 100]} />
        <Bar dataKey="value" animationDuration={dragged >= 0 ? 0 : 700}>
          {#snippet shape({ x, y, width: w, height: h, index, fill })}
            {const floor = $derived(y + h)}
            {#if index === 2 || index === 4}
              <path
                fill="#17171c"
                d="M{x} {floor - 1}h{w * 0.62}a{w * 0.2} {w * 0.2} 0 0 1 {w * 0.2} {w * 0.17}H{x}z"
              />
            {/if}
            {#if index === 4}
              <path
                {fill}
                d="M{x} {floor}V{y + w * 0.12}a{w * 0.12} {w * 0.12} 0 0 1 {w * 0.12} {-w * 0.12}H{x + w * 1.5}a{w *
                  0.45} {w * 0.45} 0 0 1 {w * 0.45} {w * 0.45}V{y + w * 0.88}a{w * 0.12} {w * 0.12} 0 0 1 {-w *
                  0.12} {w * 0.12}H{x + w}V{floor}z"
              />
              <g bind:this={head}>
                {#each [0.72, 1.45] as at (at)}
                  <circle cx={x + w * at} cy={y + w * 0.44} r={w * 0.25} fill="#fff" />
                  <circle
                    cx={x + w * (at + look.x * 0.11)}
                    cy={y + w * (0.44 + look.y * 0.11)}
                    r={w * 0.13}
                    fill="#17171c"
                  />
                {/each}
              </g>
            {:else}
              <rect {x} {y} width={w + 0.5} height={h} {fill} />
            {/if}
            <text
              x={x + w / 2}
              y={floor - w * 0.14}
              text-anchor="middle"
              fill="#17171c"
              font-size={w * 0.2}
              font-weight="750"
            >
              {values[index]}
            </text>
          {/snippet}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  </div>
  <div class="note">
    <p>This is a <code>BarChart</code>. <span>Pull its tail.</span></p>
    <button type="button" onclick={shuffle}>New data</button>
  </div>
</div>

<style>
  .dino {
    position: relative;
  }
  .stage {
    height: 100%;
    cursor: ns-resize;
    user-select: none;
  }
  .note {
    position: absolute;
    right: 0;
    bottom: 5.5%;
    width: calc(100% / 6 - 1.25rem);
  }
  p {
    margin: 0 0 0.75rem;
    color: var(--ink);
    font-weight: 600;
    line-height: 1.35;
  }
  code {
    padding: 0;
    border: 0;
    background: none;
  }
  button {
    padding: 0.5rem 0.9rem;
    border: 2px solid var(--ink);
    border-radius: 99px;
    color: var(--ink);
    background: none;
    font: inherit;
    font-weight: 700;
    cursor: pointer;
  }
  button:hover {
    color: #fff;
    background: var(--ink);
  }
  @media (max-width: 1100px) {
    .note {
      position: static;
      display: flex;
      align-items: center;
      gap: 1rem;
      width: auto;
      padding-block: 1rem;
    }
    p {
      margin: 0;
    }
  }
  /* Bars can be pulled with a mouse only. */
  @media (hover: none) {
    span {
      display: none;
    }
  }
</style>
