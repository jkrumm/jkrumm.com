/**
 * Observable Plot renders to static SVG at BUILD time (linkedom, no runtime
 * DOM) — Plot's options are literal color strings baked into the SVG markup,
 * not the app's live CSS cascade, so a build-time render can never react to a
 * runtime `[data-theme]` flip on its own.
 *
 * Fix: feed Plot these sentinel hex values, then rewrite each one in the
 * rendered SVG string to its CSS variable via `swapToCssVars`. The browser
 * resolves the real colour from basalt's tokens at paint time. The sentinels
 * are placeholders, never shown: only their being distinct matters.
 */

// [sentinel hex fed to Plot, CSS var it resolves to at paint time]
const CHART_HUES = [
  ['#0084d1', 'var(--chart-1)'], // = light --accent
  ['#908983', 'var(--chart-2)'], // STEEL
  ['#a8763f', 'var(--chart-3)'], // CLAY
  ['#5a8c6e', 'var(--chart-4)'], // MOSS
] as const

const INK_RAMP = [
  ['#737376', 'var(--faint)'], // = light --faint
  ['#262629', 'var(--ink)'], // = light --ink
] as const

const PALETTE = [...CHART_HUES, ...INK_RAMP]

export const ACCENT = CHART_HUES[0][0]
export const FAINT = INK_RAMP[0][0]

/** Sentinel hexes for a categorical series, in --chart-1..4 order. */
export const RANGE = CHART_HUES.map(([hex]) => hex)
/** CSS-var equivalents of RANGE, for markup rendered outside Plot (e.g. the legend). */
export const RANGE_CSS_VARS = CHART_HUES.map(([, cssVar]) => cssVar)

/** Rewrite every sentinel hex in a rendered SVG string to its CSS var equivalent. */
export function swapToCssVars(svg: string): string {
  return PALETTE.reduce((acc, [hex, cssVar]) => acc.replace(new RegExp(hex, 'gi'), cssVar), svg)
}
