/**
 * The component map of every guide and blog article (`<Content components={components} />`):
 * basalt's static parts (scrolling tables, code blocks with a copy button,
 * `SiteCallout`) and the site's own, which override the package's parts of the same name.
 * `Kbd` is the `kbd` element; basalt's prose sets it.
 */
import { siteMdxComponents } from 'basalt-ui/static'
import Figure from './Figure.astro'
import PullQuote from './PullQuote.astro'
import Steps from './Steps.astro'
import Story from './Story.astro'

export const components = {
  ...siteMdxComponents({ copyLabel: 'Copy code', copiedLabel: 'Copied' }),
  Figure,
  PullQuote,
  Steps,
  Story,
  Kbd: 'kbd',
}
