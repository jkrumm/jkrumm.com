---
paths:
  - src/scripts/**
  - src/styles/**
  - src/components/**
---

# Animation invariants (jkrumm.com)

Always-apply rules for any scroll/animation work. The **how** lives in the
`astro-motion-scroll` skill and its `references/`; these are the non-negotiables.

- **Transform + opacity only.** Never animate `width/height/top/left/margin`.
  Use `transform` (translate/scale) and `opacity` so work stays on the compositor.
- **`prefers-reduced-motion` always honored.** CSS motion sits under
  `prefers-reduced-motion: no-preference` (basalt's `reveal` and view transition do); a JS animation
  guards with `matchMedia`.
- **A script starts once per page.** No router: every navigation loads a document, so no lifecycle
  events and no teardown.
- **Document scroll — observers take no root.** The page scrolls the document, not an inner container.
  `IntersectionObserver` gets `root: null` (or none); an `overflow: hidden`/`auto` ancestor captures a
  `view()` timeline, so clip with `overflow: clip`.
- **Nothing is hidden at rest.** Reveals are basalt's `reveal` class (a CSS scroll-driven animation);
  without scripts, support or motion the content stands there.
- **Motion budget.** Everywhere: reveals (`reveal`, CSS) and scroll-spy (`portfolio.ts`). Home page: the
  charts draw once, and one project picture moves, the open one (`ProjectScene.astro`).
  Articles: the CSS-only progress line, and `<Story>` diagrams, the site's only
  scroll-linked JS (`story.ts`; he asked for pictures that change with the scroll,
  22 December 2026). It writes SVG attributes, listens only while a diagram is on screen and
  cuts instead of travelling under reduced motion. No hero collapse, no bar fade, no JS
  progress bar.
- **No animation library, no scroll-hijack library.** CSS and native scroll; a dependency needs a proof
  that they cannot do it. (No scroll-snap anywhere — see the skill.)

Scroll-spy is generic, not per-surface: it drives every `a[data-nav-link]` whose
`href="#…"` resolves to an element on the page (`getElementById`, not a
`[data-section]` marker). One implementation lights up both the homepage section
nav and an article's h2/h3 TOC in the Sidebar rail; the active target is the last
one whose top has crossed a line near the top of the viewport, so the last heading
wins at the bottom of the page. No second, TOC-specific `aria-current` exists.

See the `astro-motion-scroll` skill for the working patterns and `LEARNINGS.md`.
