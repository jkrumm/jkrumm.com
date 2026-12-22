/**
 * The strip above Experience: what I worked on and what I built, on one axis.
 * It shows how long I have been programming, which the job list alone does not.
 *
 * Jobs and the degree come from the fact base. A build's date is the day its
 * repository was created on GitHub.
 */
import { education, roles } from './career/facts'

export interface Span {
  label: string
  note: string
  start: number
  end: number
}

export interface Built {
  label: string
  note: string
  at: number
  href: string
  /** Which of three heights its label hangs at, and on which side of its pin. */
  row: 0 | 1 | 2
  left?: boolean
}

/** `2021-04` → 2021.25 */
const decimal = (month: string): number => {
  const [year, m = '1'] = month.split('-')
  return Number(year) + (Number(m) - 1) / 12
}

const now = new Date()
export const NOW = now.getUTCFullYear() + now.getUTCMonth() / 12
export const FROM = 2015
export const TO = Math.ceil(NOW + 0.01)

/** The language of each job, in the words of the time. */
const NOTES: Record<string, string> = {
  agencies: 'PHP, TYPO3',
  squaretrade: 'Java',
  iu: 'TypeScript, Kafka',
}
const SHORT: Record<string, string> = { agencies: 'Web agencies', iu: 'IU University' }

export const work: Span[] = roles
  .map((role) => ({
    label: SHORT[role.id] ?? role.company,
    note: NOTES[role.id] ?? '',
    start: decimal(role.start),
    end: role.end ? decimal(role.end) + 1 / 12 : NOW,
  }))
  .sort((a, b) => a.start - b.start)

export const study: Span[] = education.map((item) => ({
  label: item.degree,
  note: '',
  start: Number(item.start) + 0.75,
  end: Number(item.end) + 0.75,
}))

const repo = (name: string): string => `https://github.com/jkrumm/${name}`

export const built: Built[] = [
  {
    label: 'Bitcoin payments',
    note: 'bachelor thesis, Java',
    at: 2020.84,
    href: repo('btc-payment-system'),
    row: 0,
    left: true,
  },
  { label: 'Trading bot', note: 'Python', at: 2020.96, href: repo('algorithmic-trading'), row: 0 },
  {
    label: 'Free Planning Poker',
    note: '',
    at: 2023.15,
    href: '/projects/free-planning-poker',
    row: 0,
  },
  { label: 'Basalt UI', note: '', at: 2025.93, href: '/projects/basalt-ui', row: 0, left: true },
  { label: 'RollHook', note: '', at: 2026.15, href: '/projects/rollhook', row: 1, left: true },
  {
    label: 'Software Factory',
    note: '',
    at: 2026.83,
    href: '/projects/software-factory',
    row: 2,
    left: true,
  },
]
