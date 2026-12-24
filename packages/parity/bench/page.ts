export type BenchKind =
  'line' | 'bars' | 'areas' | 'scatter' | 'pie' | 'dotMap' | 'countries' | 'globe' | 'flow' | 'heatmap';
export interface BenchProps {
  kind: BenchKind;
  data: ReadonlyArray<{ name: string; uv: number; pv: number; amt: number }>;
  dot: boolean;
  animate: boolean;
}
export interface Rendered {
  update: (data: BenchProps['data']) => void;
  destroy: () => void;
}
type Render = (target: HTMLElement, props: BenchProps) => Rendered;
type Action = 'mount' | 'update' | 'hover' | 'animation' | 'frames';

const frame = () => new Promise(requestAnimationFrame);
const frames = async (count: number) => {
  for (let i = 0; i < count; i++) await frame();
};

declare global {
  interface Window {
    /** Main thread milliseconds so far, from the DevTools protocol. */
    taskTime: () => Promise<number>;
    bench: (action: Action, kind: BenchKind, count: number, dot: boolean, runs: number) => Promise<number[]>;
  }
}

/** Resolves after the markup has stayed the same for a few frames. */
async function settle(target: Element) {
  let previous = '';
  for (let stable = 0, i = 0; stable < 4 && i < 600; i++) {
    await frame();
    const current = `${target.childElementCount}${target.querySelectorAll('*').length}`;
    stable = current === previous && target.querySelector('path, circle, rect') ? stable + 1 : 0;
    previous = current;
  }
}
const perFrame = async (count: number, act: (i: number) => void = () => {}) => {
  const start = await window.taskTime();
  for (let i = 0; i < count; i++) {
    act(i);
    await frame();
  }
  return ((await window.taskTime()) - start) / count;
};

export function expose(render: Render) {
  window.bench = async (action, kind, count, dot, runs) => {
    const results: number[] = [];
    // New labels and values every time, so that no cache from the previous run helps.
    const createData = (run: number) =>
      Array.from({ length: count }, (_, i) => ({
        name: `R${run}n${i}`,
        uv: ((i + run) * 37) % 97,
        pv: ((i + run) * 53) % 89,
        amt: ((i + run) * 29) % 71,
      }));
    for (let run = 0; run < runs; run++) {
      const target = document.body.appendChild(document.createElement('div'));
      const data = createData(run);
      await frames(3);
      const before = await window.taskTime();
      const animate = action === 'animation' || action === 'frames';
      const { update, destroy } = render(target, { kind, data, dot, animate });
      if (action === 'animation') {
        // Skip the start, then measure frames in the middle of the entrance.
        await frames(15);
        results.push(await perFrame(20));
      } else if (action === 'frames') {
        await frames(90);
        results.push(await perFrame(60));
      } else {
        await settle(target);
        if (action === 'mount') results.push((await window.taskTime()) - before);
      }
      if (action === 'update') {
        const next = createData(run + 1000);
        const start = await window.taskTime();
        update(next);
        await settle(target);
        results.push((await window.taskTime()) - start);
      }
      if (action === 'hover') {
        const surface = target.querySelector('.recharts-wrapper > svg')!;
        const { left, top } = surface.getBoundingClientRect();
        const move = (x: number) =>
          surface.dispatchEvent(new MouseEvent('mousemove', { bubbles: true, clientX: left + x, clientY: top + 100 }));
        await perFrame(10, (i) => move(100 + i * 5));
        results.push(await perFrame(60, (i) => move(100 + ((i * 53) % 650))));
      }
      destroy();
      target.remove();
    }
    return results;
  };
}
