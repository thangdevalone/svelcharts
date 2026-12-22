# svelcharts

Composable SVG charts for Svelte 5 with a Recharts-compatible API. **Work in progress: nothing is published yet.**

The roadmap and the technical decisions are in [PLAN.md](PLAN.md) (Vietnamese).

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

1. Set a first version and run `pnpm build`, then `pnpm publish --access public --tag next` in `packages/svelcharts`.
2. On npmjs.com, open the package settings and add a trusted publisher: GitHub Actions, repository
   `thangdevalone/svelcharts`, workflow `release.yml`, environment `npm`, with `npm publish` allowed.

## Layout

| Folder                | Contents                                                           |
| --------------------- | ------------------------------------------------------------------ |
| `packages/svelcharts` | The library, the only published package                            |
| `packages/parity`     | Renders the same fixture in Recharts and svelcharts, compares them |
| `fixtures/consumers`  | Apps that install the packed library                               |
| `research`            | Prototypes and benchmarks behind the plan                          |
