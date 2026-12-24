/**
 * The strip above Experience: what I worked on and what I built, on one axis.
 * It shows how long I have been programming, which the job list alone does not.
 *
 * Jobs and the degree come from the fact base. A build's date is the day its
 * repository was created on GitHub.
 */
import { education, roles } from './career/facts'

import type { SiteTimelinePin, SiteTimelineSpan } from 'basalt-ui/static'

export const FROM = 2015
export const TO = new Date().getUTCFullYear() + 1

/** The language of each job, in the words of the time. */
const NOTES: Record<string, string> = {
  agencies: 'PHP, TYPO3',
  squaretrade: 'Java',
  iu: 'TypeScript, Kafka',
}
const SHORT: Record<string, string> = { agencies: 'Web agencies', iu: 'IU University' }

/** A role's end month is its last one: the bar runs to the month after. */
const nextMonth = (month: string): string => {
  const [year = 0, m = 1] = month.split('-').map(Number)
  return new Date(Date.UTC(year, m, 1)).toISOString().slice(0, 7)
}

export const work: SiteTimelineSpan[] = roles
  .map((role) => ({
    label: SHORT[role.id] ?? role.company,
    note: NOTES[role.id] ?? '',
    start: role.start,
    ...(role.end ? { end: nextMonth(role.end) } : { open: true }),
  }))
  .sort((a, b) => a.start.localeCompare(b.start))

export const study: SiteTimelineSpan[] = education.map((item) => ({
  label: item.degree,
  start: `${item.start}-10`,
  end: `${item.end}-10`,
}))

const repo = (name: string): string => `https://github.com/jkrumm/${name}`

export const built: SiteTimelinePin[] = [
  {
    label: 'Bitcoin payments',
    note: 'bachelor thesis, Java',
    at: '2020-11',
    href: repo('btc-payment-system'),
  },
  { label: 'Trading bot', note: 'Python', at: '2020-12', href: repo('algorithmic-trading') },
  { label: 'Free Planning Poker', at: '2023-02', href: '/projects/free-planning-poker' },
  { label: 'Basalt UI', at: '2025-12', href: '/projects/basalt-ui' },
  { label: 'RollHook', at: '2026-02', href: '/projects/rollhook' },
  { label: 'Software Factory', at: '2026-11', href: '/projects/software-factory' },
]
