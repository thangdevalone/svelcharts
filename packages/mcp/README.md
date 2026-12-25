# svelcharts-mcp

An MCP server that turns data into good-looking charts, as an SVG for any app or as a Svelte component. It runs at `https://svelcharts.modern-ui.org/mcp/`. See [the documentation](https://svelcharts.modern-ui.org/docs/mcp/).

- `src/design.ts` decides how a chart looks. It makes one design, from which `svg.ts` draws a picture and `svelte.ts` writes a component.
- `src/server.ts` has the tools, `stdio.ts` runs them on a computer, and `http.ts` answers requests. `api/mcp.js` in the root of the repository is what Vercel calls.
- `scripts/build-content.mjs` collects examples, guides and props from the library and the website.
