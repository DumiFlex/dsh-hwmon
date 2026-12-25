import type { GpuStat } from '../wire.ts'
import type { T } from './locales.ts'

export const pct = (n: number | null, t: T): string => (n === null ? t('na') : `${Math.round(n)}%`)
export const celsius = (n: number | null, t: T): string => (n === null ? t('na') : `${Math.round(n)}°C`)

const gb = (mb: number): string => (mb / 1024).toFixed(1)

/** "14.6 / 15.9 GB", or just the used part when the total is unknown. */
export function memory(used: number | null, total: number | null, t: T): string {
  if (used === null) return total === null ? t('na') : `${t('na')} / ${gb(total)} GB`
  return total === null ? `${gb(used)} GB` : `${gb(used)} / ${gb(total)} GB`
}

export const share = (used: number | null, total: number | null): number | null =>
  (used === null || !total ? null : Math.min(100, (used / total) * 100))

export function power(g: GpuStat, t: T): string {
  if (g.powerW !== null) return g.powerLimitW === null ? `${Math.round(g.powerW)} W` : `${Math.round(g.powerW)} / ${Math.round(g.powerLimitW)} W`
  return g.powerPct === null ? t('na') : `${Math.round(g.powerPct)}%`
}

/** The short form, without the limit. */
export const watts = (g: GpuStat, t: T): string => power({ ...g, powerLimitW: null }, t)
export const fan = (g: GpuStat, t: T): string => (g.fanPct !== null ? pct(g.fanPct, t) : g.fanRpm !== null ? `${Math.round(g.fanRpm)} rpm` : t('na'))
export const clock = (mhz: number | null, t: T): string => (mhz === null ? t('na') : `${(mhz / 1000).toFixed(2)} GHz`)

export type Level = 'ok' | 'warn' | 'bad'
/** Busy is not a problem, so only heat and running out of memory raise a level. */
export const tempLevel = (c: number | null): Level => (c === null || c < 80 ? 'ok' : c < 90 ? 'warn' : 'bad')
export const memLevel = (p: number | null): Level => (p === null || p < 95 ? 'ok' : p < 98 ? 'warn' : 'bad')
