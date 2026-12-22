import { factory } from './factory'
import { setup } from './setup'
import type { Story } from './story'

export const stories: Record<string, Story> = { setup, factory }
