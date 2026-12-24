/**
 * The sitemap's `lastmod`, read at config time, where `astro:content` does not exist. An article
 * carries its frontmatter's `updatedDate`, else `publishedDate`; the home page and the résumé the
 * last commit under `src`; every other page none, since no date of its own is known.
 */
import { readdirSync, readFileSync } from 'node:fs'
import { getGitLastModified } from './content'

function articleDates(collection: 'blog' | 'guide'): [string, string][] {
  const dir = `src/content/${collection}`
  return readdirSync(dir, { recursive: true, encoding: 'utf8' })
    .filter((file) => /\.mdx?$/.test(file))
    .flatMap((file) => {
      const frontmatter = readFileSync(`${dir}/${file}`, 'utf8').split(/^---$/m)[1] ?? ''
      const date = (key: string) =>
        frontmatter.match(new RegExp(`^${key}:\\s*['"]?([0-9][^'"\\s]*)`, 'm'))?.[1]
      const lastmod = date('updatedDate') ?? date('publishedDate')
      return lastmod ? [[`/${collection}/${file.replace(/\.mdx?$/, '')}`, lastmod]] : []
    })
}

/** Page path → `lastmod`. */
export function sitemapDates(): Map<string, string> {
  const dates = new Map([...articleDates('blog'), ...articleDates('guide')])
  const source = getGitLastModified('src')?.toISOString()
  if (source) for (const path of ['/', '/resume']) dates.set(path, source)
  return dates
}
