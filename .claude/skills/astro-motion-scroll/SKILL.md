---
name: astro-motion-scroll
description: Build and debug the jkrumm.com scroll experience — basalt-ui's CSS `reveal`, scroll-spy on the sticky sidebar rail, CSS scroll-driven effects, native sticky-scroll-reveal / scrollytelling (position:sticky, no scroll-hijacking) and cross-document view transitions. Use for any work on section reveals, section pinning/scrubbing, scroll-linked animation, the `.shell` layout, or page transitions in this repo.
---

# astro-motion-scroll

The house knowledge for animating **this** site: what already works here and the traps.

**Stack facts.** Static Astro 7, Bun runtime. No hydrated island and **no animation library and no router**:
motion is CSS, pages are loaded by the browser. basalt-ui parts render at build time. **The page uses
DOCUMENT scroll** — there is no inner scroll container.

## The one rule everything hangs on

Every navigation loads a document. A script starts **once per page** (a module script runs after parsing):
no lifecycle events, no teardown. A page the back button restores from memory (`pageshow` with
`persisted`) keeps its DOM and listeners; only state stored elsewhere (the scheme) needs re-reading
(`BaseLayout.astro`).

## 1. Golden rules

- **CSS first.** A reveal or a scroll-linked effect is a CSS scroll-driven animation. JS only where the
  picture itself must be rewritten (`story.ts`).
- **No observer root, no scroll container.** Document scroll: `IntersectionObserver` takes `root: null`
  (or none). An ancestor with `overflow: hidden` or `auto` captures a `view()` timeline and the element
  never moves; use `overflow: clip`.
- **Transform + opacity only.** Never animate `width/height/top/left`.
- **Reduced motion is not optional.** CSS motion sits under `prefers-reduced-motion: no-preference`
  (basalt's utilities do); JS guards with `matchMedia`.
- **The motion budget is two behaviours** plus the pictures: reveals and scroll-spy. Scroll-linked effects
  are reveals, the article progress line (`ArticleLayout.astro`) and `<Story>` diagrams.

## 2. Page transitions

The browser's own, cross-document: basalt-ui's sheet declares `@view-transition { navigation: auto }`
under `prefers-reduced-motion: no-preference`. Nothing in this repo declares it again. A browser without
it loads the next page at once.

## 3. Scroll reveals

Put basalt's `reveal` class on the element (`basalt-ui docs motion`): `animation-timeline: view()`, done
35% of the way into the viewport. Nothing is hidden by CSS or JS at rest, so without scripts, without
support or under reduced motion the content stands there. No delays or stagger: the scroll position is
the clock.

With basalt-ui 3.51.0 the built site drops the rule (the CSS minifier folds `animation-timeline` into the
shorthand), so content stands still in production. Filed to basalt-ui (software-factory Issue 10079); do not
patch it here, and check `animationName` on the built site after a bump.

## 4. Screenshots

A full-page capture shows everything below the viewport unrevealed; `bun run shots` (`basalt-ui shot` over
`dist/`, so build first) asks for reduced motion.

## 5. Layout: one borderless `.shell` grid on document scroll

The site is a **document, not a dashboard**: a sticky identity rail on the left,
one content column on the right, and nothing between them but 64px of air. There
is **one** layout — `.shell` in `src/styles/global.css` — and every surface uses
it: homepage, articles, and the guide/blog indexes.

```
[full-start] 1fr | [side] --sidebar-w 212px | --gutter 64px | [main] --content-w 680px | 1fr [full-end]
```

`.shell > *` defaults to `grid-column: main`; `.shell > .sidebar` takes `side` and
is `position: sticky; top: var(--page-top)`; `.bleed` escapes to `full`. Reading
surfaces widen by overriding `--content-w: var(--reading-w)` (720px) on their own
shell — not by building a second frame. Below 900px the grid collapses to a
single `full` column and the rail becomes the first static block.

**`align-self: start` on the rail is load-bearing.** Without it the grid stretches
the sidebar to full row height and `position: sticky` silently does nothing. This
is the single most common way to break the rail.

**Document scroll, no stage.** No `overflow-y: auto` container, no
`scroll-snap-type`, no `min-height: 100svh` sections. `html` carries
`scrollbar-gutter: stable`, `scroll-behavior: smooth` (reduced-motion → `auto`)
and `scroll-padding-top: var(--space-block)` so anchored sections clear the top.

### The invariants (why this layout can't drift back)

- **Borderlessness is enforced at the reset**, not by discipline:
  `*,*::before,*::after { border: 0 solid }`. A border exists only where something
  opts in with an explicit width.
- **Hairline budget: 2, site-wide.** The `flex: 1` rule beside each year of the blog index
  group (`Writing.astro`, `RowList.astro`) and the footer top edge
  (`SiteFooter.astro`), both `var(--divider)`. A third hairline is a bug — no
  exception for a TOC, a prev/next block, or a table of contents rail.
- **Ring, not border**, wherever an object genuinely needs an edge — media, code
  blocks, the sidebar avatar: `box-shadow: var(--shadow-ring)`. The token is
  outset in light and **inset** in dark (different constructions, one name).
  Never hand-write the shadow.
- **Separation, ranked**: whitespace (`--space-section` 96 / `--space-block` 24 /
  `--space-row` 8, applied as grid/flex `gap` so nothing collapses or doubles) →
  the ink ramp (`--ink` titles/`<strong>` · `--ink-2` body · `--muted` supporting
  · `--faint` meta) → right-aligned tabular metadata that makes a list read as a
  table without one.
- **Size ceiling 24px.** Ladder is `--text-xs` 13 / `--text-sm` 14 / `--text-md`
  16 / `--text-lg` 20 / `--text-xl` 24, and the heading scale is killed in the
  reset (`h1..h6 { font-size: inherit; font-weight: inherit }`) so every heading
  opts back in per role. Hierarchy comes from weight (`--w-body`/`--w-med`/
  `--w-strong`) and ink, never size. Section labels are deliberately *quieter*
  than the rows beneath them.
- **Mono for data only** — dates, years, versions, stack lines, code. `.mono` and
  `<time>` already carry `tabular-nums` + `'zero' 0`.
- **Accent budget: 3.** The `aria-current` nav dot, `:focus-visible`,
  `::selection` — plus links inside `.basalt-prose`. Nowhere else.
- **One hover vocabulary**, all inside `@media (hover: hover)`: `.plate` (bleed
  plate — negative inline margin equal to the padding, so the hover surface
  extends past the text column and nothing reflows), `.u` (always-on faint
  underline that darkens; colour and geometry never change), `.dim-group`
  (siblings recede to `--faint`, the hovered item returns to `--ink`). No scale,
  no translate, no per-row shadow, no colour inversion.

### What died (do not import, reference, or rebuild)

`PageBox.astro`, `SectionShell.astro`, `Grid.astro`, `Cell.astro`,
`SectionHeader.astro`, `Chip.astro`, `CompactHeader.astro`, `StickyFooter.astro`,
the `#jk-scroll` container, the `--line`/`--hairline`/`--bar-*`/`--maxw` tokens,
and the **fail-toward-line-colour** invariant that governed all of them. The
"three surface modes" split (homepage stage vs two off-stage surfaces) is gone
with it — there is one shell, so a listing page is `IndexLayout` and an article is
`ArticleLayout`, both on the same grid.

### The current surfaces

| Surface | Layout | Rail contents |
|-|-|-|
| Homepage | `index.astro` → `.shell` + `main.stack` | `Sidebar.astro` — avatar, name/title, bio, section nav, links, theme toggle |
| Article | `ArticleLayout.astro`, `--content-w: var(--reading-w)` | table of contents (only when ≥2 headings) |
| Index (guide/blog) | `IndexLayout.astro` | stat rows (count / reading time / latest) |

Every rail is `.sidebar`, so all three share one sticky position and one mobile
collapse. A fourth surface is a new page on `.shell` with something in `side` —
not a new frame.

## 6. Pinned / scroll-scrubbed sections — sticky-scroll-reveal (reference pattern)

> **Not currently shipped anywhere** (retired from Experience 2026-07-06; the
> Experience accordion that replaced it was itself deleted in the 2026-07-27
> borderless redesign — Experience is now a plain two-track date/content grid with
> no JS at all). The knowledge below is kept as the reference for any *future*
> pinned/scrub section. Anything here that mentions a scroll container predates
> document scroll and must be adapted: `scroll()` now takes no `container`, and
> progress is measured against `window.scrollY` / the document.

The one principle that governs every pinned/scrub effect:

> **Every pixel of scroll distance must be real content or a viewport-filling
> visual. Never scroll past nothing.** The "static empty panel" (a sub-viewport
> card pinned in a tall *empty spacer* runway) is the universal anti-pattern —
> it cost three failed Experience iterations before the fix.

**The pattern:** the native **sticky-scroll-reveal / scrollytelling** pattern
(The Pudding / scrollama / Aceternity). A 2-col grid: the **chapters** (compact,
self-contained, ≈content height) are stacked real content that *provides the
scroll distance*; beside them a **slim side-beam rail** (a thin filling spine +
one dot per chapter — NOT a wide text column) is `position: sticky` and pins while
the chapters scroll past. One scroll listener maps the pinned travel
0→1 to the beam `scaleY` + active-dot highlight. Both sides always show content →
no dead panel.

**Why slim, not a wide rail:** with only 3 sparse items a full-width sticky rail
reads *empty* (3 labels spread over a viewport-tall column). A slim beam (~64px,
spine + dots) reads as an intentional progress rail at any density, and the
identity lives in the (filled) cards. Verified by screenshotting the real render
at mid-scrub, not by reasoning — the wide-rail version looked broken until seen.

**Geometry (the sticky-pin identity):** pinned travel `track =
wrapper.offsetHeight − sticky.offsetHeight` (NOT − viewport). The wrapper must be
REAL content, not a synthetic surplus. `pinStart = sectionTop − pinTop`;
`p = clamp((scrollY − pinStart) / track)`. Read sticky offsets from a plain px
token (e.g. `--page-top`) — never parse a `calc()` custom property, which returns
an unresolved string. The sticky child MUST be `align-self: start` in the grid (a
stretched item can't stick — same trap as the sidebar rail, §5). Fallback
<900px / reduced-motion / no-JS: rail hidden, chapters stack.

**Do NOT reach for a scroll-hijack library** (GSAP `pin:true` pin-spacer, Lenis /
Locomotive virtual scroll, fullPage.js) — native `position:sticky` gives pinning
for free and keeps the scrollbar/keyboard/find-in-page/reduced-motion intact.
Full pattern catalog, the hijack-library breakdown, the a scroll listener API
cheatsheet, and the 2026 CSS scroll-driven-animation state:
**`references/scroll-interaction-patterns.md`** (the house scroll bible).

## Repo decisions / gotchas (already validated here)

- **Borderless document, not bento.** One `.shell` grid, borders zeroed at the
  reset, two hairlines site-wide, ring-not-border on media, hierarchy from weight
  + ink at a 24px ceiling (§5). This superseded the continuous-bento /
  fail-toward-line model, which superseded per-section borders and the no-wrapper
  layout before it. Design reference and the rationale for every decision:
  **`docs/inspiration.md`**.
- **Document scroll, no container.** Every `{ root: scroller }` /
  `{ container: scroller }` argument is gone. Reintroducing one gives you an
  observer that never fires and no error.
- **Prefer CSS-only for scroll-linked effects.** The article progress line is
  `animation-timeline: scroll(root block)` with **longhands, not the `animation`
  shorthand** — a minifier folding `animation-timeline` into the shorthand is
  spec-invalid and silently drops it. Browsers without scroll-driven animations
  leave it at `scaleX(0)`; reduced motion `display:none`s it.
- **`svh`, not `vh`**, wherever a viewport unit is still needed. `100vh` jumps as
  the mobile URL bar shows/hides.
- **No scroll-snap, period.** Mandatory snap is for slides/carousels, not
  content portfolios — research unanimous (Smashing Mag, MDN, web.dev). Even
  proximity snap is a half-measure. No snap anywhere.
- **No scroll-hijack libraries.** GSAP / Lenis / fullPage.js / Locomotive are
  not dependencies and won't be — they fight native scroll and add weight for
  an effect the site gets from native `position:sticky` + a scroll listener
  alone. GSAP `pin:true` injects a `pin-spacer` + `position:fixed`; Lenis /
  Locomotive replace native scroll with a lerp'd `requestAnimationFrame`
  transform (breaking scrollbar/keyboard/find-in-page/momentum). Full teeth-y
  breakdown in `references/scroll-interaction-patterns.md`.
- **After a big multi-file edit, verify against `bun run build` / a restarted dev
  server — not the hot-reloaded page.** Vite HMR can silently drop scoped-`<style>`
  updates: stale CSS looked like a real layout bug (transparent header, inset
  sections) but the source and `dist/` were correct. Confirm computed styles or
  the built CSS before "fixing" phantom bugs. Touching the stale file forces a
  re-transform; a restart is the guaranteed clear.

## Self-learning loop (do this every time)

This skill improves by use. **Every animation/scroll task on this repo MUST end
by appending a dated entry to `LEARNINGS.md`** in this folder — what worked, what
didn't, any gotcha, and (for POCs) the verdict. Append-only; newest at
the bottom. Periodically these entries get **distilled up** into this SKILL.md
body (and stale ones pruned) so the skill stays the source of truth and
LEARNINGS stays the running log. This is deliberate, not automatic: it's the last
step of the task, not a background process.

## Guardrails

- **No animation dependencies.** CSS and the platform.
- **No new borders.** The reset zeroes them; the budget is two hairlines. If a
  change seems to need a third, it needs whitespace or an ink step instead.
- **`bun run build` stays green** (`astro check` + build, 0 errors/warnings) if
  you touch source.
- **English only. No AI/tool attribution anywhere.**
- **Verify version-sensitive APIs** (`animation-timeline`, view transitions) via `/research` before
  relying on them — don't code from memory.

## Reference files

- `references/scroll-interaction-patterns.md` — **the house scroll bible**: the
  no-empty-runway principle (its Motion snippets predate 23 December 2026), native-vs-hijack (library breakdown), the pattern
  catalog, CSS scroll-driven state (2026),
  a11y. Read before any pinned/scrub work.
- `references/scroll-snap.css` — **historical**: the snap stage + `#jk-scroll`
  (reverted July 2026, container deleted July 2026). Reference only; nothing in
  it is current.
- `references/scroll-narrative.md` — **historical**: superseded `view-timeline`
  POC, written against the `#jk-scroll` container.
- `LEARNINGS.md` — running log; read before starting, append after finishing.
