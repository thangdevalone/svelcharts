# svelcharts

Charts for Svelte 5 with the API of Recharts. SVG, rendered on the server, with keyboard control built in.

[Website and examples](https://svelcharts.vercel.app/) ·
[API](https://svelcharts.vercel.app/docs/api/) ·
[Migrate from Recharts](https://svelcharts.vercel.app/docs/migrate/) ·
[Changelog](https://svelcharts.vercel.app/docs/changelog/)

```bash
npm install svelcharts
```

```svelte
<script>
  import { Line, LineChart, Tooltip, XAxis, YAxis } from 'svelcharts';

  const data = [
    { day: 'Mon', orders: 12 },
    { day: 'Tue', orders: 19 },
    { day: 'Wed', orders: 9 },
  ];
</script>

<LineChart {data} width={560} height={260}>
  <XAxis dataKey="day" />
  <YAxis />
  <Tooltip />
  <Line dataKey="orders" stroke="#1f63d0" />
</LineChart>
```

**Early release.** Line, bar, area, scatter and composed charts are ready. Pie, radar and others follow; see the [roadmap](https://svelcharts.vercel.app/docs/roadmap/).

svelcharts is not affiliated with or endorsed by the Recharts project. It ports code from Recharts under the MIT
license; see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

## Development

Needs Node 24.22 or later, pnpm 12, and an installed Google Chrome (tests drive it headless).

| Command              | What it does                                                                   |
| -------------------- | ------------------------------------------------------------------------------ |
| `pnpm install`       | Install everything                                                             |
| `pnpm verify`        | Run every check in parallel: format, lint, types, tests, package, consumer app |
| `pnpm test`          | Unit, SSR, browser and Recharts parity tests                                   |
| `pnpm test:consumer` | Pack the library, install it in a real SvelteKit app, check SSR and hydration  |

## Releasing

Every pull request that changes the library adds a changeset (`pnpm changeset`). To release, run
`pnpm changeset version`, commit the result and push it to `main`. The release workflow then runs all checks and, when
the version is not on npm yet, publishes the tarball it tested, tags the commit and creates a GitHub release. Versions
such as `0.1.0-alpha.0` go to the `next` dist-tag. Version `0.0.0` is never published.

It uses [trusted publishing](https://docs.npmjs.com/trusted-publishers), so there is no npm token in this repository.
npm only offers that setting for packages that exist, which makes the very first publish a manual one:

1. Run `npm login`, then `pnpm build`, then `pnpm publish --access public` in `packages/svelcharts`.
2. On npmjs.com, open the package settings and add a trusted publisher: GitHub Actions, repository
   `thangdevalone/svelcharts`, workflow `release.yml`, environment `npm`, with `npm publish` allowed.
3. In the settings of the GitHub repository, add the Actions variable `NPM_PUBLISH` with the value `true`.

## Website

`apps/docs` is built from `main` by Vercel, with the settings in `vercel.json`. `pnpm run docs` starts it locally. The guides
are Markdown files in `apps/docs/src/content`; `[example Name]` shows a component from `src/lib/examples` with its code.

## Layout

| Folder                | Contents                                                           |
| --------------------- | ------------------------------------------------------------------ |
| `packages/svelcharts` | The library, the only published package                            |
| `apps/docs`           | The website. Its API reference is read from the sources            |
| `packages/parity`     | Renders the same fixture in Recharts and svelcharts, compares them |
| `fixtures/consumers`  | Apps that install the packed library                               |
| `research`            | Prototypes and benchmarks behind the plan                          |
