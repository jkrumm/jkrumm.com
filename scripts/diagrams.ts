/**
 * Writes every scene of every diagram in `src/diagrams/` as two files for a
 * README, one per colour scheme:
 *
 *   bun run diagrams           → public/diagrams/<id>-<scene>.{light,dark}.svg
 *   bun run diagrams --check   → exit 1 when a file is not what the spec draws, or no spec draws it
 *
 * The files stand still: only the page's own diagrams move. Colours are the
 * site's own tokens: basalt's from tokens.css, their names here from global.css. In a README:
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
const basalt = await Bun.file(new URL('../src/styles/tokens.css', import.meta.url)).text()
const styles = await Bun.file(new URL('../src/styles/diagram.css', import.meta.url)).text()
const look = styles
  .slice(0, styles.indexOf('@media (prefers-reduced-motion'))
  .replace(/\/\* stylelint-[\s\S]*?\*\/\n/g, '')

/** Every custom property a rule block declares. */
function declared(sheet: string, selector: string): Map<string, string> {
  const at = sheet.indexOf(selector)
  const block = sheet.slice(sheet.indexOf('{', at) + 1, sheet.indexOf('}', at))
  const found = [...block.matchAll(/(--[\w-]+):\s*([^;]+);/g)]
  if (at < 0 || found.length === 0) throw new Error(`diagrams: no tokens under ${selector}`)
  return new Map(found.map(([, name = '', value = '']) => [name, value]))
}

/** The tokens the diagram's look reads, each with the ones its own value reads. */
function colours(scheme: 'light' | 'dark'): string {
  const known = new Map([
    ...declared(css, '\n:root {'),
    ...declared(basalt, `:root[data-theme='${scheme}'] {`),
  ])
  const used = new Map<string, string>()
  const take = (text: string): void => {
    for (const [, name = ''] of text.matchAll(/var\((--[\w-]+)/g)) {
      const value = known.get(name)
      if (value === undefined || used.has(name)) continue
      used.set(name, value)
      take(value)
    }
  }
  take(`${look} var(--panel)`)
  used.delete('--sans')
  return [...used].map(([name, value]) => `${name}:${value}`).join(';')
}

const themes = { light: colours('light'), dark: colours('dark') }
const checking = process.argv.includes('--check')
const stale: string[] = []
const drawn = new Set<string>()

for (const story of Object.values(stories)) {
  for (const [i, scene] of story.scenes.entries()) {
    for (const [theme, vars] of Object.entries(themes)) {
      const name = `${story.id}-${i + 1}.${theme}.svg`
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" class="diagram" viewBox="0 0 ${WIDTH} ${story.height}" width="${WIDTH}" height="${story.height}" role="img" aria-label="${story.title}: ${scene.title}"><style>svg{${vars};--sans:ui-sans-serif,system-ui,-apple-system,"Segoe UI",Helvetica,Arial,sans-serif}\n${look}</style><rect class="ground" width="${WIDTH}" height="${story.height}" rx="14" style="fill:var(--panel);stroke:none"/>${markup(story, i)}</svg>\n`
      const file = Bun.file(new URL(name, OUT))
      drawn.add(name)
      if (!checking) await Bun.write(file, svg)
      else if (!(await file.exists()) || (await file.text()) !== svg) stale.push(name)
    }
  }
}
// A renamed or removed story leaves its files behind, and a README would go on showing them.
const orphans = checking
  ? [...new Bun.Glob('*.svg').scanSync(OUT.pathname)].filter(
      (name) => name !== 'example.svg' && !drawn.has(name),
    )
  : []
if (stale.length > 0) {
  console.error(`diagrams: ${stale.join(', ')} differ from the spec; run bun run diagrams`)
}
if (orphans.length > 0) {
  console.error(`diagrams: no spec draws ${orphans.join(', ')}; delete the files`)
}
if (stale.length > 0 || orphans.length > 0) process.exit(1)
console.log(`diagrams: ${drawn.size} files ${checking ? 'match' : 'written'}`)
