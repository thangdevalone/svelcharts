<script lang="ts">
  import { page } from '$app/state';
</script>

<svelte:head><title>Not found: svelcharts</title></svelte:head>

<div class="container">
  <h1>{page.status === 404 ? 'This page does not exist' : 'Something went wrong'}</h1>
  <p>Try the <a href="/docs/">docs</a>, the <a href="/examples/">examples</a> or the <a href="/">home page</a>.</p>
</div>

<style>
  h1 {
    margin-top: 4rem;
  }
</style>
