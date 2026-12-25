---
title: TypeScript
search: Typed charts in Svelte with TypeScript
description: Types for the props, snippets and events of svelcharts, so that TypeScript knows your data in tooltips, custom shapes and click handlers.
group: Guides
---

Types are included. Every component exports the type of its props.

```ts
import type { LineProps, TooltipContentProps, XAxisProps } from 'svelcharts';
```

Snippets inside a component are typed by themselves. If you pass a snippet around, name its type:

```svelte
<script lang="ts">
  import type { TooltipContentProps } from 'svelcharts';

  let { label, payload }: TooltipContentProps = $props();
</script>

<strong>{label}</strong>
{#each payload as entry (entry.name)}
  <span>{entry.name}: {entry.value}</span>
{/each}
```

The entries of `payload` can come from any data, so `value` has a wide type. Convert it with `Number(entry.value)` before you calculate. For the same reason `dataKey` is not checked against your data.

Events on the chart are typed by `ChartEventHandler`. All types are listed in the [reference](/docs/api/types/).
