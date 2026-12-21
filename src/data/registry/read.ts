/**
 * The project registry as typed data: `projects.json` parsed with the strict
 * schema, so a bad entry throws. Plain TypeScript with no astro:content import,
 * so scripts/resume.ts and scripts/linkedin.ts can read it under Bun.
 */
import raw from './projects.json'
import { Projects, type Project } from './schema'

export type { Project }

export type ProjectNode = { project: Project; children: Project[] }
export type ProjectGroups = { products: ProjectNode[]; stack: ProjectNode[] }

export const projects: Project[] = Projects.parse(raw)

const index = new Map(projects.map((project) => [project.id, project]))

export function byId(id: string): Project | undefined {
  return index.get(id)
}

/** Products and Stack, each in file order, with a project's children under it. */
export function groups(): ProjectGroups {
  const childrenOf = new Map<string, Project[]>()
  for (const project of projects) {
    if (project.parent === null) continue
    if (!index.has(project.parent)) {
      throw new Error(`project ${project.id}: parent ${project.parent} is not in the registry`)
    }
    childrenOf.set(project.parent, [...(childrenOf.get(project.parent) ?? []), project])
  }
  const nodes = (group: Project['group']): ProjectNode[] =>
    projects
      .filter((project) => project.group === group && project.parent === null)
      .map((project) => ({ project, children: childrenOf.get(project.id) ?? [] }))
  return { products: nodes('product'), stack: nodes('stack') }
}
