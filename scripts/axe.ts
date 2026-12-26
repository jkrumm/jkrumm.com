/**
 * Runs axe-core over the built pages in both colour schemes, the way a reader
 * gets them: a local server on dist/, every request that leaves it aborted, the
 * work-in-progress card off and reduced motion on. Exits 1 on any violation.
 * Run after `bun run build`: `bun run a11y`.
 */
import { existsSync, readdirSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { chromium } from 'playwright'

const dist = resolve('dist')
const axeSource = resolve('node_modules/axe-core/axe.min.js')

// The first page of a collection, so a new project or article is covered without a list here.
function firstChild(section: string): string {
  const dir = join(dist, section)
  const first = existsSync(dir)
    ? readdirSync(dir)
        .filter((name) => statSync(join(dir, name)).isDirectory())
        .sort()[0]
    : undefined
  if (!first) throw new Error(`dist/${section}/ has no page: run bun run build first`)
  return `/${section}/${first}/`
}

const pages = ['/', '/resume/', firstChild('projects'), firstChild('blog')]
for (const path of pages) {
  if (!existsSync(join(dist, path, 'index.html'))) {
    throw new Error(`dist${path}index.html is missing: run bun run build first`)
  }
}

const server = Bun.serve({
  port: 0,
  hostname: '127.0.0.1',
  async fetch(req) {
    const { pathname } = new URL(req.url)
    const rel = pathname.endsWith('/') ? `${pathname}index.html` : pathname
    const target = resolve(dist, `.${decodeURIComponent(rel)}`)
    if (!target.startsWith(`${dist}/`)) return new Response('forbidden', { status: 403 })
    const file = Bun.file(target)
    return (await file.exists()) ? new Response(file) : new Response('not found', { status: 404 })
  },
})
const origin = `http://127.0.0.1:${server.port}`

interface Violation {
  id: string
  impact?: string | null
  help: string
  nodes: { target: unknown[] }[]
}

const browser = await chromium.launch({ channel: 'chrome' })
let failures = 0
try {
  for (const colorScheme of ['light', 'dark'] as const) {
    const context = await browser.newContext({
      colorScheme,
      reducedMotion: 'reduce',
      viewport: { width: 1440, height: 900 },
    })
    await context.addInitScript("localStorage.setItem('jk-wip', 'off')")
    await context.route('**/*', (route) =>
      route.request().url().startsWith(origin) ? route.continue() : route.abort(),
    )
    const page = await context.newPage()
    for (const path of pages) {
      await page.goto(`${origin}${path}`, { waitUntil: 'load' })
      await page.addScriptTag({ path: axeSource })
      const found = await page.evaluate(async () => {
        const axe = (
          window as unknown as {
            axe: { run(root: Document): Promise<{ violations: Violation[] }> }
          }
        ).axe
        const result = await axe.run(document)
        return result.violations.map((v) => ({
          id: v.id,
          impact: v.impact,
          help: v.help,
          nodes: v.nodes.map((n) => ({ target: n.target })),
        }))
      })
      console.log(`${found.length === 0 ? 'ok  ' : 'FAIL'} ${colorScheme} ${path}`)
      for (const v of found) {
        failures += 1
        console.log(`     ${v.impact ?? 'n/a'} ${v.id}: ${v.help}`)
        for (const node of v.nodes) console.log(`       ${node.target.map(String).join(' ')}`)
      }
    }
    await context.close()
  }
} finally {
  await browser.close()
  server.stop(true)
}

if (failures > 0) {
  console.log(`${failures} violation(s)`)
  process.exitCode = 1
} else {
  console.log(`${pages.length * 2} page runs clean`)
}
