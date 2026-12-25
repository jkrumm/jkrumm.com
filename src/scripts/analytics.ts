/**
 * Measurement layer for the site — Umami custom events. A separate module
 * from portfolio.ts (behavior) on purpose: this one only measures, never
 * animates or mutates layout.
 *
 * Everything guards on `window.umami?.track`, so it's a silent no-op in dev
 * or when the script is blocked. Starts once per page, when the page has loaded.
 */

const SCROLL_MILESTONES = [25, 50, 75, 100] as const
const HOVER_MS = 600
const LABEL_MAX = 60

function track(name: string, data?: Record<string, unknown>): void {
  window.umami?.track(name, data)
}

function trimLabel(text: string | null | undefined): string {
  return (text ?? '').trim().replace(/\s+/g, ' ').slice(0, LABEL_MAX)
}

// ---- Scroll depth: 25/50/75/100%, once per milestone per page view --------
function initScrollDepth(): void {
  const path = location.pathname
  const seen = new Set<number>()
  let ticking = false

  const check = (): void => {
    ticking = false
    const doc = document.documentElement
    const scrollable = doc.scrollHeight - doc.clientHeight
    if (scrollable <= 0) return
    const pct = (window.scrollY / scrollable) * 100
    for (const milestone of SCROLL_MILESTONES) {
      if (pct >= milestone && !seen.has(milestone)) {
        seen.add(milestone)
        track('scroll-depth', { path, depth: milestone })
      }
    }
  }

  const onScroll = (): void => {
    if (ticking) return
    ticking = true
    requestAnimationFrame(check)
  }

  window.addEventListener('scroll', onScroll, { passive: true })
  check() // covers a page short enough to already be past a milestone on load
}

// ---- Section views: homepage `section[id]`s, once each ---------------------
// Seen at half its height or half the viewport's, whichever comes first: a
// section over two viewports tall never shows half of itself. The thresholds
// step so such a section still gets a callback below 0.5.
function initSectionViews(): void {
  const sections = [...document.querySelectorAll<HTMLElement>('main section[id]')]
  if (!sections.length) return
  const seen = new Set<string>()
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const id = entry.target.id
        const needed = Math.min(0.5, window.innerHeight / 2 / entry.boundingClientRect.height)
        if (entry.isIntersecting && entry.intersectionRatio >= needed && id && !seen.has(id)) {
          seen.add(id)
          track('section-view', { id })
        }
      }
    },
    { root: null, threshold: Array.from({ length: 51 }, (_, i) => i / 100) },
  )
  sections.forEach((section) => observer.observe(section))
}

// ---- Article read: reached the bottom of a guide/blog `<article>` ---------
// A scroll check, not IntersectionObserver: for an article taller than the
// viewport (the common case) its intersection ratio never reaches 1, so a
// threshold-based observer never fires again after the initial callback.
function initArticleRead(): void {
  const article = document.querySelector('article')
  if (!article) return
  const path = location.pathname
  let done = false
  let ticking = false

  const check = (): void => {
    ticking = false
    if (done) return
    if (article.getBoundingClientRect().bottom <= window.innerHeight + 2) {
      done = true
      track('article-read', { path })
      window.removeEventListener('scroll', onScroll)
    }
  }

  const onScroll = (): void => {
    if (ticking) return
    ticking = true
    requestAnimationFrame(check)
  }

  window.addEventListener('scroll', onScroll, { passive: true })
  check() // covers an article short enough to already show its end on load
}

// ---- Delegated clicks: nav links, email, resume download, outbound --------
function initClicks(): void {
  const onClick = (e: MouseEvent): void => {
    const target = e.target as HTMLElement

    const navLink = target.closest<HTMLAnchorElement>('[data-nav-link]')
    if (navLink) track('nav-click', { label: trimLabel(navLink.textContent) })

    const link = target.closest<HTMLAnchorElement>('a[href]')
    if (!link) return
    const href = link.getAttribute('href') ?? ''

    if (href.startsWith('mailto:')) {
      track('email-click')
      return
    }
    if (href.endsWith('/johannes-krumm-resume.pdf')) {
      track('resume-download')
      return
    }
    try {
      const url = new URL(href, location.href)
      if (url.origin !== location.origin) {
        track('outbound', { url: url.href, label: trimLabel(link.textContent) })
      }
    } catch {
      /* malformed href (e.g. `javascript:`) — ignore */
    }
  }

  document.addEventListener('click', onClick)
}

// ---- Details opened: capture-phase `toggle`, works for any <details> ------
function initDetailsOpen(): void {
  const onToggle = (e: Event): void => {
    const details = e.target as HTMLElement
    if (details.tagName !== 'DETAILS' || !(details as HTMLDetailsElement).open) return
    const summary = details.querySelector('summary')
    const name = trimLabel(details.dataset.track ?? summary?.textContent)
    track('details-open', { name })
  }
  document.addEventListener('toggle', onToggle, true)
}

// ---- Preview hover: a `SiteIndex` row, dwell ≥600ms; the id ends its link --
function initPreviewHover(): void {
  const targets = [...document.querySelectorAll<HTMLElement>('[data-slot="site-index-row"]')]
  if (!targets.length) return
  const timers = new WeakMap<HTMLElement, ReturnType<typeof setTimeout>>()

  const onEnter = (e: PointerEvent): void => {
    const el = e.currentTarget as HTMLElement
    const id = el.querySelector('a')?.getAttribute('href')?.split('/').pop()
    if (!id) return
    timers.set(
      el,
      setTimeout(() => track('preview-hover', { id }), HOVER_MS),
    )
  }
  const onLeave = (e: PointerEvent): void => {
    const el = e.currentTarget as HTMLElement
    const timer = timers.get(el)
    if (timer) clearTimeout(timer)
  }

  targets.forEach((el) => {
    el.addEventListener('pointerenter', onEnter)
    el.addEventListener('pointerleave', onLeave)
  })
}

// ---- Theme change: `data-theme` on <html>, absent while the system decides ---
function initThemeChange(): void {
  const root = document.documentElement
  new MutationObserver(([record]) => {
    const theme = root.dataset.theme ?? 'system'
    if ((record?.oldValue ?? 'system') === theme) return
    // A page restored by the back button re-applies the choice; only a click is a change.
    if (navigator.userActivation && !navigator.userActivation.isActive) return
    track('theme-change', { theme })
  }).observe(root, { attributeFilter: ['data-theme'], attributeOldValue: true })
}

// ---- Contact form submit ----------------------------------------------------
function initContactSubmit(): void {
  const form = document.querySelector<HTMLFormElement>('#contact form')
  if (!form) return
  const onSubmit = (): void => track('contact-submit')
  form.addEventListener('submit', onSubmit)
}

function init(): void {
  initScrollDepth()
  initSectionViews()
  initArticleRead()
  initClicks()
  initDetailsOpen()
  initPreviewHover()
  initThemeChange()
  initContactSubmit()
}

if (document.readyState === 'complete') init()
else window.addEventListener('load', init, { once: true })

export {}
