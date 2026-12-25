// What this dsh offers. Its parts load in any order and older versions lack some.

import { useSyncExternalStore } from 'react'

export interface Host {
  /** Opens the full view in the right sidebar; null when dsh has none. */
  openSidebar: (() => void) | null
  /** Whether dsh has a Session panel. */
  hasPanel: boolean
}

let host: Host = { openSidebar: null, hasPanel: false }
const listeners = new Set<() => void>()

export function setHost(patch: Partial<Host>): void {
  host = { ...host, ...patch }
  for (const notify of listeners) notify()
}

export const useHost = (): Host => useSyncExternalStore(
  notify => { listeners.add(notify); return () => { listeners.delete(notify) } }, () => host, () => host)
