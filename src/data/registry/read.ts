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
  const place = (project: Project): number => {
    if (project.group === 'product') return STATES.indexOf(project.state)
    const at = STACK.indexOf(project.id)
    return STATES.length + (at === -1 ? STACK.length : at)
  }
  const placed = list
    .filter((project) => project.parent === null)
    .sort((a, b) => place(a) - place(b))
    .flatMap((root) => [root, ...list.filter((project) => project.parent === root.id)])
  // An unknown parent stays in the list, so `groupsOf` can refuse it by name.
  return [...placed, ...list.filter((project) => !placed.includes(project))]
}

export const projects: Project[] = ordered(Projects.parse(raw))

const index = new Map(projects.map((project) => [project.id, project]))

export function byId(id: string): Project | undefined {
  return index.get(id)
}

/** Products and Stack, each in list order, with a project's children under it. */
export function groupsOf(list: Project[]): ProjectGroups {
  const known = new Map(list.map((project) => [project.id, project]))
  const childrenOf = new Map<string, Project[]>()
  for (const project of list) {
    if (project.parent === null) continue
    const parent = known.get(project.parent)
    if (!parent) {
      throw new Error(`project ${project.id}: parent ${project.parent} is not in the registry`)
    }
    if (parent.parent !== null) {
      throw new Error(`project ${project.id}: parent ${parent.id} is itself a child; lists show one level`)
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
