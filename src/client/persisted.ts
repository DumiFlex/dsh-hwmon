// A value kept in this browser and shared by every view and every open tab.

import { useSyncExternalStore } from 'react'

export interface Persisted<T> {
  get: () => T
  set: (value: T) => void
  subscribe: (notify: () => void) => () => void
  use: () => T
}

/** `parse` receives whatever was stored, possibly undefined or broken, and always returns a valid value. */
export function persisted<T>(key: string, parse: (stored: unknown) => T): Persisted<T> {
  const load = (): T => {
    try { return parse(JSON.parse(localStorage.getItem(key) ?? 'null')) } catch { return parse(null) }
  }
  let value = load()
  const listeners = new Set<() => void>()
  const update = (next: T): void => {
    value = next
    for (const notify of listeners) notify()
  }
  const onStorage = (e: StorageEvent): void => { if (e.key === key || e.key === null) update(load()) }
  const get = (): T => value
  const subscribe = (notify: () => void): (() => void) => {
    if (listeners.size === 0) window.addEventListener('storage', onStorage)
    listeners.add(notify)
    return () => {
      listeners.delete(notify)
      if (listeners.size === 0) window.removeEventListener('storage', onStorage)
    }
  }
  return {
    get,
    set: next => {
      try { localStorage.setItem(key, JSON.stringify(next)) } catch { /* storage blocked: kept until reload */ }
      update(next)
    },
    subscribe,
    use: () => useSyncExternalStore(subscribe, get, get),
  }
}
