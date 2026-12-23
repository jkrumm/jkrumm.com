/**
 * Refreshes `src/data/token-activity.json`, the token snapshot behind the home
 * page. Everything else the page counts comes from `bun run figures`.
 *
 *   bun run activity        # on the mini: needs the `argo` CLI
 *
 * What counts as a token: src/utils/token-activity.ts. Totals per model family
 * only. The key a whole team shares at work is left out: other people use it.
 */
import { $ } from 'bun'
import {
  familyForModel,
  type TokenActivityData,
  type TokenActivityDay,
} from '../src/utils/token-activity'

const OUT = new URL('../src/data/token-activity.json', import.meta.url)
const SHARED = 'iu-team-api'
const METRICS = ['tokens', 'tokens_cache_read']

interface Series {
  buckets: { bucket: string; groups: Record<string, number> }[]
}

async function read(metric: string, groupBy: string, payers: string[] = []): Promise<Series> {
  const only = payers.flatMap((payer) => ['--payer', payer])
  const series: Series =
    await $`argo usage-tracking get-usage-timeseries --range all --grain day --metric ${metric} --groupBy ${groupBy} ${only}`.json()
  if (!Array.isArray(series.buckets) || series.buckets.length === 0)
    throw new Error(`activity: no days for ${metric}`)
  return series
}

const payers = new Set(
  (await read('tokens', 'payer')).buckets.flatMap((b) => Object.keys(b.groups)),
)
payers.delete(SHARED)

const byDate = new Map<string, TokenActivityDay>()
for (const metric of METRICS) {
  for (const { bucket, groups } of (await read(metric, 'model_norm', [...payers])).buckets) {
    const date = bucket.slice(0, 10)
    const day = byDate.get(date) ?? { date, tokens: 0, families: {} }
    for (const [model, value] of Object.entries(groups)) {
      if (value <= 0) continue
      const family = familyForModel(model)
      day.tokens += value
      day.families[family] = (day.families[family] ?? 0) + value
    }
    byDate.set(date, day)
  }
}

const days = [...byDate.values()].sort((a, b) => a.date.localeCompare(b.date))
const data: TokenActivityData = {
  generatedAt: new Date().toISOString(),
  since: days[0]?.date ?? '',
  days,
}
await Bun.write(OUT, `${JSON.stringify(data, null, 2)}\n`)
console.log(`activity: ${days.length} days since ${data.since}`)
