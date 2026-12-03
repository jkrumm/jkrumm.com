// jkrumm.com on Cloudflare Workers — static assets only, no adapter, no SSR.
// Run from the repo root (the Astro build reads `git log` relative to it):
// `bun run alchemy <deploy|plan|destroy> infra/alchemy.run.ts --stage <stage>`.
// Findings and the one-time setup: docs/alchemy.md.
import * as Cloudflare from '@alchemy.run/cloudflare'
import * as Alchemy from 'alchemy'
import * as RemovalPolicy from 'alchemy/RemovalPolicy'
import * as Effect from 'effect/Effect'

const DOMAIN = 'jkrumm.com'
const COMPATIBILITY = { date: '2026-12-01' }

// www answers a permanent redirect to the apex, path and query kept. A second
// Worker rather than a zone redirect rule, so a deploy needs no ruleset or DNS
// permission.
const WWW_REDIRECT = `export default {
  fetch(request) {
    const url = new URL(request.url)
    url.protocol = 'https:'
    url.hostname = '${DOMAIN}'
    url.port = ''
    return Response.redirect(url.toString(), 308)
  },
}`

export default Alchemy.Stack(
  'jkrumm-com',
  { providers: Cloudflare.providers(), state: Cloudflare.state() },
  Effect.gen(function* () {
    const stage = yield* Alchemy.Stage
    // Only `prod` owns the domain. Every other stage is a preview on workers.dev.
    const prod = stage === 'prod'

    const site = yield* Cloudflare.Website.Astro('Website', {
      name: prod ? 'jkrumm-com' : `jkrumm-com-${stage}`,
      // Alchemy defaults to `server`; this site is assets-only.
      astro: { output: 'static' },
      // The build shells out to `git log`, which workerd (the default) cannot.
      prerenderEnvironment: 'node',
      assets: { notFoundHandling: '404-page', htmlHandling: 'drop-trailing-slash' },
      compatibility: COMPATIBILITY,
      domain: prod ? DOMAIN : undefined,
      workersDev: !prod,
    }).pipe(RemovalPolicy.retain(prod))

    if (prod) {
      yield* Cloudflare.Worker('Www', {
        name: 'jkrumm-com-www',
        script: WWW_REDIRECT,
        compatibility: COMPATIBILITY,
        domain: `www.${DOMAIN}`,
        workersDev: false,
      }).pipe(RemovalPolicy.retain())
    }

    return { url: site.url }
  }),
)
