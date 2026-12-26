# jkrumm.com

Personal portfolio for Johannes Krumm: a two-column page that uses the browser's own
scrolling. A sticky identity rail sits on the left and one content column on the
right (Factory → Projects → Writing → Experience → Skills → Contact), plus guide and
blog reading and listing pages on the same grid. Sections are separated by spacing, four shades of
text and right-aligned dates, with at most two thin rules on the whole site.

## Stack

- **[Astro 7](https://astro.build)** (static output) — zero client JS except one small behavior script.
- **[Bun](https://bun.sh)** — package manager + task runner.
- **No animation library** — scroll reveals and the article progress line are CSS scroll-driven animations; page changes are the browser's view transitions.
- **[Basalt UI](https://basalt-ui.com)** — colours, faces (Hubot Sans, Nunito Sans, JetBrains Mono, self-hosted), the theme switch and the dark mode boot. The layout is the site's own.
- **`@astrojs/sitemap`** for SEO: `BaseHead` draws basalt-ui's `SiteHead`, JSON-LD is hand-rolled.

The components are Astro's and basalt-ui's static parts, rendered at build time: no page
ships React.

## Develop

```bash
bun install
bun run dev      # frees port 7728, then serves on http://localhost:7728
```

Locally the site is reverse-proxied over HTTPS at **https://jkrumm.test** (Caddy →
`localhost:7728`; port is hard-assigned and `strictPort`-enforced).

> **Runtime:** Astro 7 requires Node ≥ 22.12. This is a Bun-first repo, so every
> `astro` command is pinned to Bun's runtime (`bun --bun node_modules/.bin/astro …`
> in `package.json`), which reports Node-compat 24 — no system Node upgrade needed.

```bash
bun run build    # astro check + astro build → dist/
bun run preview  # serve the production build
```

## Structure

```
infra/                      # Alchemy stack: Cloudflare Workers (docs/alchemy.md)
src/
  consts.ts                 # identity + SEO source of truth
  data/                     # typed content (edit these, not the layout)
    profile · experience · stack · registry
  content/                  # MDX collections: guide · blog
  styles/tokens.css         # basalt-ui's tokens, generated
  styles/global.css         # their roles here, reset, the .shell grid, hover
  scripts/portfolio.ts      # scroll-spy → sidebar aria-current · contact form
  layouts/
    BaseLayout.astro        # <head>, fonts, theme-color script, SEO
    ArticleLayout.astro     # reading surface — TOC in the rail, CSS-only progress line
    IndexLayout.astro       # guide/blog listing — stats in the rail
    StubLayout.astro        # placeholder pages
  components/
    primitives/             # Section · RowList · TechName
    chrome/                 # Sidebar · WipGate · SiteFooter
    content/                # MDX map: basalt's static parts + Story
    seo/                    # BaseHead · JsonLd
    sections/               # Factory · ProjectRegistry · Writing · Experience · Skills · Contact
  pages/                    # index · guide/* · blog/* · resume · photos
```

Every surface is the same `.shell` grid (`side` rail · 64px gutter · `main`
column · `full` bleed) on document scroll. There is no inner scroll container and
no second frame.

## Extending

- **Content** — edit the typed modules in `src/data/` (and MDX in
  `src/content/`); layout never changes. `data/profile.ts` is the single source
  of truth for what sections exist — the nav ids double as the anchors and the
  scroll-spy targets.
- **Design tokens** — every colour, size, weight and spacing step is a CSS
  variable in `src/styles/global.css`. The size ladder tops out at 24px and the
  spacing ladder is three structural tokens; anything off those lists is a bug.
- **New pages** — build on `BaseLayout` and put your content in a `.shell`;
  the browser's view transition and the sitemap
  pick them up automatically. A new listing page is `IndexLayout`, not a new
  frame.
- **Imagery** — CDN URLs via the `/img` skill, not files in `public/`. The
  sidebar portrait is `profile.avatar` (currently `null` → neutral tile). Media
  gets a ring (`box-shadow: var(--shadow-ring)`), never a border.
- **SEO** — per-page `title`/`description` via `BaseLayout` props; the JSON-LD
  `@graph` (Person + WebSite + ProfilePage) is derived from `src/consts.ts`.

## Known gaps

The contact form posts JSON to `email-gateway` (`CONTACT_ENDPOINT` in
`src/consts.ts`) and falls back to a `mailto:` link when the request fails.
`/photos` is a stub: the Photography
section ships only if there are real photos worth showing.
```
