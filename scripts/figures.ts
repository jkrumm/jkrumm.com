/**
 * Refreshes `src/data/figures.json`: what the home page's "Factory" section shows.
 *
 *   bun run figures        # on the mini: needs `gh` signed in and the `factory` CLI
 *
 * Totals only. No project name, Issue title or repository leaves this script,
 * because some of the counted work is in private repositories.
 *
 *  - commits:  GitHub's contribution calendar, per day
 *  - merged:   merged pull requests, GitHub search
 *  - shipped:  Issues the factory closed as done, per day (`factory read flow-trend`)
 *  - agents:   lead agents running at the same time, per day (peak and mean)
 *  - passes, acts: `factory read kpis`, last 30 days
 * Tokens stay in token-activity.json (`bun run activity`).
 */
import { $ } from 'bun'
import type { Figures } from '../src/utils/figures'

const LOGIN = 'jkrumm'
const OUT = new URL('../src/data/figures.json', import.meta.url)
const DAYS = 30

const iso = (date: Date) => date.toISOString().slice(0, 10)
const today = new Date()
const from = iso(new Date(today.getTime() - DAYS * 86_400_000))

async function contributions(range = ''): Promise<{ date: string; contributionCount: number }[]> {
  const query = `{user(login:"${LOGIN}"){contributionsCollection${range}{contributionCalendar{weeks{contributionDays{date contributionCount}}}}}}`
  const out = await $`gh api graphql -f query=${query}`.json()
  return out.data.user.contributionsCollection.contributionCalendar.weeks.flatMap(
    (week: { contributionDays: { date: string; contributionCount: number }[] }) =>
      week.contributionDays,
  )
}

async function mergedSince(day: string): Promise<number> {
  const q = `author:${LOGIN} is:pr is:merged merged:>=${day}`
  return (await $`gh api -X GET search/issues -f q=${q}`.json()).total_count
}

type Bucket = { at: string; shipped: number; running: { peak: number; avg: number } }
type Kpi = { key: string; value: number | null }

const years: Figures['years'] = []
for (let year = 2015; year <= today.getUTCFullYear(); year++) {
  const days = await contributions(`(from:"${year}-01-01T00:00:00Z",to:"${year}-12-31T23:59:59Z")`)
  years.push({ year, commits: days.reduce((sum, day) => sum + day.contributionCount, 0) })
}

const before: Figures | null = await Bun.file(OUT)
  .json()
  .catch(() => null)

const [calendar, merged, trend, kpis] = await Promise.all([
  contributions(),
  mergedSince(from),
  $`factory read flow-trend --window 30d --bucket day --format json`.json(),
  // The slowest read of the four: on a loaded host it can time out.
  $`factory read kpis --days ${DAYS} --format json`
    .quiet()
    .json()
    .catch(() => null),
])

/** A KPI the factory did not answer keeps the value of the last run. */
const kpi = (key: string, digits: number, last: number | undefined): number => {
  const value = (kpis?.kpis as Kpi[] | undefined)?.find((entry) => entry.key === key)?.value
  if (typeof value === 'number') return Number(value.toFixed(digits))
  if (last === undefined)
    throw new Error(`figures: no value for ${key}, and none from an earlier run`)
  console.warn(`figures: no answer for ${key}, keeping ${last}`)
  return last
}

const factory = (trend.buckets as Bucket[]).map((bucket) => ({
  date: bucket.at.slice(0, 10),
  shipped: bucket.shipped,
  peak: bucket.running.peak,
  mean: Math.round(bucket.running.avg * 10) / 10,
}))

/** The factory's history is 30 days long: keep the older days an earlier run wrote. */
const older = (before?.factory ?? []).filter((day) => day.date < factory[0].date)

const figures: Figures = {
  generatedAt: today.toISOString(),
  window: { days: DAYS, from },
  merged,
  passes: kpi('first_verification_passes', 3, before?.passes),
  acts: kpi('owner_acts', 1, before?.acts),
  years,
  commits: calendar.map((day) => ({ date: day.date, commits: day.contributionCount })),
  factory: [...older, ...factory],
}

await Bun.write(OUT, `${JSON.stringify(figures, null, 1)}\n`)
console.log(
  `figures: ${figures.commits.length} days, ${figures.factory.length} factory days, ${merged} merged since ${from}`,
)
