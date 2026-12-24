// Browser half: the header readout and the Hardware tab.

import type { Context } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-client-locale/client'
import type {} from '@deepseek-ai/dsh-client-ui-conversation/client'
import type {} from '@deepseek-ai/dsh-client-ui-renderer/client'
import { HeaderReadout } from './header.tsx'
import { en, zh, type Key } from './locales.ts'
import { HardwareView } from './panel.tsx'
import { CSS } from './styles.ts'

declare module '@deepseek-ai/dsh-client-ui-slots' {
  interface LocaleNamespaceMap { hwmon: Key }
}

const ID = 'dsh-hwmon'

export const inject = ['slots', 'locale']

export function apply(ctx: Context): void {
  const t = ctx.locale.bind('hwmon')
  ctx.effect(() => {
    const style = document.createElement('style')
    style.dataset.plugin = ID
    style.textContent = CSS
    document.head.append(style)
    return () => { style.remove() }
  }, `${ID}: styles`)
  ctx.effect(() => ctx.locale.register('hwmon', { en, zh }), `${ID}: dictionaries`)
  ctx.effect(() => ctx.slots.inject('conversation.view', () => ctx.slots.register(
    { name: 'conversation.view', id: ID, order: 20, locale: 'hwmon', label: () => t('title') }, HardwareView)), `${ID}: tab`)
  ctx.effect(() => ctx.slots.inject('conversation.session.header.utilities', () => ctx.slots.register(
    { name: 'conversation.session.header.utilities', id: ID, order: -20, locale: 'hwmon' }, HeaderReadout)), `${ID}: header`)
}
