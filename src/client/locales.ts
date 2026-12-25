// Every language dsh offers. dsh picks one of them, and English when a text is missing.
import { de } from './locales/de.ts'
import { en, type Dictionary, type Key } from './locales/en.ts'
import { es } from './locales/es.ts'
import { fr } from './locales/fr.ts'
import { ja } from './locales/ja.ts'
import { pt } from './locales/pt.ts'
import { ru } from './locales/ru.ts'
import { zh } from './locales/zh.ts'

export const dictionaries = { en, zh, ja, es, fr, de, ru, pt } satisfies Record<string, Dictionary>

export { en, type Key }
export type T = (key: Key) => string
