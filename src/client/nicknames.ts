// GPU nicknames, kept in this browser and shared by every view.

import { useSyncExternalStore } from 'react'

const KEY = 'dsh-hwmon.nicknames'
type Names = Readonly<Record<string, string>>

function load(): Names {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(KEY) ?? '{}')
    if (value === null || typeof value !== 'object') return {}
    return Object.fromEntries(Object.entries(value).filter(([, v]) => typeof v === 'string'))
  } catch { return {} }
}

let names = load()
const listeners = new Set<() => void>()

/** An empty name removes the nickname. */
export function setNickname(id: string, name: string): void {
  const { [id]: _, ...rest } = names
  names = name.trim() ? { ...rest, [id]: name.trim() } : rest
  try { localStorage.setItem(KEY, JSON.stringify(names)) } catch { /* storage blocked: kept until reload */ }
  for (const notify of listeners) notify()
}

export const useNicknames = (): Names => useSyncExternalStore(
  notify => { listeners.add(notify); return () => { listeners.delete(notify) } }, () => names, () => names)
