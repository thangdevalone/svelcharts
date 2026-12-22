export function makeCtl(n = 7, over = {}) {
	const mk = (n) => Array.from({ length: n }, (_, i) => ({ name: 'P' + i, uv: (i * 37) % 97, pv: (i * 53) % 83, amt: (i * 11) % 60, a: i % 9, b: (i * 3) % 20 }));
	let data = $state.raw(mk(n)), stroke = $state('red'), mid = $state(false), extra = $state.raw([]), width = $state(400), yWidth = $state.raw(over.yWidth ?? 60);
	return { mk, chart: null, get data() { return data; }, set data(v) { data = v; }, get stroke() { return stroke; }, set stroke(v) { stroke = v; }, get mid() { return mid; }, set mid(v) { mid = v; }, get extra() { return extra; }, set extra(v) { extra = v; }, get width() { return width; }, set width(v) { width = v; }, get yWidth() { return yWidth; } };
}
