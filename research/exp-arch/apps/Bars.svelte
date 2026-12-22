<svelte:options namespace="svg" />
<script>import { S } from './s.svelte.js'; let { n, mode, api } = $props(); let idx = $state.raw(0); api.set = (v) => (idx = v); const bars = Array.from({ length: n }, (_, i) => i);</script>
<svg>{#if mode === 'per-item'}{#each bars as i (i)}<rect x={i} fill={idx === i ? 'red' : 'blue'} />{/each}{:else}{#each bars as i (i)}<rect x={i} fill="blue" />{/each}<rect class="overlay" x={bars[idx]} fill="red" />{/if}</svg>
