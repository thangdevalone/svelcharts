export interface BenchProps {
  data: ReadonlyArray<{ name: string; uv: number }>;
  dot: boolean;
  animate: boolean;
}
type Render = (target: HTMLElement, props: BenchProps) => () => void;

const frame = () => new Promise(requestAnimationFrame);
const frames = async (count: number) => {
  for (let i = 0; i < count; i++) await frame();
};

declare global {
  interface Window {
    /** Main thread milliseconds so far, from the DevTools protocol. */
    taskTime: () => Promise<number>;
    bench: (name: string, points: number, dot: boolean, runs: number) => Promise<number[]>;
  }
}

/** Resolves after the markup has stayed the same for a few frames. */
async function settle(target: Element) {
  let previous = '';
  for (let stable = 0, i = 0; stable < 4 && i < 600; i++) {
    await frame();
    const current = `${target.childElementCount}${target.querySelectorAll('*').length}`;
    stable = current === previous && target.querySelector('path, circle') ? stable + 1 : 0;
    previous = current;
  }
}

export function expose(render: Render) {
  window.bench = async (name, points, dot, runs) => {
    const results: number[] = [];
    for (let run = 0; run < runs; run++) {
      const target = document.body.appendChild(document.createElement('div'));
      // New labels every time, so that no cache from the previous run helps.
      const data = Array.from({ length: points }, (_, i) => ({ name: `R${run}n${i}`, uv: (i * 37) % 97 }));
      await frames(3);
      const before = await window.taskTime();
      const destroy = render(target, { data, dot, animate: name === 'animation' });
      if (name === 'animation') {
        // Skip the start, then measure frames in the middle of the entrance.
        await frames(15);
        const start = await window.taskTime();
        await frames(20);
        results.push(((await window.taskTime()) - start) / 20);
      } else {
        await settle(target);
        if (name === 'mount') results.push((await window.taskTime()) - before);
      }
      if (name === 'hover') {
        const surface = target.querySelector('.recharts-wrapper > svg')!;
        const { left, top } = surface.getBoundingClientRect();
        const move = async (x: number) => {
          surface.dispatchEvent(new MouseEvent('mousemove', { bubbles: true, clientX: left + x, clientY: top + 100 }));
          await frame();
        };
        for (let i = 0; i < 10; i++) await move(100 + i * 5);
        const start = await window.taskTime();
        for (let i = 0; i < 60; i++) await move(100 + ((i * 53) % 650));
        results.push(((await window.taskTime()) - start) / 60);
      }
      destroy();
      target.remove();
    }
    return results;
  };
}
