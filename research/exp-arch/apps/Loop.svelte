<script>import { S } from './s.svelte.js'; let { guard, api } = $props(); const s = new S(); api.s = s; let runs = 0; api.runs = () => runs;
const measured = $derived(s.size > 25 ? 20 : 30); // A -> B -> A oscillation
let hist = [];
$effect(() => { runs++; const m = measured; if (guard) { if (hist.length === 3 && hist[0] === hist[2] && m === hist[1] && Math.abs(m - hist[0]) <= 10) return; hist = [...hist, m].slice(-3); } s.size = m; });</script>{s.size}
