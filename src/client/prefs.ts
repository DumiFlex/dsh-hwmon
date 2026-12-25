// What people can change on the Settings page.

import { persisted } from './persisted.ts'

export const PLACES = ['header', 'panel', 'both', 'off'] as const
export const PRESSES = ['popover', 'sidebar'] as const
export const STYLES = ['bar', 'number', 'graph'] as const
export const PALETTES = ['green', 'violet', 'pink', 'theme', 'custom'] as const
export const ITEMS = ['cpu', 'gpu', 'vram', 'ram', 'temp', 'power'] as const
export const CARD_PARTS = ['graphs', 'details', 'cores'] as const

export type Item = (typeof ITEMS)[number]
export type CardPart = (typeof CARD_PARTS)[number]

export interface Prefs {
  /** Where the readout shows. */
  place: (typeof PLACES)[number]
  /** What pressing the readout opens. */
  press: (typeof PRESSES)[number]
  style: (typeof STYLES)[number]
  palette: (typeof PALETTES)[number]
  /** Used by the 'custom' palette, as #rrggbb. */
  load: string
  mem: string
  /** Readout items. */
  items: Record<Item, boolean>
  /** Ids of GPUs left out of the readout. */
  hiddenGpus: string[]
  compact: boolean
  cards: Record<CardPart, boolean>
}

export const DEFAULTS: Prefs = {
  place: 'header', press: 'popover', style: 'bar', palette: 'green', load: '#0aac23', mem: '#338ced',
  items: { cpu: true, gpu: true, vram: true, ram: false, temp: false, power: false }, hiddenGpus: [],
  compact: false, cards: { graphs: true, details: true, cores: true },
}

const HEX = /^#[0-9a-f]{6}$/i

/** Keeps every valid field and replaces the rest, so one bad value never resets everything. */
export function parsePrefs(stored: unknown): Prefs {
  const from = (stored !== null && typeof stored === 'object' ? stored : {}) as Record<string, unknown>
  const pick = <K extends 'place' | 'press' | 'style' | 'palette'>(key: K, options: readonly Prefs[K][]): Prefs[K] =>
    options.includes(from[key] as Prefs[K]) ? from[key] as Prefs[K] : DEFAULTS[key]
  const color = (key: 'load' | 'mem'): string => (typeof from[key] === 'string' && HEX.test(from[key]) ? from[key] : DEFAULTS[key])
  const flags = <K extends string>(value: unknown, fallback: Record<K, boolean>): Record<K, boolean> => {
    const given = (value ?? {}) as Record<K, unknown>
    return Object.fromEntries(Object.entries(fallback).map(([k, v]) => [k, typeof given[k as K] === 'boolean' ? given[k as K] : v])) as Record<K, boolean>
  }
  return {
    place: pick('place', PLACES), press: pick('press', PRESSES), style: pick('style', STYLES), palette: pick('palette', PALETTES),
    load: color('load'), mem: color('mem'),
    items: flags(from.items, DEFAULTS.items),
    hiddenGpus: Array.isArray(from.hiddenGpus) ? from.hiddenGpus.filter(id => typeof id === 'string') : [],
    compact: from.compact === true,
    cards: flags(from.cards, DEFAULTS.cards),
  }
}

export const prefs = persisted('dsh-hwmon.prefs', parsePrefs)
export const change = (patch: Partial<Prefs>): void => prefs.set({ ...prefs.get(), ...patch })

type Pair = readonly [load: string, mem: string]

const PRESETS: Record<Exclude<Prefs['palette'], 'custom'>, { light: Pair; dark: Pair }> = {
  green: { light: ['#008a17', '#257de0'], dark: ['#0aac23', '#338ced'] },
  violet: { light: ['#7c3aed', '#00855a'], dark: ['#a27bf5', '#1aa890'] },
  pink: { light: ['#c2185b', '#1d6fd1'], dark: ['#ec5a96', '#3d95ee'] },
  // The accent of whatever theme is active, with a neutral second colour.
  theme: {
    light: ['var(--dsw-alias-state-business-primary,#257de0)', 'var(--dsw-alias-label-secondary,#5f6068)'],
    dark: ['var(--dsw-alias-state-business-primary,#338ced)', 'var(--dsw-alias-label-secondary,#a8a9b2)'],
  },
}

export function colors(p: Pick<Prefs, 'palette' | 'load' | 'mem'>): { light: Pair; dark: Pair } {
  return p.palette === 'custom' ? { light: [p.load, p.mem], dark: [p.load, p.mem] } : PRESETS[p.palette]
}

export function colorCss(p: Prefs): string {
  const { light, dark } = colors(p)
  return `.dhw{--dhw-load:${light[0]};--dhw-mem:${light[1]}}body[data-ds-dark-theme] .dhw{--dhw-load:${dark[0]};--dhw-mem:${dark[1]}}`
}

const luminance = (hex: string): number => {
  const [r, g, b] = [1, 3, 5].map(i => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  }) as [number, number, number]
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** WCAG contrast between two #rrggbb colours, 1 to 21. */
export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number]
  return (hi + 0.05) / (lo + 0.05)
}

/** The themes in which a bar of this colour is hard to see on a card. */
export const hardToSee = (color: string): ('light' | 'dark')[] =>
  (['light', 'dark'] as const).filter(theme => contrast(color, theme === 'light' ? '#ffffff' : '#232324') < 3)
