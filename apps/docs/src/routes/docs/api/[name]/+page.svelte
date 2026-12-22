<script lang="ts">
  import Code from '#lib/components/Code.svelte';
  import Sections from '#lib/components/Sections.svelte';

  let { data } = $props();

  const known = $derived(new Set(data.typeNames));
  /** Splits a type into words, so that known names can be links. */
  const words = (type: string) => type.split(/\b/);
</script>

<svelte:head>
  <title>{data.title}: svelcharts API</title>
  <meta name="description" content={data.summary} />
</svelte:head>

<h1>{data.title}</h1>
<p>{data.summary}</p>

{#if 'sections' in data && data.sections}
  <Sections sections={data.sections} />
{:else if 'props' in data && data.props}
  <Code {...data.usage} label="Usage of {data.title}" />
  {#if data.guide}<p>Explained with examples in the <a href="/docs/{data.guide}/">guide</a>.</p>{/if}

  <h2>Props</h2>
  {#if data.passesOn}<p>Other attributes and events go to {data.passesOn}.</p>{/if}
  {#if data.props.length > 0}
    <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <div class="scroll" tabindex="0" role="region" aria-label="Props of {data.title}">
      <table>
        <thead><tr><th>Prop</th><th>Type and description</th><th>Default</th></tr></thead>
        <tbody>
          {#each data.props as prop (prop.name)}
            <tr>
              <td><code>{prop.name}</code></td>
              <td>
                <span class="type">
                  {#each words(prop.type) as word, i (i)}{#if known.has(word)}<a href="/docs/api/types/#{word}">
                        {word}
                      </a>{:else}{word}{/if}{/each}
                </span>
                {#if prop.description}<br />{prop.description}{/if}
              </td>
              <td>
                {#if prop.defaultValue}<code>{prop.defaultValue}</code>{/if}
              </td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  {/if}
{/if}

<style>
  .scroll {
    overflow-x: auto;
    border: 1px solid var(--line);
    border-radius: 10px;
  }
  table {
    min-width: 560px;
  }
  tr:last-child td {
    border-bottom: 0;
  }
  td:last-child {
    max-width: 14rem;
  }
  .type {
    font: var(--code);
    font-size: 0.82rem;
    color: var(--muted);
    overflow-wrap: anywhere;
  }
</style>
