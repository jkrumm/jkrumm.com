# jkrumm.com — project instructions

Personal portfolio — a borderless two-column document: a sticky identity rail and
one content column, on document scroll. Loads on top of the global
`~/.claude/CLAUDE.md`; only repo-specific conventions not derivable from the code
live here.

## Stack

- **Astro 7**, `output: 'static'` — static markup, zero client JS except three
  scripts: `src/scripts/portfolio.ts` (every page: scroll-spy, the
  Contact form's fetch submit to email-gateway), `story.ts` (articles with a scroll diagram) and
  `analytics.ts` (measurement — Umami events, see Analytics below). The home page's project previews,
  day charts' cursor and timeline are basalt's `SiteIndex`, `SiteDayBars` and `SiteTimeline`; their script
  is the one `basaltAstro()` inlines. The 30-day numbers are `SiteFacts` (dense, large) in `Factory.astro`.
  Articles are basalt's `Prose` with its MDX map (`src/components/content/mdx-components.ts`); code fences are
  Astro's Shiki (`basaltShiki`), and `basaltAstro()` inlines the copy button's script on the pages that have a block.
  The site's element reset sits in `@layer base`, so basalt's layered rules win over it.
  basalt-ui's static parts are React components rendered at build time; no page
  hydrates one (no `client:*` directive), so no page ships React.
- **basalt-ui** (profile `site`): colours, faces and the scheme boot come from it, the layout is the site's own.
  `src/styles/tokens.css` and `tokens.json` are generated (`basalt-ui sync`); `global.css` maps them to the site's
  names. A new class name must not be a Tailwind utility (`outline`, `reveal`, `block`): basalt's sheet is on every page.
  `.oxlintrc.json` adds basalt's rules for `basalt-ui lint`; plain `bun lint` reads `.oxlintrc.base.json`. There is no baseline: a new finding fails, and a value no token holds takes a waiver that says why. The site's own line heights are `--basalt-leading-*` (`src/basalt.tokens.ts`, `basalt-ui sync`). Every width query is `@container page` (`body`, `global.css`), never `@media`.
- **Alchemy v2** deploys to Cloudflare Workers static assets (no adapter, no
  SSR). `infra/` is its own workspace package; `alchemy`, `effect` and friends
  are pinned exactly there. Wiring and gotchas: `docs/alchemy.md`.
- **Bun** — package manager + runtime.
- **No animation library, no router.** Reveals are basalt's `reveal` class, the theme switch its
  `ThemeSwitch`, page changes the browser's view transition; every script starts once per page.
- **Astro Fonts API** + `@astrojs/sitemap` + SEO: `BaseHead` draws basalt's `SiteHead` (robots, RSS, Umami beside it), JSON-LD is hand-rolled.
- **Fonts**: basalt's three faces through `<BasaltFonts />`: `--display` (Hubot Sans, headings, nav, labels; set
  `font-stretch: var(--basalt-font-head-stretch)` beside it), `--sans` (Nunito Sans, body and every digit of a
  heading), `--mono` (JetBrains Mono, data only).

## Validate

- `bun run build` = `astro check` + `astro build`. Must stay green (0
  errors/warnings) on any source change.
- `make check` = what CI runs: frozen install, `bun fmt --check`
  (`bun run format:check`), `bun lint --type-aware` (`bun run lint`), basalt-ui's lint, sync check and doctor (`bun run lint:basalt`), the infra
  typecheck (`bun run infra:typecheck`), `bun run test` (the registry's and
  the diagrams' tests, and `bun run diagrams --check`), then `bun run build` and `bun run a11y` (axe-core over the built home, resume, one project and one article, both colour schemes; a violation fails it).
  `bun run format` fixes formatting. `scripts/` is excluded from
  `tsconfig.json`, so `astro check` never sees `bun:test`. Bun is pinned via
  `packageManager`.
- Installs and static checks take no test slot: type `bun install --frozen-lockfile` and the package scripts
  (`bun run format:check`, `lint`, `lint:basalt`, `infra:typecheck`) as they stand, with no `factory slot run` in front.
  The test-slot hook queues a typed `bun lint`, `bun check` or `tsc`, and any script named `typecheck*` whose body
  names a path.
- A factory lead runs the gate as `factory slot run --name "jkrumm.com check" -- make check`: under that step
  (`project.yaml` `steps`) it can leave the mini. A tool `make check` starts needing goes into
  `tools/step-image/Dockerfile` too.
- Don't run `bun run dev` for the user — they validate running apps manually.
- Local HTTPS dev host: `https://jkrumm.test` (Caddy → `localhost:7728`).

## Deploy

- Push to `master` deploys. `.github/workflows/deploy.yml` runs `make check`,
  then `alchemy deploy --stage prod` (`infra/alchemy.run.ts`). There is no local
  deploy step — `make deploy` only prints `deployed by CI on push`.
- A pull request deploys stage `pr-<n>` to a workers.dev preview (URL in a PR
  comment), destroyed when it closes.
- Nothing is fetched at build time: the home page's numbers move when their snapshots are
  committed (§ Numbers and diagrams).
- Response headers and caching: `public/_headers`. DNS is not managed by CI.

## Verify & Monitor

- Health URL: `https://jkrumm.com/` — `make verify` curls it and exits non-zero
  when the site is not live and healthy, or its HTML still holds the work-in-progress card.
- `project.yaml` (factory manifest): `deploy.mode make`, one target
  (`cloudflare`, `verify: make verify`), 10m hold. `make version` prints the
  deployed commit sha, read from the live footer's build-commit link (the site has
  no other version surface) — so it reports the last *built* commit.
- Uptime Kuma monitor: none declared for jkrumm.com.
- Logs and OTel `service.name`: `none` — static assets run no code at request
  time.

## Routes from the registry

`src/pages/projects/[id].astro` is one page per registry entry (the home page is the
index; there is no `/projects` listing). `src/pages/projects.json.ts` serves every
entry unchanged, in the order of `ordered()` in `read.ts` (products by state, the stack
top down); the home page, llms.txt and the GitHub profile all follow that order.
`src/pages/llms.txt.ts` is built from the record and the page list only; the site has
no other agent material. Project pages emit `SoftwareSourceCode` JSON-LD
(`JsonLd.astro`, `jsonLd="project"`) from the entry's own fields and nothing else.

## Sitemap

`lastmod` comes from `src/utils/sitemap.ts`: an article's frontmatter date, the last commit under
`src` for `/` and `/resume`, none elsewhere.

## Texts

No sentence on the site starts with "I" (his rule; `scripts/copy.test.ts` checks it). `/resume`
is the home page's layout and components with every highlight; only its About is its own.
What a project is built on: `src/data/stack.ts`, shown in its panel, on its page and in the CV.

## Numbers and diagrams

The home page's numbers are two committed snapshots, never typed: `bun run figures`
(`src/data/figures.json`: contributions, merged pull requests, what the factory shipped) and
`bun run activity` (`token-activity.json`; cache reads count, as in ccusage). Both run on the
mini, with `gh`, `factory` and `argo`, and write totals only: some of the counted work is in private
repositories, so no project name goes in.

A diagram is one spec in `src/diagrams/` (`story.ts` explains it). `<Story id="…" />` in an
article moves it with the scroll; `bun run diagrams` writes every scene to
`public/diagrams/` as light and dark SVG for READMEs, without motion. Change the spec, run it, commit both.

## Generated registry

`src/data/registry/projects.schema.json` (the output of `factory about schema`) and
`projects.json` (the project list) are written by the presence job daily; nobody
edits them, and the formatter skips the directory so a job-written file cannot turn
`make check` red. The registry test runs on its own list, `scripts/fixtures/registry.json`.
`schema.ts` is a strict zod following the schema file key by key (it exports
`Project`); `read.ts` parses the file with it (a bad entry throws) and exports
`projects` (ordered), `byId(id)` and `groups()`, importing nothing from `astro:content` so
scripts under Bun can use it. The `projects` collection in `src/content.config.ts`
loads the same file with the same zod, so an entry the schema refuses fails
`bun run build` and names its id. `scripts/registry.test.ts` holds the zod and
`z.fromJSONSchema` of the schema file to the same verdicts: when the schema file
changes shape, the zod follows.

## Gotchas

- **Runtime pin.** Astro 7 needs Node ≥ 22.12; this machine defaults to older
  Node, so every `astro` command is pinned to Bun's runtime
  (`bun --bun node_modules/.bin/astro …`) in `package.json`. Details in `README.md`
  § Runtime — don't "fix" the scripts back to bare `astro`.
- **Stale dev styles.** After a large multi-file edit the live dev server can
  serve stale scoped styles (Vite HMR silently drops some `.astro` `<style>`
  updates) — a page that looks structurally broken may just be stale. Verify
  against `bun run build` output or a restarted dev server, not the hot-reloaded
  page.

## Scroll & animation work

Before scroll, reveal or motion work under `src/scripts/**`, `src/styles/**` or `src/components/**`, use the `astro-motion-scroll` skill; its invariants are in `.claude/rules/animation.md`. End every animation/scroll task by appending to the skill's `LEARNINGS.md`.

## Rules by path

Read the matching rule before changing files under its paths:

- `.claude/rules/layout.md`: the `.shell` grid, borderless invariants, spacing and accent budgets (`src/**/*.astro`, `src/styles/**`).
- `.claude/rules/analytics.md`: Umami events and tracking rules.
- `.claude/rules/content.md`: career data, activity snapshots, article images and the CDN (`src/data/**`, `src/content/**`, `public/**`).

<!-- basalt:begin 3.88.0 -->

## basalt-ui (managed — do not hand-edit)

Refreshed by `basalt-ui sync`, profile `site`. Edit `DESIGN.md`, not this block.

**Precedence** (highest wins): `DESIGN.md` > the `basalt-*` rules > the `basalt-site` and `basalt-landing` skills > any other design advice. Posture follows the page kind: `basalt-site` rule. On a path under `marketing` in `.basalt/manifest.json` the order is DESIGN.md, then the owner's verdicts, then the `basalt-*` rules.

**Installed:** the `basalt-*` rules in `.claude/rules/` (Claude Code loads each by its paths; any other agent reads the one whose paths match before it edits); the `/basalt-site` and `/basalt-landing` skills in `.claude/skills/` (Claude Code); the `basalt-site-reviewer` subagent.

**Run the local bin** (`./node_modules/.bin/basalt-ui`; in a workspace the app package's), never `bunx`, `init` included. **The edit hook.** `.basalt/hook.mjs` lints each edit in Claude Code as it is written and refuses an edit of a managed file. `bun run check` is the gate.

**A defect in basalt-ui:** send it with a minimal reproduction (file, command, output) to the tracker in `bugs.url` of `node_modules/basalt-ui/package.json`. Never patch it locally: no edit under `node_modules`, no local copy of a part, a waiver only where no shipped part fits, its reason citing `upstream:<id>`.

<!-- basalt:end -->
