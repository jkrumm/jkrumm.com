/** The owner's rule for this site: no sentence starts with "I". LinkedIn's own texts are left out. */
import { expect, test } from 'bun:test'
import { Glob } from 'bun'
import { hero } from '../src/data/copy'
import { profile } from '../src/data/profile'
import { SITE } from '../src/consts'
import { education, pillars, principles, roles } from '../src/data/career/facts'
import { targets } from '../src/data/career/targets'
import { stories } from '../src/diagrams'

const STARTS_WITH_I =
  /(?:^|[.!?:]["”)]?\s+|\n\s*\n|\n\s*[-|>]\s*|\| )(?:\*\*)?I(?:['’](?:m|ve|d|ll))?\s[^.]*/g
const found = (text: string) => [...text.matchAll(STARTS_WITH_I)].map((m) => m[0].trim())

const texts: Record<string, string> = {
  statement: hero.statement,
  lede: hero.lede,
  bio: profile.bio,
  description: SITE.description,
}
for (const { id, text } of [...pillars, ...principles, ...roles.flatMap((r) => r.highlights)])
  texts[id] = text.web ?? text.cv
for (const { id, context } of roles) texts[id] = context?.web ?? ''
for (const { id, note } of education) texts[id] = note?.web ?? ''
for (const { id, summary } of targets) texts[`target ${id}`] = summary.web ?? summary.cv
for (const { id, scenes } of Object.values(stories))
  for (const [i, scene] of scenes.entries())
    texts[`${id} ${i + 1}`] = `${scene.title}. ${scene.text}`
const root = new URL('../src/content/', import.meta.url).pathname
for (const file of new Glob('**/*.mdx').scanSync(root))
  texts[file] = (await Bun.file(root + file).text()).replace(/```[\s\S]*?```/g, '')

test('the check sees one', () => {
  expect(found('It broke. I fixed it.')).toHaveLength(1)
  expect(found("I'm building")).toHaveLength(1)
  expect(found('What I built, and IU.')).toHaveLength(0)
})

test('no sentence on the site starts with I', () => {
  const bad = Object.entries(texts).flatMap(([where, text]) =>
    found(text).map((s) => `${where}: ${s}`),
  )
  expect(bad).toEqual([])
})
