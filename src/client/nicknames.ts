// GPU nicknames, by GPU id.

import { persisted } from './persisted.ts'

type Names = Readonly<Record<string, string>>

const store = persisted<Names>('dsh-hwmon.nicknames', stored =>
  Object.fromEntries(Object.entries(stored ?? {}).filter(([, v]) => typeof v === 'string')))

/** An empty name removes the nickname. */
export function setNickname(id: string, name: string): void {
  const { [id]: _, ...rest } = store.get()
  store.set(name.trim() ? { ...rest, [id]: name.trim() } : rest)
}

export const nicknames = store.get
export const useNicknames = store.use
