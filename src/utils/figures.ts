/**
 * The numbers of the home page's "Factory" section: `src/data/figures.json`
 * (written by scripts/figures.ts) joined with the token snapshot, one row per day.
 */
import { FAMILY_ORDER, type TokenActivityData, type TokenFamily } from './token-activity'

export interface Figures {
  generatedAt: string
  window: { days: number; from: string }
  /** Pull requests merged in the window. */
  merged: number
  /** Share of shipped changes whose first check in production passed. */
  passes: number
  /** Times I stepped in per 100 shipped changes. */
  acts: number
  years: { year: number; commits: number }[]
  commits: { date: string; commits: number }[]
  factory: { date: string; shipped: number; peak: number; mean: number }[]
}

export interface Day {
  date: string
  commits: number
  tokens: number
  families: Record<TokenFamily, number>
}

/** One row per day from the first day with token data to the last day both snapshots hold in full. */
export function daily(figures: Figures, tokens: TokenActivityData): Day[] {
  const byDate = new Map(tokens.days.map((day) => [day.date, day]))
  const last = [figures.generatedAt, tokens.generatedAt].sort()[0]?.slice(0, 10) ?? ''
  return figures.commits
    .filter((day) => day.date >= tokens.since && day.date < last)
    .map((day) => {
      const used = byDate.get(day.date)
      return {
        date: day.date,
        commits: day.commits,
        tokens: used?.tokens ?? 0,
        families: Object.fromEntries(
          FAMILY_ORDER.map((family) => [family, used?.families[family] ?? 0]),
        ) as Record<TokenFamily, number>,
      }
    })
}

const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 })
const plain = new Intl.NumberFormat('en-US')

export const short = (value: number): string => compact.format(value)
export const full = (value: number): string => plain.format(Math.round(value))
