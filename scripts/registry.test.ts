import { expect, test } from 'bun:test'
import { z } from 'astro/zod'
import schemaFile from '../src/data/registry/projects.schema.json'
import live from '../src/data/registry/projects.json'
import { byId, groups, groupsOf, ordered, projects } from '../src/data/registry/read'
import { Projects, type Project } from '../src/data/registry/schema'
import fixture from './fixtures/registry.json'

const fromSchema = z.fromJSONSchema(schemaFile as z.core.JSONSchema.JSONSchema)
const clone = () => structuredClone(fixture) as Record<string, any>[]

const mutants: Record<string, (entries: Record<string, any>[]) => void> = {
  'an extra key': (e) => void (e[0]!.extra = 1),
  'an extra key in a figure': (e) => void (e[0]!.figures[0].extra = 1),
  'a missing required key': (e) => void delete e[0]!.line,
  'a bad enum value': (e) => void (e[0]!.state = 'done'),
  'a bad licence': (e) => void (e[1]!.licence = 'WTFPL'),
  'a wrong type': (e) => void (e[0]!.line = 3),
  'a package name with a space': (e) => void (e[1]!.packages[0].name = 'ghcr.io/a b'),
  'a figure path that is no path': (e) => void (e[0]!.figures[0].path = 'data..users'),
  'a figure floor of zero': (e) => void (e[0]!.figures[0].floor = 0),
}

test('the fixture passes both the zod and the JSON Schema', () => {
  expect(Projects.safeParse(fixture).success).toBe(true)
  expect(fromSchema.safeParse(fixture).success).toBe(true)
})

for (const [name, mutate] of Object.entries(mutants)) {
  test(`both refuse ${name}`, () => {
    const entries = clone()
    mutate(entries)
    expect(Projects.safeParse(entries).success).toBe(false)
    expect(fromSchema.safeParse(entries).success).toBe(false)
  })
}

test('groupsOf splits the fixture into products and stack', () => {
  const { products, stack } = groupsOf(Projects.parse(fixture))
  expect(products.map((n) => n.project.id)).toEqual(['free-planning-poker'])
  expect(stack.map((n) => n.project.id)).toEqual(['rollhook'])
})

test('ordered: products by state, then the stack top down with children under their parent', () => {
  const [product, stack] = Projects.parse(fixture) as [Project, Project]
  const list: Project[] = [
    { ...stack, id: 'other', parent: null },
    { ...stack, id: 'another', parent: null },
    { ...stack, id: 'of-other', parent: 'other' },
    { ...product, id: 'of-out', state: 'building', parent: 'out' },
    { ...stack, id: 'lost', parent: 'nowhere' },
    { ...stack, id: 'child', parent: 'basalt-ui' },
    { ...stack, id: 'basalt-ui', parent: null },
    { ...stack, id: 'software-factory', parent: null },
    { ...product, id: 'mine', state: 'personal' },
    { ...product, id: 'out', state: 'live' },
  ]
  expect(ordered(list).map((p) => p.id)).toEqual([
    'out',
    'of-out',
    'mine',
    'software-factory',
    'basalt-ui',
    'child',
    'other',
    'of-other',
    'another',
    'lost',
  ])
  expect(() => groupsOf(ordered(list))).toThrow('nowhere')
})

test('groupsOf refuses a child of a child by name', () => {
  const root = Projects.parse(fixture)[1]!
  const list: Project[] = [
    { ...root, id: 'root', parent: null },
    { ...root, id: 'child', parent: 'root' },
    { ...root, id: 'grandchild', parent: 'child' },
  ]
  expect(() => groupsOf(list)).toThrow('grandchild')
})

// The presence job rewrites the live list daily, so these hold for any list it may write.
test('the live list passes both schemas and every entry has an id', () => {
  expect(Projects.safeParse(live).success).toBe(true)
  expect(fromSchema.safeParse(live).success).toBe(true)
  expect(live.length).toBeGreaterThan(0)
  for (const entry of live) expect(entry.id).toBeString()
})

test('read exports the live list, byId and groups', () => {
  expect(projects.map((p) => p.id).sort()).toEqual(live.map((p) => p.id).sort())
  expect(byId(projects[0]!.id)).toBe(projects[0]!)
  expect(byId('nope')).toBeUndefined()
  expect(() => groups()).not.toThrow()
})
