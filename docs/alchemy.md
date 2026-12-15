# Cloudflare Workers through Alchemy

jkrumm.com is the first frontend here deployed with [Alchemy](https://alchemy.run) v2. This file is
the standard the next ones follow: how it is wired, the one-time setup, and every surprise with its
fix.

## Wiring

| Piece | Where |
|-|-|
| Stack | `infra/alchemy.run.ts` |
| Dependencies | `infra/` is its own bun workspace package, so Alchemy's Effect version never meets the app's |
| Headers and cache rules | `public/_headers` |
| CI | `.github/workflows/deploy.yml` |
| State | `Cloudflare.state()`, one store per Cloudflare account, shared by every stack |

| Event | Stage | Result |
|-|-|-|
| push to `master`, daily schedule | `prod` | jkrumm.com, plus a Worker that redirects www |
| pull request | `pr-<n>` | a workers.dev preview, URL posted as a comment |
| pull request closed | `pr-<n>` | destroyed; the workflow refuses any stage that is not `pr-<n>` |

`prod` resources carry `RemovalPolicy.retain`, so a stray `destroy --stage prod` deletes nothing.

By hand, from the repo root, with `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` set:

```bash
bun run alchemy plan   infra/alchemy.run.ts --stage prod
bun run alchemy deploy infra/alchemy.run.ts --stage prod --force
```

## One-time setup

1. **Token.** CI uses one account-level deploy token: Workers Scripts edit, Secrets Store edit,
   Workers Routes edit, Zone read, Account Settings read. No DNS permission.
2. **State store.** `bun run alchemy state bootstrap --config infra/alchemy.run.ts`, once per
   account. With `CI=true` a missing store fails the run instead of creating one.
3. **GitHub secrets.** `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`.
4. **Domain.** A Custom Domain cannot take a hostname that still has a DNS record. Deploy to
   workers.dev first and check it, then for each hostname: record the existing DNS record exactly,
   delete it, attach the Custom Domain
   (`PUT /accounts/{account_id}/workers/domains`), verify. Only the delete needs a DNS-capable token,
   once, by hand; the attach works with the deploy token. Do both in one script that re-creates the
   record when the attach fails. Cloudflare then shows a read-only `AAAA 100::` record per hostname.
   Later deploys only see that the domain is attached and write no DNS.

**Rollback of a domain cut:** remove the Custom Domain from the Worker and re-create the recorded
DNS record.

## Surprises and fixes

| Surprise | Fix |
|-|-|
| The newest beta was blocked by the package manager's release-age cooldown | Pin the newest release past the cooldown; never bypass it. `effect` stays at 4.1.7: beta.88 peers on `~4.2.0` but its `@distilled.cloud` packages on `~4.1.7`, and 4.1.7 ran the plan and state steps in CI. If a deploy fails on an effect mismatch, move `infra/` to 4.2.x |
| `2.0.0-beta.88` fails the Astro Worker build on deploy: `Rolldown failed to resolve import "^@distilled:user-entry:@alchemy.run/frontend-frameworks/astro/entrypoints/server"`. The bundler resolves that entry from the repo root, and `infra/` is a separate workspace package, so the root never saw `@alchemy.run/frontend-frameworks`; `make check` stays green because it never runs the deploy bundle | Keep `@alchemy.run/frontend-frameworks` (same exact version as `infra/`) in the root `devDependencies` so it resolves from the root. beta.88 also writes state store v9, which beta.87 refuses ("newer than this Alchemy's v8"), so there is no going back to beta.87 |
| `Cloudflare.Website.Astro` falls back to `output: 'server'` | Set `astro: { output: 'static' }` |
| It prerenders in workerd by default; this build runs `git` through `child_process` | `prerenderEnvironment: 'node'` |
| The build runs in the CLI's working directory, and `git log` paths are relative to it | Run `alchemy` from the repo root with the stack file as an argument |
| An unchanged tree is skipped entirely, so a scheduled rebuild for build-time data does nothing | Deploy with `--force` in CI |
| `Cloudflare.state()` keeps its token in the account's Secrets Store, which a Workers deploy token cannot reach | Add Secrets Store edit to the CI token |
| Alchemy's build writes `dist/client` and `dist/server`, not the flat `dist/` of `astro build` | Nothing to do: never point another step at `dist/` after a deploy |
| `notFoundHandling: '404-page'` serves an empty body without a `404.html` | `public/404.html` |
| Default HTML handling adds trailing slashes, against `trailingSlash: 'never'` | `htmlHandling: 'drop-trailing-slash'`. Redirects are 307, and `/x.html` redirects to `/x` |
| A Custom Domain cannot be previewed in the stack before the cut | Deploy `prod` once from a throwaway copy of the stack without `domain` and with `workersDev: true`, verify, then run `plan` on the real one |
| A new workers.dev hostname answers a plain-text 404 for some paths for about a minute | Wait and retry before debugging |
| `domain.redirects` writes a zone redirect rule, which needs ruleset permission on every deploy | A second, five-line Worker owns www |
| Zone Cache Rules do not apply to Worker static assets, and there is nothing to purge | Cache headers live in `public/_headers`; no purge step |
| Preview URLs are indexable | A `_headers` rule sets `X-Robots-Tag: noindex` on workers.dev |
| `bun --cwd <dir> run <script>` prints usage and exits 0 | Call the tool with its project flag (`tsc -p infra/tsconfig.json`) |
