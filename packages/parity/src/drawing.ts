import { extract, type Primitive } from './extract.js';
import type { FixtureNode } from './fixture.js';

const nextFrame = () => new Promise(requestAnimationFrame);

/** Resolves once an svg exists and the markup has stayed the same for a few frames: Recharts needs several passes. */
async function settle(target: Element): Promise<SVGSVGElement> {
  let previous = '';
  let stableFrames = 0;
  for (let frame = 0; frame < 300; frame++) {
    await nextFrame();
    // Legend icons are svgs as well, and Recharts puts them first.
    const svg = target.querySelector<SVGSVGElement>('.recharts-wrapper > svg') ?? target.querySelector('svg');
    const current = target.innerHTML;
    stableFrames = svg && current === previous ? stableFrames + 1 : 0;
    if (svg && stableFrames === 3) return svg;
    previous = current;
  }
  throw new Error(`The drawing did not settle: ${previous.slice(0, 500) || 'nothing was rendered'}`);
}

/** Renders, waits, extracts and cleans up. */
export async function draw(
  render: (target: Element, root: FixtureNode) => () => void,
  root: FixtureNode,
): Promise<Primitive[]> {
  const target = document.createElement('div');
  target.style.cssText = 'position:absolute;top:0;left:0';
  // On the body, because Recharts measures text there and not in the chart.
  document.body.style.font = '12px Arial, sans-serif';
  document.body.append(target);
  const destroy = render(target, root);
  try {
    return extract(await settle(target));
  } finally {
    destroy();
    target.remove();
  }
}
