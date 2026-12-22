<script lang="ts">
  import App from '../../arch/App.svelte';

  let middle = $state(false);
</script>

<App charts={2} {middle} />
<button onclick={() => (middle = true)}>Add a line</button>
