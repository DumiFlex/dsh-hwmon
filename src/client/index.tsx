// Browser half: the readout, the full view and the settings page.

import type { Context } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-client-locale/client'
import type {} from '@deepseek-ai/dsh-client-ui-conversation/client'
import type {} from '@deepseek-ai/dsh-client-ui-renderer/client'
import type {} from '@deepseek-ai/dsh-client-ui-session-panel/client'
import type {} from '@deepseek-ai/dsh-client-ui-settings/client'
import type {} from '@deepseek-ai/dsh-client-ui-sidebar-right/client'
import { setHost } from './host.ts'
import { dictionaries, type Key } from './locales.ts'
import { mascots } from './mascots.ts'
import { HardwareView } from './panel.tsx'
import { colorCss, prefs } from './prefs.ts'
import { HeaderReadout, PanelReadout } from './readout.tsx'
import { SettingsPage } from './settings.tsx'
import { CSS } from './styles.ts'

declare module '@deepseek-ai/dsh-client-ui-slots' {
  interface LocaleNamespaceMap { hwmon: Key }
}

const ID = 'dsh-hwmon'
const locale = 'hwmon'

export const inject = ['slots', 'locale']

export function apply(ctx: Context): void {
  const t = ctx.locale.bind(locale)
  const label = (): string => t('title')

  ctx.effect(() => {
    const style = document.createElement('style')
    style.dataset.plugin = ID
    const write = (): void => { style.textContent = CSS + colorCss(prefs.get()) }
    write()
    document.head.append(style)
    const stop = prefs.subscribe(write)
    return () => { stop(); style.remove() }
  }, `${ID}: styles`)
  ctx.effect(() => ctx.locale.register(locale, dictionaries), `${ID}: dictionaries`)

  ctx.effect(() => ctx.slots.inject('conversation.session.header.utilities', () => ctx.slots.register(
    { name: 'conversation.session.header.utilities', id: ID, order: -20, locale }, HeaderReadout)), `${ID}: header`)
  // Before 10, where dsh-claude-style puts its long sections.
  ctx.effect(() => ctx.slots.inject('conversation.session.panel.section', () => {
    const remove = ctx.slots.register({ name: 'conversation.session.panel.section', id: ID, order: 5, locale, label }, PanelReadout)
    setHost({ hasPanel: true })
    return () => { setHost({ hasPanel: false }); remove() }
  }), `${ID}: session panel`)
  ctx.effect(() => ctx.slots.inject('settings.section', () => ctx.slots.register(
    { name: 'settings.section', id: ID, order: 60, locale, label }, SettingsPage)), `${ID}: settings`)

  mascots(ctx, t, ID)

  // The full view is a tab of the right sidebar. A dsh without one gets a conversation tab.
  const addTab = (): (() => void) => ctx.slots.inject('conversation.view', () => ctx.slots.register(
    { name: 'conversation.view', id: ID, order: 20, locale, label }, HardwareView))
  let removeTab: (() => void) | undefined
  ctx.effect(() => {
    removeTab ??= addTab()
    return () => { removeTab?.(); removeTab = undefined }
  }, `${ID}: tab`)
  ctx.inject(['sidebarRight', 'sidebarRightTabs'], side => {
    side.effect(() => side.sidebarRightTabs.register({ id: ID, kind: ID, title: label, guide: [{ id: ID, order: 90, title: label, description: () => t('about') }] }), `${ID}: sidebar tab`)
    side.effect(() => side.slots.inject('sidebar.right.pane.tab', () => side.slots.register(
      { name: 'sidebar.right.pane.tab', key: ID, locale }, HardwareView)), `${ID}: sidebar view`)
    side.effect(() => {
      removeTab?.()
      removeTab = undefined
      setHost({ openSidebar: () => side.sidebarRight.openTab(ID) })
      return () => { setHost({ openSidebar: null }) }
    }, `${ID}: full view`)
  })
}
