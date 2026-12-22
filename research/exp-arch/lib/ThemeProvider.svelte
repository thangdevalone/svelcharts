<script>import { setContext } from 'svelte'; let { value, children } = $props(); setContext('user-theme', value);</script>
{@render children()}
