<script lang="ts">
  let { data } = $props();
</script>

<svelte:head>
  <title>API reference: svelcharts</title>
  <meta name="description" content="All components and props of svelcharts." />
</svelte:head>

<h1>API reference</h1>
<p>Import everything from <code>svelcharts</code>. Props without a default are optional unless marked as required.</p>

<ul class="index">
  {#each data.components as { name } (name)}<li><a href="#{name}">{name}</a></li>{/each}
</ul>

{#each data.components as { name, summary, props, passesOn } (name)}
  <section>
    <h2 id={name}>{name}</h2>
    <p>
      {summary}
      {#if passesOn}Other SVG or HTML attributes and events go to {passesOn}.{/if}
    </p>
    {#if props.length > 0}
      <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
      <div class="scroll" tabindex="0" role="region" aria-label="Props of {name}">
        <table>
          <thead><tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
          <tbody>
            {#each props as prop (prop.name)}
              <tr>
                <td><code>{prop.name}</code></td>
                <td><span class="type">{prop.type}</span></td>
                <td>
                  {#if prop.defaultValue}<code>{prop.defaultValue}</code>{/if}
                </td>
                <td>{prop.description}</td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    {/if}
  </section>
{/each}

<style>
  .index {
    display: flex;
    flex-wrap: wrap;
    gap: 0.25rem 1.25rem;
    padding: 0;
    list-style: none;
  }
  .scroll {
    overflow-x: auto;
    border: 1px solid var(--line);
    border-radius: 10px;
  }
  table {
    width: 100%;
    min-width: 640px;
    border-collapse: collapse;
    font-size: 0.92rem;
  }
  th,
  td {
    padding: 0.55rem 0.8rem;
    text-align: left;
    vertical-align: top;
    border-bottom: 1px solid var(--line);
  }
  tr:last-child td {
    border-bottom: 0;
  }
  th {
    color: var(--muted);
    background: var(--soft);
    font-size: 0.8rem;
  }
  td:last-child {
    min-width: 14rem;
  }
  .type {
    font: var(--code);
    font-size: 0.82rem;
    color: var(--muted);
    overflow-wrap: anywhere;
  }
</style>
