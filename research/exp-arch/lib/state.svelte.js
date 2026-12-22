import { createContext, getAllContexts, untrack } from 'svelte';
import { BROWSER } from 'esm-env';
export const [getChart, setChart] = createContext();
const safeCtx = (c) => c ?? getAllContexts();
export const hits = (globalThis.__hits ??= {});
export const hit = (n) => { hits[n] = (hits[n] ?? 0) + 1; };

/** deriveds created in fn are owned by the chart, not by whichever effect happens to be active */
export function own(fn) {
	if (!BROWSER || globalThis.__noOwn) return [untrack(fn), () => {}];
	let r; const stop = $effect.root(() => { r = untrack(fn); });
	return [r, stop];
}
export function memo(eq, fn) {
	let prev; return () => { const next = fn(); return prev !== undefined && next !== undefined && eq(prev, next) ? prev : (prev = next); };
}
const shallow = (a, b) => { const k = Object.keys(a); return k.length === Object.keys(b).length && k.every((x) => a[x] === b[x]); };
const pair = (a, b) => a[0] === b[0] && a[1] === b[1];

class Reg {
	#read;
	constructor(kind, id, read, extra) { this.kind = kind; this.id = id; this.#read = read; Object.assign(this, extra); }
	settings = $derived.by(() => this.#read());
}
class AxisPipeline {
	constructor(chart, type, id) { this.chart = chart; this.type = type; this.id = id; }
	settings = $derived.by(() => this.chart.axes.find((a) => a.kind === this.type && a.settings.id === this.id)?.settings ?? { id: this.id, implicit: true });
	items = $derived.by(() => this.chart.items.filter((i) => i.settings[this.type + 'Id'] === this.id && !i.settings.hide));
	domain = $derived.by(memo(pair, () => {
		hit('domain:' + this.type);
		const data = this.chart.data;
		if (this.type === 'xAxis') return [0, Math.max(0, data.length - 1)];
		if (!this.items.length || !data.length) return undefined;
		let max = -Infinity; for (const it of this.items) for (const d of data) max = Math.max(max, d[it.settings.dataKey]);
		return [0, Math.ceil(max / 10) * 10];
	}));
	range = $derived.by(memo(pair, () => { const o = this.chart.offset; return this.type === 'xAxis' ? [o.left, o.left + o.width] : [o.top + o.height, o.top]; }));
	scale = $derived.by(() => {
		hit('scale:' + this.type);
		const d = this.domain, r = this.range; if (!d) return undefined;
		return (v) => r[0] + ((v - d[0]) / (d[1] - d[0] || 1)) * (r[1] - r[0]);
	});
	ticks = $derived.by(() => {
		hit('ticks:' + this.type);
		const s = this.scale, d = this.domain; if (!s) return [];
		if (this.type === 'xAxis') return this.chart.data.slice(0, 50).map((e, i) => ({ c: s(i), v: e.name }));
		return [0, 1, 2, 3, 4].map((i) => ({ c: s(d[0] + ((d[1] - d[0]) * i) / 4), v: String(d[0] + ((d[1] - d[0]) * i) / 4) }));
	});
}
export class ChartState {
	#props; #n = {}; #pipes = new Map(); #stops = []; #seed = null; #cursor = 0; uid;
	axes = $state.raw([]); items = $state.raw([]); views = $state.raw([]); entries = $state.raw([]);
	live = $state.raw(false);
	legendMeasured = $state.raw(null); yMeasured = $state.raw(null);
	pointer = $state.raw(null);
	constructor(uid, props) { this.uid = uid; this.#props = props; }
	get root() { return this.#props(); }
	data = $derived(this.root.data ?? []);
	hasLegend = $derived(this.views.some((v) => v.slot === 'legend'));
	legendH = $derived(this.hasLegend ? (this.legendMeasured ?? 20) : 0);
	offset = $derived.by(memo(shallow, () => {
		hit('offset');
		const { width, height } = this.root; const m = 5;
		let left = m, bottom = m;
		for (const a of this.axes) { if (a.settings.hide) continue; if (a.kind === 'yAxis') left += a.settings.width === 'auto' ? (this.yMeasured ?? 40) : a.settings.width; else bottom += 30; }
		bottom += this.legendH;
		return { left, top: m, width: width - left - m, height: height - m - bottom };
	}));
	layers = $derived.by(() => {
		const map = new Map(); for (const v of this.ordered) if (!v.slot) { const z = v.z(); (map.get(z) ?? map.set(z, []).get(z)).push(v); }
		return [...map].sort((a, b) => a[0] - b[0]).map(([z, views]) => ({ z, views }));
	});
	orderKey = $state.raw(null);
	ordered = $derived.by(() => { const k = this.orderKey; return k ? [...this.views].sort((a, b) => (k.get(a.owner) ?? 1e9) - (k.get(b.owner) ?? 1e9)) : this.views; });
	axis(type, id) {
		const key = type + ':' + typeof id + ':' + id; let p = this.#pipes.get(key);
		if (!p) { const [r, stop] = own(() => new AxisPipeline(this, type, id)); this.#pipes.set(key, (p = r)); this.#stops.push(stop); }
		return p;
	}
	index = $derived.by(() => {
		hit('index');
		if (!this.pointer) return null; const x = this.axis('xAxis', 0); const [a, b] = x.range; const n = this.data.length;
		return Math.max(0, Math.min(n - 1, Math.round(((this.pointer.x - a) / (b - a)) * (n - 1))));
	});
	tooltip = $derived.by(() => { hit('tooltip'); return this.index == null ? null : { label: this.data[this.index].name, rows: this.items.map((i) => [i.settings.dataKey, this.data[this.index][i.settings.dataKey]]) }; });
	#claim(make) {
		if (this.#seed) { const s = this.#seed[this.#cursor++]; if (s) return s; }
		return make();
	}
	#track(list, reg) {
		untrack(() => { this[list] = [...this[list], reg]; });
		this.log?.push(reg);
		return reg;
	}
	id(kind) { return `${this.uid}-${kind}-${(this.#n[kind] = (this.#n[kind] ?? 0) + 1)}`; }
	addAxis(kind, read) { return this.#claim(() => this.#track('axes', new Reg(kind, this.id(kind), read))); }
	addItem(read) { return this.#claim(() => {
		const reg = new Reg('item', this.id('item'), read);
		reg.points = null;
		return this.#track('items', reg);
	}); }
	addView(owner, z, snippet, slot, contexts) { return this.#claim(() => this.#track('views', { id: this.id('view'), owner, z, snippet, slot, contexts: safeCtx(contexts) })); }
	remove(list, reg) { untrack(() => { this[list] = this[list].filter((r) => r !== reg); }); }
	log = null; degraded = false;
	probe() { const p = new ChartState(this.uid, this.#props); p.log = []; return p; }
	seed(p) { this.#seed = p.log; this.axes = p.axes; this.items = p.items; this.views = p.views; }
	destroy() { this.#stops.forEach((f) => f()); }
	reorder(container) {
		const els = [...container.querySelectorAll('[data-rc]')]; const key = new Map(els.map((e, i) => [e.dataset.rc, i]));
		const cur = this.items.map((i) => i.id), next = [...cur].sort((a, b) => key.get(a) - key.get(b));
		if (next.some((x, i) => x !== cur[i])) { hit('reorder'); const by = new Map(this.items.map((i) => [i.id, i])); this.items = next.map((x) => by.get(x)); }
		const okey = this.orderKey; if (!okey || els.length !== okey.size || els.some((e, i) => okey.get(e.dataset.rc) !== i)) this.orderKey = key;
	}
}
/** lifecycles */
export function useAxis(kind, read) { const c = getChart(); const r = c.addAxis(kind, read); $effect(() => () => c.remove('axes', r)); return r; }
export function useItem(read) { const c = getChart(); const r = c.addItem(read); $effect(() => () => c.remove('items', r)); return r; }
export function useView(owner, z, snippet, slot) { const c = getChart(); const r = c.addView(owner, z, snippet, slot); $effect(() => () => c.remove('views', r)); return r; }
