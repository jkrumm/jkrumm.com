import { defineConfig, fontProviders } from 'astro/config'
import sitemap from '@astrojs/sitemap'
import mdx from '@astrojs/mdx'
import react from '@astrojs/react'
import { basaltAstro, basaltShiki } from 'basalt-ui/astro'
import { SCHEME_KEY } from './src/consts'
import { sitemapDates } from './src/utils/sitemap'

const lastmods = sitemapDates()

// https://astro.build/config
export default defineConfig({
  // Production origin — drives canonical URLs, Open Graph tags and the sitemap.
  // Local dev is served under https://jkrumm.test (Caddy → localhost:7728).
  site: 'https://jkrumm.com',
  output: 'static',
  trailingSlash: 'never',

  server: {
    // Hard-assigned dev port; `bunx kill-port 7728` in the dev script frees it
    // first and strictPort makes Astro fail loudly instead of drifting to 7729.
    port: 7728,
  },
  vite: {
    server: {
      strictPort: true,
      // Allow the Caddy-proxied dev hosts. Vite rejects non-localhost Host
      // headers by default (403 on every request, which reads as a proxy fault
      // rather than an app one). Two doors, both fronted by Caddy on the mini:
      //   jkrumm.test          → local only
      //   *.mini.jkrumm.com    → over the tailnet (leading dot matches any sub)
      // See dotfiles scripts/caddy-tailnet.sh.
      allowedHosts: ['jkrumm.test', '.mini.jkrumm.com'],
      // Dev only: same-origin path to the factory's marks listener (dev toolbar).
      proxy: { '/marks': 'http://127.0.0.1:7796' },
    },
  },

  // Code fences: Astro's own Shiki, coloured by the scheme through basalt's prose sheet.
  markdown: { shikiConfig: basaltShiki },

  integrations: [
    react(),
    // Tailwind, basalt's sheet and faces, and the scheme boot script. The site keeps its own scheme key.
    // `crawl` writes robots.txt; llms.txt is the site's own page.
    basaltAstro({ scheme: { key: SCHEME_KEY }, crawl: {} }),
    mdx(),
    sitemap({
      serialize: (item) => ({ ...item, lastmod: lastmods.get(new URL(item.url).pathname) }),
    }),
  ],

  // basaltAstro() adds the site's three faces.
  fonts: [
    {
      // Résumé PDF only (src/pages/resume/print) — a book serif for a
      // printed document. The site itself never uses it.
      provider: fontProviders.fontsource(),
      name: 'Source Serif 4',
      cssVariable: '--font-serif',
      weights: ['200 900'],
      styles: ['normal', 'italic'],
      subsets: ['latin'],
      fallbacks: ['Georgia', 'serif'],
    },
  ],
})
