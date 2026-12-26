/**
 * The component map of every guide and blog article (`<Content components={components} />`):
 * basalt's static parts (scrolling tables, code blocks with a copy button,
 * `SiteCallout`, `Figure`, `Pull`, `Steps`) and the site's `Story`.
 * `Kbd` is the `kbd` element; basalt's prose sets it.
 */
import { siteMdxComponents } from 'basalt-ui/static'
import Story from './Story.astro'

export const components = {
  ...siteMdxComponents({ copyLabel: 'Copy code', copiedLabel: 'Copied' }),
  Story,
  Kbd: 'kbd',
}
