import { getCollection } from 'astro:content'
import { SITE } from '@/consts'
import { groups, type ProjectNode } from '@/data/registry/read'

const url = (path: string) => new URL(path, SITE.url).href

// The site has no agent material of its own: the record and the page list, nothing else.
export async function GET() {
  const [guide, blog] = await Promise.all([getCollection('guide'), getCollection('blog')])

  const chapters = guide
    .filter(({ data }) => data.status === 'published')
    .sort((a, b) => a.data.order - b.data.order)
  const posts = blog
    .filter(({ data }) => data.status === 'published')
    .sort((a, b) => b.data.publishedDate.valueOf() - a.data.publishedDate.valueOf())

  const pages = [
    `- [Home](${url('/')})`,
    `- [Résumé](${url('/resume')})`,
    ...chapters.map(
      ({ id, data }) => `- [${data.title}](${url(`/guide/${id}`)}): ${data.description}`,
    ),
    ...posts.map(({ id, data }) => `- [${data.title}](${url(`/blog/${id}`)}): ${data.description}`),
  ]

  const { products, stack } = groups()
  const lines = ({ project, children }: ProjectNode) => [
    `- [${project.title}](${url(`/projects/${project.id}`)}): ${project.line}`,
    ...children.map(
      (child) => `  - [${child.title}](${url(`/projects/${child.id}`)}): ${child.line}`,
    ),
  ]

  const text = [
    `# ${SITE.name}`,
    '',
    `> ${SITE.description}`,
    '',
    '## Pages',
    '',
    ...pages,
    '',
    '## Products',
    '',
    ...products.flatMap(lines),
    '',
    '## Stack',
    '',
    ...stack.flatMap(lines),
    '',
  ].join('\n')

  return new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}
