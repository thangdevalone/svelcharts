# Contributing

Bug reports and ideas are welcome in the [issues](https://github.com/thangdevalone/svelcharts/issues). A small example that
shows the problem helps the most.

## Development

Needs Node 24.22 or later, pnpm 12, and an installed Google Chrome (tests drive it headless).

| Command              | What it does                                                                   |
| -------------------- | ------------------------------------------------------------------------------ |
| `pnpm install`       | Install everything                                                             |
| `pnpm verify`        | Run every check in parallel: format, lint, types, tests, package, consumer app |
| `pnpm run docs`      | Start the website locally                                                      |
| `pnpm test`          | Unit, SSR, browser and Recharts parity tests                                   |
| `pnpm test:consumer` | Pack the library, install it in a real SvelteKit app, check SSR and hydration  |
| `pnpm test:legacy`   | Use the packed library in apps with Svelte 3 and Svelte 4                      |

The browser tests, the comparison with Recharts and the test of the website also run in Firefox and WebKit, the engine of
Safari. CI does that for every pull request. To do it locally, install one with `pnpm exec playwright install firefox` and
set the variable `BROWSER`:

```bash
BROWSER=firefox pnpm --filter svelcharts test --project browser
```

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

## Adding or changing a component

1. Pure calculations go to `packages/svelcharts/src/lib/core`. They must not use Svelte.
2. Add a fixture to `packages/parity/src/fixtures.ts`. It is drawn by Recharts and by svelcharts, and both have to agree.
3. Test what a picture does not show in `packages/svelcharts/tests`: server output, hydration, pointer and keyboard.
4. Add an example to `apps/docs`, and a changeset with `pnpm changeset`.
5. Run `pnpm verify`.
