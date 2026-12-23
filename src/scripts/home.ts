/**
 * The home page's own behaviour, two things:
 *   - the day charts' shared cursor (`[data-days]`, DayChart.astro)
 *   - the open project: which row's panel stands beside the list
 *     (`[data-projects]`, ProjectRow.astro)
 *
 * Without this script the charts are pictures with their totals, and the first
 * project's panel is the open one. Set up on every page load, torn down before
 * a swap, like portfolio.ts.
 */
let stop = new AbortController()

type Reading = [date: string, commits: string, tokens: string]

function initCharts(signal: AbortSignal): void {
  const wrapper = document.querySelector<HTMLElement>('[data-days]')
  if (!wrapper) return
  const readings = JSON.parse(wrapper.dataset.days ?? '[]') as Reading[]
  const outputs = new Map(
    [...wrapper.querySelectorAll<HTMLElement>('[data-readout]')].map((el) => [
      el.dataset.readout ?? '',
      el,
    ]),
  )
  const day = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' })

  const read = (event: PointerEvent): void => {
    const plot =
      event.target instanceof Element
        ? event.target.closest('[data-chart]')?.querySelector('.plot')
        : null
    if (!plot || readings.length === 0) return
    const box = plot.getBoundingClientRect()
    const share = Math.min(Math.max((event.clientX - box.left) / box.width, 0), 0.9999)
    const index = Math.floor(share * readings.length)
    const [date, commits, tokens] = readings[index] ?? ['', '', '']
    const name = day.format(new Date(date))
    wrapper.style.setProperty('--at', String((index + 0.5) / readings.length))
    wrapper.toggleAttribute('data-reading', true)
    outputs.get('commits')?.replaceChildren(`${name} · ${commits}`)
    outputs.get('tokens')?.replaceChildren(`${name} · ${tokens}`)
  }
  const rest = (): void => {
    wrapper.removeAttribute('data-reading')
    for (const el of outputs.values()) el.textContent = el.dataset.resting ?? ''
  }
  wrapper.addEventListener('pointermove', read, { signal })
  wrapper.addEventListener('pointerdown', read, { signal })
  wrapper.addEventListener('pointerleave', rest, { signal })
}

function initProjects(signal: AbortSignal): void {
  const list = document.querySelector<HTMLElement>('[data-projects]')
  if (!list) return

  // The first project's picture waits until somebody can see it move.
  list.toggleAttribute('data-waiting', true)
  const seen = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return
      list.removeAttribute('data-waiting')
      seen.disconnect()
    },
    { rootMargin: '0px 0px -45% 0px' },
  )
  seen.observe(list)
  signal.addEventListener('abort', () => seen.disconnect())

  const beside = window.matchMedia('(min-width: 1081px) and (hover: hover)')

  const place = (row: HTMLElement): void => {
    const panel = row.querySelector<HTMLElement>('.panel')
    if (!panel) return
    const from = list.getBoundingClientRect().top
    const wanted = row.getBoundingClientRect().top - from
    const room = list.offsetHeight - panel.offsetHeight
    list.style.setProperty('--y', `${Math.round(Math.max(0, Math.min(wanted, room)))}px`)
  }

  const open = (row: HTMLElement): void => {
    if (!beside.matches || row.hasAttribute('data-active')) return
    list.querySelector('[data-active]')?.removeAttribute('data-active')
    row.setAttribute('data-active', '')
    place(row)
  }

  // A pointer crossing rows on its way to the panel must not switch it: a row
  // opens after a short rest on it.
  let timer = 0
  const rowOf = (target: EventTarget | null): HTMLElement | null =>
    target instanceof Element && !target.closest('.panel')
      ? target.closest<HTMLElement>('[data-project]')
      : null
  list.addEventListener(
    'pointerover',
    (event) => {
      window.clearTimeout(timer)
      const row = rowOf(event.target)
      if (row) timer = window.setTimeout(() => open(row), 70)
    },
    { signal },
  )
  list.addEventListener(
    'focusin',
    (event) => {
      const row = rowOf(event.target)
      if (row) open(row)
    },
    { signal },
  )
  list.addEventListener(
    'click',
    (event) => {
      if (!(event.target instanceof Element)) return
      const button = event.target.closest<HTMLButtonElement>('[data-more]')
      const row = button?.closest<HTMLElement>('[data-project]')
      if (!button || !row) return
      const opened = row.toggleAttribute('data-open')
      // Under its row the panel's picture moves from the moment it opens.
      row.toggleAttribute('data-active', opened)
      button.setAttribute('aria-expanded', String(opened))
    },
    { signal },
  )
  signal.addEventListener('abort', () => window.clearTimeout(timer))
}

document.addEventListener('astro:page-load', () => {
  stop.abort()
  stop = new AbortController()
  initCharts(stop.signal)
  initProjects(stop.signal)
})
document.addEventListener('astro:before-swap', () => stop.abort())

export {}
