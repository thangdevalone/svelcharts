---
title: Charts from your AI
search: MCP server for charts: let your AI draw them
description: An MCP server that turns data into good-looking charts. Connect it to Claude, Cursor or another app, and ask for a chart in your own words.
group: Introduction
---

svelcharts has a server for the [Model Context Protocol](https://modelcontextprotocol.io). Connect it to Claude, Cursor, VS Code or an app of your own, and ask for a chart. The server knows how a good one looks: which type fits, how close the bars are, which colour matters, and how numbers are written in your language.

You get one of two things:

- **An SVG**, a finished picture for any app, page, document or e-mail. It needs neither Svelte nor a script.
- **A Svelte component** with tooltips and animation, to paste into your project.

## Connect it

The address is `https://svelcharts.modern-ui.org/mcp/`. There is no account and no key.

**Claude Code**

```bash
claude mcp add --transport http svelcharts https://svelcharts.modern-ui.org/mcp/
```

**Claude on the web and on the desktop:** open Settings, then Connectors, add a custom connector, and paste the address.

**Cursor**, in `.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "svelcharts": { "url": "https://svelcharts.modern-ui.org/mcp/" }
  }
}
```

**VS Code**, in `.vscode/mcp.json`:

```json
{
  "servers": {
    "svelcharts": { "type": "http", "url": "https://svelcharts.modern-ui.org/mcp/" }
  }
}
```

Then ask, for example: _Draw the errors of last week as a ranking and highlight the most frequent one._

## Use it in your own app

Any MCP client can call it. This one needs `npm install @modelcontextprotocol/sdk`, and gets a picture without an AI:

```js
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';

const client = new Client({ name: 'my-app', version: '1.0.0' });
await client.connect(new StreamableHTTPClientTransport(new URL('https://svelcharts.modern-ui.org/mcp/')));

const { content } = await client.callTool({
  name: 'make_chart',
  arguments: {
    title: 'ice_timeout is the most frequent error',
    type: 'horizontal-bar',
    highlight: 'max',
    data: [
      { code: 'ice_timeout', count: 4285 },
      { code: 'encoder_init_failed', count: 1990 },
      { code: 'relay_unreachable', count: 1071 },
    ],
  },
});
document.querySelector('#chart').innerHTML = content[0].text;
```

## The tools

| Tool            | What it does                                                              |
| --------------- | ------------------------------------------------------------------------- |
| `make_chart`    | Turns data into an SVG or a Svelte component. Only `data` is required.    |
| `find_examples` | Finds finished charts by words, such as "stacked" or "map".               |
| `get_example`   | Returns the code of one of them.                                          |
| `get_props`     | Explains the props of a component, so that the AI does not have to guess. |
| `read_guide`    | Returns a page of this documentation.                                     |

`make_chart` draws bars, rankings, stacks, lines, areas, bars with a line, pies, donuts, radars, scatter charts, heatmaps, calendars, candlesticks, box plots, treemaps, funnels and maps. These options matter most:

- `type`: `auto` chooses for you.
- `title` and `subtitle`: say what the chart shows, not only what it measures.
- `highlight`: one category gets the colour, or `max`. The others turn grey.
- `format`: `{ prefix: '€', suffix: ' k', decimals: 1, compact: true }`.
- `language`: such as `vi` or `de`, for numbers, dates and names of countries.
- `palette`, or `colors` with those of your brand, and `theme: 'dark'`.

It also corrects what makes charts hard to read. Slivers of a pie are put together, rankings are sorted, long names are cut, and the result says so in its notes.

## Your data

The server at the address above draws the chart and forgets the data. It stores nothing and has no log of its own. For data that must not leave your computer, run the server there:

```bash
git clone https://github.com/thangdevalone/svelcharts
cd svelcharts
pnpm install && pnpm build
claude mcp add svelcharts -- node "$PWD/packages/mcp/dist/stdio.js"
```
