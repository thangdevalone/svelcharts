<!-- A line that gets new points in every frame, and the number of frames that it reaches. -->
<script lang="ts">
  import { onMount } from 'svelte';
  import { Area, AreaChart, CartesianGrid, ResponsiveContainer, XAxis, YAxis } from 'svelcharts';

  const count = 2000;
  const perFrame = 6;
  const wave = (i: number) =>
    50 + 22 * Math.sin(i / 140) + 11 * Math.sin(i / 37 + 1) + 5 * Math.sin(i / 9) + 3 * Math.sin(i * 12.9898);

  let first = 0;
  let data = $state.raw(Array.from({ length: count }, (_, i) => ({ i, load: wave(i) })));
  let isRunning = $state(false);
  let frames = $state(0);
  let element: HTMLElement;

  $effect(() => {
    if (!isRunning) return;
    let frame = 0;
    let drawn = 0;
    let since = performance.now();
    const next = (now: number) => {
      first += perFrame;
      const added = Array.from({ length: perFrame }, (_, k) => first + count - perFrame + k);
      data = [...data.slice(perFrame), ...added.map((i) => ({ i, load: wave(i) }))];
      drawn++;
      if (now - since > 500) {
        frames = Math.round((drawn * 1000) / (now - since));
        drawn = 0;
        since = now;
      }
      frame = requestAnimationFrame(next);
    };
    frame = requestAnimationFrame(next);
    return () => cancelAnimationFrame(frame);
  });

  onMount(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // Runs only while somebody can see it, and stays off once it was paused.
    let isPaused = false;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry!.isIntersecting) {
        isPaused = !isRunning && frames > 0;
        isRunning = false;
      } else if (!isPaused) isRunning = true;
    });
    observer.observe(element);
    return () => observer.disconnect();
  });
</script>

<div class="live" bind:this={element}>
  <div class="head">
    <p>
      <strong>{count.toLocaleString('en')} points</strong>, moved and drawn again in every frame.
    </p>
    <p class="frames" aria-hidden="true">
      {#if frames > 0}<strong>{frames}</strong> frames per second{/if}
    </p>
    <button type="button" onclick={() => (isRunning = !isRunning)}>{isRunning ? 'Pause' : 'Start'}</button>
  </div>
  <ResponsiveContainer width="100%" height={260} initialDimension={{ width: 1080, height: 260 }}>
    <AreaChart {data} margin={{ top: 8, right: 0, bottom: 0, left: 0 }} title="A live signal">
      <CartesianGrid vertical={false} stroke="#ffffff1c" />
      <XAxis dataKey="i" hide />
      <YAxis hide domain={[0, 100]} />
      <Area
        dataKey="load"
        stroke="#ff6a2b"
        strokeWidth={2}
        fill="#ff4a0f"
        fillOpacity={0.25}
        dot={false}
        isAnimationActive={false}
      />
    </AreaChart>
  </ResponsiveContainer>
</div>

<style>
  .live {
    overflow: hidden;
    margin-bottom: 3.5rem;
    border: 1px solid #ffffff1f;
    border-radius: 18px;
    background: #181b23;
  }
  .head {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem 1.5rem;
    padding: 1.1rem 1.4rem;
  }
  p {
    margin: 0;
    color: #b4b8c4;
  }
  strong {
    color: #fff;
  }
  .frames {
    min-width: 12rem;
    margin-left: auto;
    text-align: right;
    font-variant-numeric: tabular-nums;
  }
  .frames strong {
    color: #ffd23f;
    font-size: 1.35rem;
  }
  button {
    width: 5rem;
    padding: 0.4rem 0;
    border: 1px solid #ffffff2e;
    border-radius: 8px;
    color: #fff;
    background: none;
    font: inherit;
    font-weight: 600;
    cursor: pointer;
  }
  button:hover {
    background: #ffffff14;
  }
  @media (max-width: 600px) {
    .frames {
      margin-left: 0;
      text-align: left;
    }
  }
</style>
