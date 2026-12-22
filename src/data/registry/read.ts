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

/** The stack from the top down: the factory, then what it runs on. Not listed: after these. */
const STACK = ['software-factory', 'agent-workflows', 'basalt-ui']
const STATES: Project['state'][] = ['live', 'beta', 'building', 'personal']

/**
 * The order every list shows, here and on the GitHub profile (through
 * /projects.json): products by state, then the stack top down with a project's
 * children right after it. Inside a tie the file's order.
 */
export function ordered(list: Project[]): Project[] {
  const rank = (project: Project): number[] => {
    if (project.group === 'product') return [0, STATES.indexOf(project.state), 0]
    const place = STACK.indexOf(project.parent ?? project.id)
    return [1, place === -1 ? STACK.length : place, project.parent === null ? 0 : 1]
  }
  return list
    .map((project) => ({ project, key: rank(project) }))
    .sort((a, b) => a.key[0]! - b.key[0]! || a.key[1]! - b.key[1]! || a.key[2]! - b.key[2]!)
    .map(({ project }) => project)
}

export const projects: Project[] = ordered(Projects.parse(raw))

const index = new Map(projects.map((project) => [project.id, project]))

export function byId(id: string): Project | undefined {
  return index.get(id)
}

/** Products and Stack, each in list order, with a project's children under it. */
export function groupsOf(list: Project[]): ProjectGroups {
  const ids = new Set(list.map((project) => project.id))
  const childrenOf = new Map<string, Project[]>()
  for (const project of list) {
    if (project.parent === null) continue
    if (!ids.has(project.parent)) {
      throw new Error(`project ${project.id}: parent ${project.parent} is not in the registry`)
    }
    childrenOf.set(project.parent, [...(childrenOf.get(project.parent) ?? []), project])
  }
  const nodes = (group: Project['group']): ProjectNode[] =>
    list
      .filter((project) => project.group === group && project.parent === null)
      .map((project) => ({ project, children: childrenOf.get(project.id) ?? [] }))
  return { products: nodes('product'), stack: nodes('stack') }
}

export function groups(): ProjectGroups {
  return groupsOf(projects)
}
