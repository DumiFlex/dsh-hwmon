// One poll loop shared by every mounted view.

import { useSyncExternalStore } from 'react'
import type { HwData } from '../wire.ts'
import { share } from './format.ts'

const URL = '/plugins/dsh-hwmon/data'
const POLL_MS = 1000
/** Points kept per graph: two minutes. */
export const HISTORY = 120

export interface HwState {
  data: HwData | null
  /** Set while polls fail; `data` is then the last good reading. */
  error: string | null
  /** Percentages, oldest first: 'cpu', 'mem', and load and memory per GPU. */
  history: Readonly<Record<string, readonly (number | null)[]>>
}

let state: HwState = { data: null, error: null, history: {} }
const listeners = new Set<() => void>()
const followers = new Set<(data: HwData) => void>()
let timer: ReturnType<typeof setInterval> | undefined
let busy = false

export const vramKey = (id: string): string => `${id} vram`

export function nextHistory(old: HwState['history'], data: HwData): HwState['history'] {
  const add = (key: string, value: number | null): [string, (number | null)[]] => [key, [...(old[key] ?? []), value].slice(-HISTORY)]
  return Object.fromEntries([
    add('cpu', data.cpu.total), add('mem', share(data.mem.usedMb, data.mem.totalMb)),
    ...data.gpus.flatMap(g => [add(g.id, g.util), add(vramKey(g.id), share(g.memUsedMb, g.memTotalMb))]),
  ])
}

async function poll(): Promise<void> {
  if (busy || document.hidden) return
  busy = true
  try {
    const res = await fetch(URL)
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const data = await res.json() as HwData
    state = { data, error: null, history: nextHistory(state.history, data) }
    for (const follow of followers) follow(data)
  } catch (e) {
    state = { ...state, error: (e as Error).message }
  } finally {
    busy = false
  }
  for (const notify of listeners) notify()
}

function subscribe(notify: () => void): () => void {
  listeners.add(notify)
  if (listeners.size === 1) {
    timer = setInterval(() => void poll(), POLL_MS)
    void poll()
  }
  return () => {
    listeners.delete(notify)
    if (listeners.size === 0) clearInterval(timer)
  }
}

/** Hears every reading, without asking for any: it reads along while something is on the page. */
export function listen(follow: (data: HwData) => void): () => void {
  followers.add(follow)
  return () => { followers.delete(follow) }
}

export const useHardware = (): HwState => useSyncExternalStore(subscribe, () => state, () => state)
