<!-- svelcharts and Recharts draw the same chart, slowly enough to watch, and all other measurements below. -->
<script lang="ts">
  import { onMount } from 'svelte';
  import type { Bench } from '#lib/bench.server.js';

  let { bench }: { bench: Bench } = $props();

  /** Nobody can see 28 milliseconds. */
  const slower = 10;
  const { ours, theirs, times } = $derived(bench.race);
  /** Milliseconds since the start. At the end from the beginning, for readers without JavaScript or motion. */
  let time = $state(Infinity);
  let frame = 0;

  const lanes = $derived([
    { name: 'svelcharts', isOurs: true, isDone: time >= ours, passed: Math.min(time, ours) },
    { name: 'Recharts', isOurs: false, isDone: time >= theirs, passed: Math.min(time, theirs) },
  ]);

  function start() {
    cancelAnimationFrame(frame);
    let begin: number | undefined;
    time = 0;
    const step = (now: number) => {
      begin ??= now;
      time = (now - begin) / slower;
      if (time < theirs) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  }

  onMount(() => () => cancelAnimationFrame(frame));

  function startInView(element: HTMLElement) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry!.isIntersecting) return;
        observer.disconnect();
        start();
      },
      { threshold: 0.6 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }
</script>

<div class="race" {@attach startInView}>
  <p class="times"><strong>{times}<span>×</span></strong> faster with 10,000 points</p>
  <div class="lanes">
    {#each lanes as { name, isOurs, isDone, passed } (name)}
      <div class={['lane', { ours: isOurs, done: isDone }]}>
        <span class="name">{name}</span>
        <span class="track"><i style:width="{(passed / theirs) * 100}%"></i></span>
        <span class="ms">{Math.round(passed)} ms</span>
      </div>
    {/each}
    <p class="note">
      A line chart with 10,000 points, {slower} times slower than in reality.
      <button type="button" onclick={start}>Play again</button>
    </p>
  </div>
</div>

<div class="tests">
  {#each [bench.groups.slice(0, 1), bench.groups.slice(1)] as groups, i (i)}
    <table>
      <thead>
        <tr>
          <th scope="col"><span class="hidden">Test</span></th>
          <th scope="col" class="bar"><span class="hidden">Share of what Recharts needs</span></th>
          <th scope="col">svelcharts</th>
          <th scope="col">Recharts</th>
          <th scope="col"><span class="hidden">Difference</span></th>
        </tr>
      </thead>
      {#each groups as { title, note, tests } (title)}
        <tbody>
          <tr class="group"><th colspan="5" scope="rowgroup">{title} <span>{note}</span></th></tr>
          {#each tests as test (test.name)}
            <tr>
              <th scope="row">{test.name}</th>
              <td class="bar"><i style:width="{Math.min(test.share, 1) * 100}%"></i></td>
              <td class="value">{test.ours}</td>
              <td class="value theirs">{test.theirs}</td>
              <td class="factor">{test.times > 1 ? `${test.times}×` : 'same'}</td>
            </tr>
          {/each}
        </tbody>
      {/each}
    </table>
  {/each}
</div>

<style>
  .race {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    align-items: center;
    gap: 1.5rem 4rem;
    margin-bottom: 3rem;
  }
  p {
    margin: 0;
  }
  .times {
    max-width: 17rem;
    color: var(--ink);
    font-size: 1.15rem;
    font-weight: 600;
    letter-spacing: -0.02em;
  }
  .times strong {
    display: block;
    color: var(--chart-1);
    font-size: clamp(5.5rem, 12vw, 9.5rem);
    font-weight: 700;
    line-height: 0.85;
    letter-spacing: -0.045em;
    margin-bottom: 1rem;
  }
  .times span {
    font-size: 0.6em;
    margin-left: 0.06em;
  }
  .lanes {
    display: grid;
    gap: 0.9rem;
  }
  .lane {
    display: grid;
    grid-template-columns: 6rem minmax(0, 1fr) 5rem;
    align-items: center;
    gap: 1rem;
    color: var(--text);
    font-size: 1.05rem;
    font-weight: 500;
  }
  .ours {
    color: var(--ink);
    font-weight: 650;
  }
  .track {
    height: 3.25rem;
    border-radius: 10px;
    background: color-mix(in oklab, var(--chart-1) 7%, var(--page));
    overflow: hidden;
  }
  i {
    display: block;
    height: 100%;
    background: color-mix(in oklab, var(--chart-1) 32%, var(--page));
  }
  .track i {
    border-radius: 10px;
  }
  .ours i,
  .bar i {
    background: var(--chart-1);
  }
  .ms {
    font-size: 1.35rem;
    font-weight: 650;
    font-variant-numeric: tabular-nums;
    letter-spacing: -0.02em;
    white-space: nowrap;
    opacity: 0.55;
  }
  .done .ms {
    opacity: 1;
  }
  .note {
    margin-left: 7rem;
    color: var(--muted);
    font-size: 0.93rem;
  }
  button {
    padding: 0;
    border: 0;
    color: var(--accent);
    background: none;
    font: inherit;
    text-decoration: underline;
    text-underline-offset: 2px;
    cursor: pointer;
  }

  .tests {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0 3.5rem;
  }
  table {
    display: table;
    width: 100%;
    margin: 0;
    align-self: start;
    border-collapse: collapse;
    font-size: 0.95rem;
    font-variant-numeric: tabular-nums;
  }
  th,
  td {
    padding: 0.5rem 0;
    border: 0;
    border-bottom: 1px solid var(--line);
    background: none;
    color: var(--text);
    font-weight: 400;
    text-align: left;
    vertical-align: middle;
  }
  thead th {
    padding-block: 0 0.25rem;
    border: 0;
    color: var(--muted);
    font-size: 0.8rem;
  }
  thead th:nth-child(n + 3),
  .value,
  .factor {
    padding-left: 1rem;
    text-align: right;
    white-space: nowrap;
  }
  .group th {
    padding-top: 1.1rem;
    color: var(--ink);
    font-weight: 650;
  }
  tbody:nth-of-type(1) .group th {
    padding-top: 0.25rem;
  }
  .group span {
    margin-left: 0.35rem;
    color: var(--muted);
    font-size: 0.85rem;
    font-weight: 400;
  }
  .bar {
    width: 24%;
    padding-left: 1rem;
  }
  td.bar i {
    height: 0.6rem;
    border-radius: 3px;
  }
  /* The whole width is what Recharts needs. */
  td.bar {
    background: linear-gradient(
        color-mix(in oklab, var(--chart-1) 24%, var(--page)),
        color-mix(in oklab, var(--chart-1) 24%, var(--page))
      )
      right center / calc(100% - 1rem) 0.6rem no-repeat;
  }
  .value {
    color: var(--ink);
    font-weight: 600;
  }
  .theirs {
    color: var(--muted);
    font-weight: 400;
  }
  .factor {
    min-width: 3rem;
    color: var(--ink);
    font-weight: 650;
  }
  .hidden {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }
  @media (max-width: 1000px) {
    .tests {
      grid-template-columns: minmax(0, 1fr);
      gap: 1.5rem;
    }
    .race {
      grid-template-columns: minmax(0, 1fr);
    }
  }
  @media (max-width: 560px) {
    .lane {
      grid-template-columns: minmax(0, 1fr) auto;
      gap: 0.35rem 1rem;
    }
    .track {
      grid-row: 2;
      grid-column: 1 / -1;
      height: 2.5rem;
    }
    .note {
      margin: 0;
    }
    table {
      font-size: 0.88rem;
    }
    .bar {
      display: none;
    }
    thead th:nth-child(n + 3),
    .value,
    .factor {
      padding-left: 0.6rem;
    }
    .factor {
      min-width: 2.5rem;
    }
  }
</style>
