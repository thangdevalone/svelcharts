# Benchmarks

The same line chart in svelcharts and in five other libraries for Svelte, measured with Tachometer, Playwright, size-limit and Lighthouse. The results are on [the website](https://svelcharts.modern-ui.org/docs/performance/#compared-with-other-libraries-for-svelte).

This folder has its own dependencies, so that nobody who works on svelcharts has to install the other libraries.

```sh
pnpm install && pnpm --filter svelcharts run build
cd benchmarks
npm install
npm run bench
```

It takes about five minutes. Close other programs first. `npm run bench size-limit` runs only one of the tools.

Is a chart not written as its library recommends? Please open an issue or change it in `src/`.
