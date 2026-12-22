/**
 * Refreshes `src/data/token-activity.json`, the token snapshot behind the home
 * page's "Tokens per day" chart. The site build never calls the Argo API,
 * because that needs a secret. Everything else the page counts comes from
 * `bun run figures`.
 *
 *   ARGO_TOKEN=<argo-api-secret> bun run activity
 *
 * Argo keeps a limited history: days older than its first one stay as an
 * earlier run wrote them.
 */
import { fetchTokenActivity, type TokenActivityData } from '../src/utils/token-activity'

const OUT = new URL('../src/data/token-activity.json', import.meta.url)

const token = process.env.ARGO_TOKEN
if (!token) throw new Error('activity: ARGO_TOKEN is not set')

const fresh = await fetchTokenActivity(token)
const before = (await Bun.file(OUT).json()) as TokenActivityData
const older = before.days.filter((day) => day.date < fresh.since)
const days = [...older, ...fresh.days]
const data: TokenActivityData = { ...fresh, since: days[0]?.date ?? fresh.since, days }

await Bun.write(OUT, `${JSON.stringify(data, null, 2)}\n`)
console.log(
  `activity: ${data.days.length} days since ${data.since}, ${older.length} kept from earlier`,
)
