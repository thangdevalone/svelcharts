<!-- svelcharts and Recharts draw the same chart, slowly enough to watch, and all other measurements below. -->
<script lang="ts">
  import { onMount } from 'svelte';
  import { github } from '#lib/links.js';
  import type { Bench } from '#lib/bench.server.js';

  let { bench }: { bench: Bench } = $props();

  /** Nobody can see 28 milliseconds. */
  const slower = 10;
  const { ours, theirs, times } = $derived(bench.race);
  /** Recharts is what people come from. The others are what they can choose from in Svelte. */
  let isSvelte = $state(false);
  const slowest = $derived(isSvelte ? bench.rivals.at(-1)!.visible : theirs);
  /** Milliseconds since the start. At the end from the beginning, for readers without JavaScript or motion. */
  let time = $state(Infinity);
  let frame = 0;

  const lanes = $derived(
    (isSvelte
      ? bench.rivals.map(({ name, visible }) => ({ name, total: visible }))
      : [
          { name: 'svelcharts', total: ours },
          { name: 'Recharts', total: theirs },
        ]
    ).map(({ name, total }) => ({
      name,
      isOurs: name === 'svelcharts',
      isDone: time >= total,
      passed: Math.min(time, total),
    })),
  );

  function start() {
    cancelAnimationFrame(frame);
    let begin: number | undefined;
    time = 0;
    const step = (now: number) => {
      begin ??= now;
      time = (now - begin) / slower;
      if (time < slowest) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  }

  onMount(() => () => cancelAnimationFrame(frame));

  const isStill = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  function choose(next: boolean) {
    if (next === isSvelte) return;
    isSvelte = next;
    if (!isStill()) start();
  }

  function startInView(element: HTMLElement) {
    if (isStill()) return;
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

<div class="choice" role="group" aria-label="Compare with">
  <button type="button" aria-pressed={!isSvelte} onclick={() => choose(false)}>Recharts</button>
  <button type="button" aria-pressed={isSvelte} onclick={() => choose(true)}>Svelte libraries</button>
</div>

<div class="race" {@attach startInView}>
  {#if isSvelte}
    <p class="times">
      <strong>{bench.rivals.find(({ name }) => name === 'svelcharts')!.visible}<span>ms</span></strong>
      until 10,000 points can be seen
    </p>
  {:else}
    <p class="times"><strong>{times}<span>×</span></strong> faster with 10,000 points</p>
  {/if}
  <div class={['lanes', { many: isSvelte }]}>
    {#each lanes as { name, isOurs, isDone, passed } (name)}
      <div class={['lane', { ours: isOurs, done: isDone }]}>
        <span class="name">{name}</span>
        <span class="track"><i style:width="{(passed / slowest) * 100}%"></i></span>
        <span class="ms">{Math.round(passed)} ms</span>
      </div>
    {/each}
    <p class="note">
      A line chart with 10,000 points, {slower} times slower than in reality.
      <button type="button" onclick={start}>Play again</button>
    </p>
  </div>
</div>

{#if isSvelte}
  <table class="numbers">
    <thead>
      <tr>
        <th scope="col"><span class="hidden">Library</span></th>
        <th scope="col">Visible <small>Tachometer</small></th>
        <th scope="col">Busy <small>Playwright</small></th>
        <th scope="col">Download <small>size-limit</small></th>
        <th scope="col">Score <small>Lighthouse</small></th>
      </tr>
    </thead>
    <tbody>
      {#each bench.rivals as { name, cells } (name)}
        <tr class={{ own: name === 'svelcharts' }}>
          <th scope="row">{name}</th>
          {#each cells as { text, isBest }, i (i)}<td class={{ best: isBest }}>{text}</td>{/each}
        </tr>
      {/each}
    </tbody>
  </table>
  <p class="about">A line chart with 10,000 points, axes, grid and tooltip. The best of each column is orange.</p>
{:else}
  <table class="numbers">
    <thead>
      <tr>
        <th scope="col"><span class="hidden">Test</span></th>
        <th scope="col">svelcharts</th>
        <th scope="col">Recharts</th>
        <th scope="col">Better</th>
      </tr>
    </thead>
    <tbody>
      {#each bench.tests as { name, ours, theirs, times } (name)}
        <tr>
          <th scope="row">{name}</th>
          <td class="strong">{ours}</td>
          <td>{theirs}</td>
          <td class="best">{times > 1 ? `${times}×` : 'same'}</td>
        </tr>
      {/each}
    </tbody>
  </table>
  <p class="about">
    Seven of the {bench.count + 2} numbers. <a href="/docs/performance/#compared-with-recharts">See all of them</a>
  </p>
{/if}

<h3 class="hidden">How this was measured</h3>
<dl>
  {#if isSvelte}
    <div>
      <dt>Tools</dt>
      <dd>Tachometer and Lighthouse by Google, Playwright by Microsoft, and size-limit, in Chrome 159 on a desktop</dd>
    </div>
    <div>
      <dt>What they measure</dt>
      <dd>Time until the line is seen, time of the main thread, size with gzip, and a page on a slow phone</dd>
    </div>
    <div>
      <dt>Fair for everyone</dt>
      <dd>The same chart as each library teaches it, in its newest version, with Svelte 5 and without animation</dd>
    </div>
    <div>
      <dt>Try it yourself</dt>
      <dd>
        <a href="/docs/performance/#compared-with-other-libraries-for-svelte">All measurements</a> and the
        <a href="{github}/tree/main/benchmarks">code</a>
      </dd>
    </div>
  {:else}
    <div>
      <dt>Tool</dt>
      <dd>
        Our own <a href="{github}/tree/main/packages/parity/bench">open benchmark</a>, run by Playwright in Chrome 159
        on a desktop
      </dd>
    </div>
    <div>
      <dt>Time</dt>
      <dd>How long the main thread is busy, from the Chrome DevTools Protocol. The median of 3 to 9 runs</dd>
    </div>
    <div>
      <dt>Versions</dt>
      <dd>Recharts 3.11.3 with React 19, svelcharts with Svelte 5. Production builds by Vite</dd>
    </div>
    <div>
      <dt>Try it yourself</dt>
      <dd><a href="/docs/performance/#compared-with-recharts">All measurements, and how to run them</a></dd>
    </div>
  {/if}
</dl>

<style>
  .choice {
    display: inline-flex;
    margin-bottom: 2.25rem;
    padding: 3px;
    border: 1px solid var(--line);
    border-radius: 9px;
  }
  .choice button {
    padding: 0.35rem 0.9rem;
    border-radius: 7px;
    color: var(--text);
    font-size: 0.95rem;
    font-weight: 600;
    text-decoration: none;
  }
  .choice button[aria-pressed='true'] {
    color: var(--page);
    background: var(--ink);
  }
  .many {
    gap: 0.45rem;
  }
  .many .lane {
    grid-template-columns: 8.5rem minmax(0, 1fr) 5rem;
  }
  .many .track {
    height: 1.5rem;
    border-radius: 6px;
  }
  .many .track i {
    border-radius: 6px;
  }
  .many .ms {
    font-size: 1.05rem;
  }
  .many .note {
    margin-left: 9.5rem;
  }
  .numbers th:not(:first-child),
  .numbers td {
    width: 17%;
    padding-left: 0.75rem;
    text-align: right;
    white-space: nowrap;
  }
  .numbers thead th {
    color: var(--ink);
    font-size: 0.95rem;
    font-weight: 650;
  }
  small {
    display: block;
    color: var(--muted);
    font-size: 0.8rem;
    font-weight: 400;
  }
  .own th,
  .own td,
  .numbers .strong {
    color: var(--ink);
    font-weight: 650;
  }
  .numbers .best {
    color: var(--accent);
    font-weight: 700;
  }
  .about {
    max-width: 46rem;
    margin-top: 1rem;
    color: var(--muted);
    font-size: 0.93rem;
  }
  dl {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 1.25rem 2.5rem;
    margin: 2.75rem 0 0;
    font-size: 0.9rem;
    line-height: 1.5;
  }
  dt {
    color: var(--ink);
    font-weight: 650;
  }
  dd {
    margin: 0.15rem 0 0;
    color: var(--muted);
  }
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
  .ours i {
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
    font-size: inherit;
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
  .hidden {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }
  @media (max-width: 900px) {
    dl {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
  @media (max-width: 1000px) {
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
    .note,
    .many .note {
      margin: 0;
    }
    .many .lane {
      grid-template-columns: minmax(0, 1fr) auto;
      gap: 0.1rem 1rem;
      font-size: 0.92rem;
    }
    .many .track {
      height: 0.9rem;
    }
    .numbers th:not(:first-child),
    .numbers td {
      width: auto;
      padding-left: 0.4rem;
    }
    .numbers small {
      font-size: 0.68rem;
    }
    table {
      font-size: 0.88rem;
    }
  }
</style>
