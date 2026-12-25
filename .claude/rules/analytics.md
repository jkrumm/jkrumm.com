---
paths:
  - src/scripts/analytics.ts
  - src/components/seo/BaseHead.astro
  - src/consts.ts
---

# Analytics

Self-hosted Umami, cookieless. `UMAMI` in `src/consts.ts` holds `src` (the
renamed `p.js` collector, not `script.js`) and the public `websiteId`;
`BaseHead.astro` renders the `<script>` tag only when `import.meta.env.PROD`
(and `data-domains="jkrumm.com"` keeps local builds out of the stats). The
Umami API (Bearer auth) takes the admin key from the secrets store — never
commit it.

All events live in `src/scripts/analytics.ts`, guarded on `window.umami?.track`
(no-op in dev / when blocked) and starting once per page, when it has loaded. Naming: kebab-case event
names, small flat data objects. Events: `scroll-depth` {path, depth} at
25/50/75/100% · `section-view` {id} for a homepage `section[id]` once half its height or half the viewport's height is visible, whichever comes first ·
`article-read` {path} at the bottom of a guide/blog `<article>` ·
`outbound` {url, label} for any cross-origin link click · `email-click` for any
`mailto:` link · `resume-download` for the résumé PDF link · `theme-change`
{theme} when a click changes `data-theme` on `<html>` (absent = `system`)
· `details-open` {name} for any `<details>` opened (`data-track` or the summary
text) · `preview-hover` {id} for a project row (`[data-slot="site-index-row"]`) hovered ≥600ms ·
`nav-click` {label} for `[data-nav-link]` clicks · `contact-submit` on the
Contact section's form submit. Every navigation loads a document, so Umami counts pageviews itself.
