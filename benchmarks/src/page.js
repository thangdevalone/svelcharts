import { flushSync, mount } from 'svelte';
import App from '#chart';
import { Model } from './model.svelte.ts';

// A chart on a canvas is there when its first line has been drawn.
let strokes = 0;
const { stroke } = CanvasRenderingContext2D.prototype;
CanvasRenderingContext2D.prototype.stroke = function (...args) {
  strokes++;
  return stroke.apply(this, args);
};

const target = document.getElementById('chart');
const params = new URLSearchParams(location.search);
const count = Number(params.get('points') ?? 1000);
/** New values every time, so that nothing from before helps. */
const createData = (run) => Array.from({ length: count }, (_, i) => ({ x: i, y: ((i + run) * 37) % 97 }));
const frame = () => new Promise(requestAnimationFrame);

/** The line, with a point for most of the data. Grids and axes are much shorter. */
const hasLine = () =>
  [...target.querySelectorAll('svg path')].some((path) => (path.getAttribute('d') ?? '').length > count * 2);
const signature = () => {
  let text = `${strokes}`;
  for (const path of target.querySelectorAll('svg path')) text += (path.getAttribute('d') ?? '').slice(0, 400).length;
  return text + target.querySelectorAll('*').length;
};
async function untilDrawn(before) {
  for (let i = 0; i < 600; i++) {
    await frame();
    if (hasLine() || strokes > before) return;
  }
  throw new Error('No line');
}
/** Until nothing has changed for some frames. */
async function untilQuiet() {
  let previous = '';
  for (let quiet = 0; quiet < 5;) {
    await frame();
    const now = signature();
    quiet = now === previous ? quiet + 1 : 0;
    previous = now;
  }
}

let model;
export async function draw(run = 0) {
  const data = createData(run);
  await frame();
  const before = strokes;
  performance.mark('start');
  model = new Model(data);
  flushSync(() => mount(App, { target, props: { model } }));
  await untilDrawn(before);
  // After the frame with the line has been painted.
  await new Promise((resolve) => setTimeout(resolve));
  performance.measure('draw', 'start');
}
Object.assign(window, {
  bench: {
    draw,
    untilQuiet,
    update: (run) => flushSync(() => (model.data = createData(run))),
  },
});
// Lighthouse and Tachometer open the page and look. Playwright decides itself when to start.
if (!params.has('wait')) void draw();
