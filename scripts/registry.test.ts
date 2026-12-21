import { expect, test } from 'bun:test'
import { z } from 'astro/zod'
import schemaFile from '../src/data/registry/projects.schema.json'
import fixture from '../src/data/registry/projects.json'
import { byId, groups, projects } from '../src/data/registry/read'
import { Projects } from '../src/data/registry/schema'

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

test('every entry has an id (the file() loader skips one without)', () => {
  expect(fixture.length).toBeGreaterThan(0)
  for (const entry of fixture) expect(entry.id).toBeString()
})

test('read exports the parsed list, byId and groups', () => {
  expect(projects.map((p) => p.id)).toEqual(fixture.map((p) => p.id))
  expect(byId('rollhook')?.title).toBe('RollHook')
  expect(byId('nope')).toBeUndefined()
  const { products, stack } = groups()
  expect(products.map((n) => n.project.id)).toEqual(['free-planning-poker'])
  expect(stack.map((n) => n.project.id)).toEqual(['rollhook'])
})
