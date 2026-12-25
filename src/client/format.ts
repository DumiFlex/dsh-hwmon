import type { GpuStat } from '../wire.ts'

export const NA = 'n/a'

export const pct = (n: number | null): string => (n === null ? NA : `${Math.round(n)}%`)
export const celsius = (n: number | null): string => (n === null ? NA : `${Math.round(n)}°C`)

const gb = (mb: number): string => (mb / 1024).toFixed(1)

/** "14.6 / 15.9 GB", or just the used part when the total is unknown. */
export function memory(used: number | null, total: number | null): string {
  if (used === null) return total === null ? NA : `${NA} / ${gb(total)} GB`
  return total === null ? `${gb(used)} GB` : `${gb(used)} / ${gb(total)} GB`
}

export const share = (used: number | null, total: number | null): number | null =>
  (used === null || !total ? null : Math.min(100, (used / total) * 100))

export function power(g: GpuStat): string {
  if (g.powerW !== null) return g.powerLimitW === null ? `${Math.round(g.powerW)} W` : `${Math.round(g.powerW)} / ${Math.round(g.powerLimitW)} W`
  return g.powerPct === null ? NA : `${Math.round(g.powerPct)}%`
}

/** The short form, without the limit. */
export const watts = (g: GpuStat): string => power({ ...g, powerLimitW: null })
export const fan = (g: GpuStat): string => (g.fanPct !== null ? pct(g.fanPct) : g.fanRpm !== null ? `${Math.round(g.fanRpm)} rpm` : NA)
export const clock = (mhz: number | null): string => (mhz === null ? NA : `${(mhz / 1000).toFixed(2)} GHz`)

export type Level = 'ok' | 'warn' | 'bad'
/** Busy is not a problem, so only heat and running out of memory raise a level. */
export const tempLevel = (c: number | null): Level => (c === null || c < 80 ? 'ok' : c < 90 ? 'warn' : 'bad')
export const memLevel = (p: number | null): Level => (p === null || p < 95 ? 'ok' : p < 98 ? 'warn' : 'bad')
