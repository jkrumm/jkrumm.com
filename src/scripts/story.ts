/**
 * Moves every `[data-story]` diagram with the scroll (Story.astro). The step
 * nearest the reading line is the scene; between two steps the picture is
 * between their scenes. It only writes attributes that `markup` already drew,
 * and it stops listening while no diagram is on screen.
 */
import { stories } from '../diagrams'
import { frame, lines, type Frame, type Story } from '../diagrams/story'

let stop = new AbortController()

interface Drawn {
  group: SVGGElement
  rect: SVGRectElement
  label: SVGTextElement
  sub: SVGTextElement
}

function follow(root: HTMLElement, story: Story, signal: AbortSignal): void {
  const steps = [...root.querySelectorAll<HTMLElement>('[data-step]')]
  const cut = window.matchMedia('(prefers-reduced-motion: reduce)')
  const stacked = window.matchMedia('(max-width: 800px)')

  const nodes = new Map<string, Drawn>()
  for (const group of root.querySelectorAll<SVGGElement>('[data-node]')) {
    const rect = group.querySelector('rect')
    const [label, sub] = group.querySelectorAll('text')
    if (rect && label && sub) nodes.set(group.dataset.node ?? '', { group, rect, label, sub })
  }
  const edges = new Map(
    [...root.querySelectorAll<SVGPathElement>('[data-edge]')].map((path) => [
      path.dataset.edge ?? '',
      path,
    ]),
  )

  const draw = ({ nodes: boxes, edges: paths }: Frame): void => {
    for (const { id, box, opacity, sub } of boxes) {
      const drawn = nodes.get(id)
      if (!drawn) continue
      const at = lines(story.nodes[id]?.tone ?? 'box', box, sub)
      drawn.group.setAttribute('transform', `translate(${box[0]} ${box[1]})`)
      drawn.group.setAttribute('opacity', String(opacity))
      drawn.rect.setAttribute('width', String(box[2]))
      drawn.rect.setAttribute('height', String(box[3]))
      drawn.label.setAttribute('x', String(at.x))
      drawn.label.setAttribute('y', String(at.y))
      drawn.sub.setAttribute('x', String(at.x))
      drawn.sub.setAttribute('y', String(at.subY))
      if (drawn.sub.textContent !== sub) drawn.sub.textContent = sub
    }
    for (const { id, d, opacity } of paths) {
      const path = edges.get(id)
      path?.setAttribute('d', d)
      path?.setAttribute('opacity', String(opacity))
    }
  }

  let shown = -1
  const update = (): void => {
    const line = window.innerHeight * (stacked.matches ? 0.68 : 0.5)
    const centres = steps.map((step) => {
      const box = step.getBoundingClientRect()
      return stacked.matches ? box.top + 60 : box.top + box.height / 2
    })
    let progress = 0
    for (let i = 0; i < centres.length - 1; i++) {
      const [a, b] = [centres[i] ?? 0, centres[i + 1] ?? 0]
      if (line >= b) progress = i + 1
      else if (line > a) {
        progress = i + (line - a) / (b - a)
        break
      }
    }
    const here = Math.round(progress)
    steps.forEach((step, i) => step.toggleAttribute('data-here', i === here))
    const next = cut.matches ? here : progress
    if (Math.abs(next - shown) < 0.002) return
    shown = next
    draw(frame(story, next))
  }

  let waiting = false
  const onScroll = (): void => {
    if (waiting) return
    waiting = true
    requestAnimationFrame(() => {
      waiting = false
      if (!signal.aborted) update()
    })
  }
  let near: AbortController | null = null
  const observer = new IntersectionObserver(([entry]) => {
    near?.abort()
    near = null
    if (!entry?.isIntersecting) return
    near = new AbortController()
    window.addEventListener('scroll', onScroll, { passive: true, signal: near.signal })
    window.addEventListener('resize', onScroll, { signal: near.signal })
    onScroll()
  })
  observer.observe(root)
  signal.addEventListener('abort', () => {
    observer.disconnect()
    near?.abort()
  })
}

document.addEventListener('astro:page-load', () => {
  stop.abort()
  stop = new AbortController()
  for (const root of document.querySelectorAll<HTMLElement>('[data-story]')) {
    const story = stories[root.dataset.story ?? '']
    if (story) follow(root, story, stop.signal)
  }
})
document.addEventListener('astro:before-swap', () => stop.abort())
