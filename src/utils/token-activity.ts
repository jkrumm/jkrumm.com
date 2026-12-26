/**
 * The token snapshot behind the home page's token number and "Tokens per day"
 * chart (`src/data/token-activity.json`, written by `scripts/activity.ts`).
 *
 * A day's `tokens` = input + output + cache writes + cache reads, the way ccusage,
 * tokscale and viberank count: every request reads its context again and is billed
 * for it. Cache reads are about 95 % of the total, so the page says they are in.
 */

export type TokenFamily = 'claude' | 'deepseek' | 'openai' | 'other'

export const FAMILY_LABEL: Record<TokenFamily, string> = {
  claude: 'Claude',
  deepseek: 'DeepSeek',
  openai: 'OpenAI',
  other: 'Other',
}

/** Bottom of the stacked bars first, and the legend's order. */
export const FAMILY_ORDER: TokenFamily[] = ['claude', 'deepseek', 'openai', 'other']

export function familyForModel(modelKey: string): TokenFamily {
  const key = modelKey.toLowerCase()
  if (key.startsWith('claude')) return 'claude'
  if (key.startsWith('deepseek')) return 'deepseek'
  if (key.startsWith('gpt') || /^o\d/.test(key)) return 'openai'
  return 'other'
}

export interface TokenActivityDay {
  date: string
  tokens: number
  families: Partial<Record<TokenFamily, number>>
}

export interface TokenActivityData {
  generatedAt: string
  /** First day the usage record holds in full. */
  since: string
  days: TokenActivityDay[]
}
