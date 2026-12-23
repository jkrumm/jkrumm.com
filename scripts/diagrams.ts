/**
 * Writes every scene of every diagram in `src/diagrams/` as two files for a
 * README, one per colour scheme:
 *
 *   bun run diagrams           → public/diagrams/<id>-<scene>.{light,dark}.svg
 *   bun run diagrams --check   → exit 1 when a file is not what the spec draws
 *
 * The files stand still: only the page's own diagrams move. Colours are the
 * site's own tokens, read from global.css. In a README:
 *
 *   <picture>
 *     <source media="(prefers-color-scheme: dark)" srcset="https://jkrumm.com/diagrams/setup-5.dark.svg">
 *     <img src="https://jkrumm.com/diagrams/setup-5.light.svg" alt="…">
 *   </picture>
 */
import { stories } from '../src/diagrams'
import { markup, WIDTH } from '../src/diagrams/story'

const OUT = new URL('../public/diagrams/', import.meta.url)
const css = await Bun.file(new URL('../src/styles/global.css', import.meta.url)).text()
const styles = await Bun.file(new URL('../src/styles/diagram.css', import.meta.url)).text()
const look = styles.slice(0, styles.indexOf('@media (prefers-reduced-motion'))

/** The colour tokens of one theme block, and nothing else of it. */
function colours(selector: string): string {
  const block = css.slice(
    css.indexOf(`\n${selector} {`),
    css.indexOf('\n}', css.indexOf(`\n${selector} {`)),
  )
  const found = [...block.matchAll(/^\s*(--[\w-]+):\s*((?:#|color-mix)[^;]+);/gm)]
  if (found.length === 0) throw new Error(`diagrams: no colours under ${selector} in global.css`)
  return found.map(([, name, value]) => `${name}:${value}`).join(';')
}

const light = colours(':root')
const themes = { light, dark: `${light};${colours("[data-theme='dark']")}` }
const checking = process.argv.includes('--check')
const stale: string[] = []
let count = 0

for (const story of Object.values(stories)) {
  for (const [i, scene] of story.scenes.entries()) {
    for (const [theme, vars] of Object.entries(themes)) {
      const name = `${story.id}-${i + 1}.${theme}.svg`
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" class="diagram" viewBox="0 0 ${WIDTH} ${story.height}" width="${WIDTH}" height="${story.height}" role="img" aria-label="${story.title}: ${scene.title}"><style>svg{${vars};--sans:ui-sans-serif,system-ui,-apple-system,"Segoe UI",Helvetica,Arial,sans-serif}\n${look}</style><rect class="ground" width="${WIDTH}" height="${story.height}" rx="14" style="fill:var(--panel);stroke:none"/>${markup(story, i)}</svg>\n`
      const file = Bun.file(new URL(name, OUT))
      count++
      if (!checking) await Bun.write(file, svg)
      else if (!(await file.exists()) || (await file.text()) !== svg) stale.push(name)
    }
  }
}
if (stale.length > 0) {
  console.error(`diagrams: ${stale.join(', ')} differ from the spec; run bun run diagrams`)
  process.exit(1)
}
console.log(`diagrams: ${count} files ${checking ? 'match' : 'written'}`)
