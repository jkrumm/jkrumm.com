---
paths:
  - src/data/**
  - src/content/**
  - public/**
---

# Content

Edit typed modules in `src/data/`; the layout doesn't change. Design tokens
(all colors, type, spacing, the shell's column widths) are CSS variables in
`src/styles/global.css`.

**Career data has one source: `src/data/career/`** (`facts.ts` + generic
`targets.ts`). The homepage Experience, `/resume`, the
committed PDF (`public/johannes-krumm-resume.pdf`) and the LinkedIn copy are
all derived from it; the project list on both pages is the registry
(`src/data/registry/`, through `ProjectRegistry.astro`) — never hand-edit `experience.ts`. Use the **`career` skill** for any résumé, LinkedIn or positioning work.
After changing anything the `default` target shows, run `bun run resume default`
and commit the regenerated PDF with it. The print sheet
(`src/components/resume/ResumeSheet.astro`) is a paper document with its own
type system in pt (Source Serif 4, `--font-serif`, used nowhere else) — the
layout invariants in `layout.md` do not apply to it. This repo is public: no
phone, address or private email in `facts.ts`.

The home page's own sentences are in `src/data/copy.ts`, the strip above Experience in
`src/data/timeline.ts`. Its numbers are snapshots and its diagrams are specs: AGENTS.md
§ Numbers and diagrams.

## Images / CDN

- **Content/article images** → CDN URLs (`blog/` prefix, readable names,
  uploaded via the `/img` skill), passed straight into `Figure.astro`'s `src`
  prop — it's a bare `<img src>`, no `astro:assets` pipeline. Don't add files
  to `public/` for these.
- **Anything scrapers/unfurlers read** (OG images, RSS) must use an `f:jpg`
  rendition, never `@jpg` — Cloudflare ignores `Vary: Accept`, so a
  format-negotiated URL can get cache-poisoned to AVIF for old clients.
- `public/` stays for the favicon, small SVG diagrams, and the current OG
  image (`og.png`, wired via `SITE.ogImage` in `src/consts.ts`, passed by
  `BaseHead.astro` to basalt's `SiteHead`, which resolves it absolute). Migrating `og.png` to the CDN
  (`rs:fill:1200:630/f:jpg`) is an optional follow-up, not done yet.
