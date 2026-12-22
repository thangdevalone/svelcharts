<script>import { setContext } from 'svelte'; let { view } = $props(); for (const [k, v] of view.contexts) setContext(k, v);</script>
{@render view.snippet()}
