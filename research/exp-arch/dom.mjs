import { JSDOM } from 'jsdom';
export function dom(html = '') { const d = new JSDOM(`<!doctype html><body><div id="app">${html}</div></body>`, { pretendToBeVisual: true }); const w = d.window;
	for (const k of ['window','document','Node','Element','HTMLElement','SVGElement','Text','Comment','DocumentFragment','MutationObserver','Event','MouseEvent','CustomEvent','requestAnimationFrame','cancelAnimationFrame','HTMLMediaElement','customElements','getComputedStyle','DOMParser','NodeFilter']) globalThis[k] = k === 'window' ? w : w[k];
	Object.defineProperty(globalThis, 'navigator', { value: w.navigator, configurable: true });
	return w; }
export const logs = []; for (const k of ['warn','error']) { const o = console[k]; console[k] = (...a) => { logs.push(k + ': ' + a.map(String).join(' ').replace(/%c|\n/g,' ').slice(0, 220)); }; }
export const clean = (h) => h.replace(/<!--[\s\S]*?-->/g, '');
