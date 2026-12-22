/**
 * A diagram that changes from scene to scene. One spec, three uses: the page
 * draws scene 1 at build time, src/scripts/story.ts moves it with the scroll,
 * and scripts/diagrams.ts writes any scene as light and dark SVG files for a
 * README. All three call `frame`, so they cannot draw different things.
 *
 * A node keeps its id through every scene: that is what makes it travel and
 * grow instead of being replaced. The canvas is 480 wide, so labels stay
 * readable on a phone.
 */
export type Box = [x: number, y: number, w: number, h: number]
export type Tone = 'box' | 'zone' | 'accent' | 'good'

export interface Node {
  label: string
  sub?: string
  tone?: Tone
}

export interface Scene {
  title: string
  text: string
  /** Where each visible node stands. A node that is not named here is not there. */
  at: Record<string, Box>
  /** `from>to`. */
  edges?: string[]
  /** Nodes this scene is about; the others step back. Empty: all of them. */
  lit?: string[]
  /** Another second line for a node in this scene. */
  subs?: Record<string, string>
}

export interface Story {
  id: string
  title: string
  height: number
  nodes: Record<string, Node>
  scenes: Scene[]
}

export const WIDTH = 480

export interface NodeFrame {
  id: string
  box: Box
  opacity: number
  sub: string
}
export interface EdgeFrame {
  id: string
  d: string
  opacity: number
}
export interface Frame {
  nodes: NodeFrame[]
  edges: EdgeFrame[]
}

const DIM = 0.38
const clamp = (value: number) => Math.min(Math.max(value, 0), 1)
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
/** Still for the first and last quarter between two scenes, so a scene can be read. */
const travel = (t: number) => {
  const inner = clamp((t - 0.25) / 0.5)
  return inner * inner * (3 - 2 * inner)
}
const r = (value: number) => Math.round(value * 10) / 10

/** From the side of `a` that faces `b` to the side of `b` that faces `a`. */
export function route(a: Box, b: Box): string {
  const [ax, ay, aw, ah] = a
  const [bx, by, bw, bh] = b
  const gapX = Math.max(bx - (ax + aw), ax - (bx + bw))
  const gapY = Math.max(by - (ay + ah), ay - (by + bh))
  /** Two boxes that overlap along an axis are joined by a straight line where they do. */
  const shared = (p: number, pl: number, q: number, ql: number) => {
    const from = Math.max(p, q)
    const to = Math.min(p + pl, q + ql)
    return to - from > 12 ? (from + to) / 2 : null
  }
  // Sideways as soon as there is room for the curve: a line leaving at the side
  // passes the boxes stacked between two far ones.
  if (gapX >= 32 || gapX >= gapY) {
    const right = bx > ax
    const x1 = right ? ax + aw : ax
    const x2 = right ? bx - 3 : bx + bw + 3
    const line = shared(ay, ah, by, bh)
    const y1 = line ?? ay + ah / 2
    const y2 = line ?? by + bh / 2
    const mid = (x1 + x2) / 2
    return `M${r(x1)} ${r(y1)}C${r(mid)} ${r(y1)} ${r(mid)} ${r(y2)} ${r(x2)} ${r(y2)}`
  }
  const down = by > ay
  const y1 = down ? ay + ah : ay
  const y2 = down ? by - 3 : by + bh + 3
  const line = shared(ax, aw, bx, bw)
  const x1 = line ?? ax + aw / 2
  const x2 = line ?? bx + bw / 2
  const mid = (y1 + y2) / 2
  return `M${r(x1)} ${r(y1)}C${r(x1)} ${r(mid)} ${r(x2)} ${r(mid)} ${r(x2)} ${r(y2)}`
}

/** The picture at `progress`: 0 is the first scene, 1.5 halfway between the second and third. */
export function frame(story: Story, progress: number): Frame {
  const last = story.scenes.length - 1
  const at = Math.min(Math.max(progress, 0), last)
  const index = Math.min(Math.floor(at), Math.max(last - 1, 0))
  const from = story.scenes[index]
  const to = story.scenes[Math.min(index + 1, last)]
  if (!from || !to) return { nodes: [], edges: [] }
  const t = travel(at - index)

  const shine = (scene: Scene, id: string) =>
    scene.lit?.length && !scene.lit.includes(id) ? DIM : 1
  /** Gone in the first half, new in the second, so two pictures never overlap. */
  const fade = (before: boolean, after: boolean, a: number, b: number) =>
    before && after
      ? lerp(a, b, t)
      : before
        ? a * clamp(1 - t * 2)
        : after
          ? b * clamp(t * 2 - 1)
          : 0

  const boxes = new Map<string, Box>()
  const nodes = Object.entries(story.nodes).map(([id, node]): NodeFrame => {
    const a = from.at[id]
    const b = to.at[id]
    const box: Box =
      a && b
        ? [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t), lerp(a[3], b[3], t)]
        : (a ?? b ?? [0, 0, 0, 0])
    boxes.set(id, box)
    const scene = t < 0.5 ? from : to
    return {
      id,
      box,
      opacity: fade(Boolean(a), Boolean(b), shine(from, id), shine(to, id)),
      sub: scene.subs?.[id] ?? node.sub ?? '',
    }
  })

  const edges = edgesOf(story).map((id): EdgeFrame => {
    const [a = '', b = ''] = id.split('>')
    const start = boxes.get(a)
    const end = boxes.get(b)
    const before = from.edges?.includes(id) ?? false
    const after = to.edges?.includes(id) ?? false
    return {
      id,
      d: start && end ? route(start, end) : '',
      opacity: fade(before, after, 1, 1),
    }
  })
  return { nodes, edges }
}

export function edgesOf(story: Story): string[] {
  return [...new Set(story.scenes.flatMap((scene) => scene.edges ?? []))]
}

/** Where a node's two lines stand inside its box. */
export function lines(tone: Tone, box: Box, sub: string): { x: number; y: number; subY: number } {
  const [, , w, h] = box
  if (tone === 'zone') return { x: 14, y: 24, subY: 42 }
  return { x: w / 2, y: sub ? h / 2 - 3 : h / 2 + 5, subY: h / 2 + 14 }
}

/** A spec that names a node it does not have, or leaves the canvas, fails the build. */
export function check(story: Story): void {
  for (const [i, scene] of story.scenes.entries()) {
    const where = `diagram ${story.id}, scene ${i + 1}`
    for (const [id, [x, y, w, h]] of Object.entries(scene.at)) {
      if (!story.nodes[id]) throw new Error(`${where}: no node ${id}`)
      if (x < 0 || y < 0 || x + w > WIDTH || y + h > story.height)
        throw new Error(`${where}: ${id} leaves the canvas`)
    }
    for (const id of [
      ...(scene.edges ?? []).flatMap((edge) => edge.split('>')),
      ...(scene.lit ?? []),
      ...Object.keys(scene.subs ?? {}),
    ]) {
      if (!scene.at[id]) throw new Error(`${where}: ${id} is named but not placed`)
    }
  }
}

const escape = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** The SVG's inner markup at one moment. Colours come from the classes. */
export function markup(story: Story, progress: number): string {
  check(story)
  const { nodes, edges } = frame(story, progress)
  const draw = ({ id, box, opacity, sub }: NodeFrame): string => {
    const node = story.nodes[id]
    if (!node) return ''
    const tone = node.tone ?? 'box'
    const at = lines(tone, box, sub)
    return (
      `<g class="node ${tone}" data-node="${id}" transform="translate(${r(box[0])} ${r(box[1])})" opacity="${r(opacity)}">` +
      `<rect width="${r(box[2])}" height="${r(box[3])}" rx="${tone === 'zone' ? 12 : 8}"/>` +
      `<text class="label" x="${r(at.x)}" y="${r(at.y)}">${escape(node.label)}</text>` +
      `<text class="sub" x="${r(at.x)}" y="${r(at.subY)}">${escape(sub)}</text></g>`
    )
  }
  const isZone = (id: string) => story.nodes[id]?.tone === 'zone'
  return [
    `<defs><marker id="${story.id}-head" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path class="head" d="M1 1L9 5L1 9z"/></marker></defs>`,
    ...nodes.filter((n) => isZone(n.id)).map(draw),
    ...edges.map(
      (edge) =>
        `<path class="edge" data-edge="${edge.id}" d="${edge.d}" opacity="${r(edge.opacity)}" marker-end="url(#${story.id}-head)"/>`,
    ),
    ...nodes.filter((n) => !isZone(n.id)).map(draw),
  ].join('')
}
