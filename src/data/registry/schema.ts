/**
 * The shape of `projects.json`, following `projects.schema.json` key by key.
 * Both files are generated (see AGENTS.md § Generated registry); `registry.test.ts`
 * holds this zod and the JSON Schema to the same verdicts. No astro:content here:
 * scripts under Bun import it too.
 */
import { z } from 'astro/zod'

const nullableString = z.string().nullable()

const Package = z.strictObject({
  registry: z.enum(['npm', 'ghcr', 'brew']),
  name: z.string().regex(/^\S+$/),
})

const Figure = z.strictObject({
  label: z.string().regex(/^\S.*$/),
  url: z.string().regex(/^https?:\/\/\S+$/),
  path: z.string().regex(/^[A-Za-z0-9_-]+(?:\.[A-Za-z0-9_-]+)*$/),
  floor: z.int().min(1),
  value: z.int().nullable(),
  text: nullableString,
  why: nullableString,
})

export const Project = z.strictObject({
  id: z.string(),
  title: z.string(),
  line: z.string(),
  text: z.string(),
  state: z.enum(['live', 'beta', 'building', 'personal']),
  group: z.enum(['product', 'stack']),
  parent: nullableString,
  site: nullableString,
  docs: nullableString,
  packages: z.array(Package),
  topics: z.array(z.string()),
  uses: z.array(z.string()),
  usedBy: z.array(z.string()),
  facts: z.array(z.string()),
  figures: z.array(Figure),
  repo: nullableString,
  licence: z.enum(['MIT', 'GPL-3.0', 'AGPL-3.0', 'Apache-2.0']).nullable(),
  release: nullableString,
  releaseWhy: nullableString,
})
export type Project = z.infer<typeof Project>

export const Projects = z.array(Project)
