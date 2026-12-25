// The always-visible readout: one line in the session header, one row per item
// in the Session panel. Pressing it opens the details.

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import type { HwData } from '../wire.ts'
import { cellsFor, fitHeader, type Cell } from './cells.ts'
import { useHost } from './host.ts'
import type { T } from './locales.ts'
import { useNicknames } from './nicknames.ts'
import { Cards, Line } from './panel.tsx'
import { prefs, type Prefs } from './prefs.ts'
import { useHardware } from './store.ts'

/** Pixels one item takes in the header, including the gap. */
const CELL_WIDTH: Record<Prefs['style'], number> = { bar: 120, number: 90, graph: 130 }

export function Cells({ cells, more = 0, stacked }: { cells: readonly Cell[]; more?: number; stacked: boolean }): ReactNode {
  const { style } = prefs.use()
  const { history } = useHardware()
  return (
    <span className={stacked ? `dhw-rows dhw-${style}` : 'dhw-line'}>
      {cells.map(c => (
        <span key={c.id} className="dhw-cell" title={c.title}>
          <span className="dhw-sub">{c.label}</span>
          {style === 'bar' && c.share !== null && <span className="dhw-track"><span className="dhw-fill" style={{ width: `${c.share}%`, background: `var(--dhw-${c.color})` }} /></span>}
          {style === 'graph' && c.history && <span className="dhw-mini"><Line values={history[c.history] ?? []} color={c.color} /></span>}
          <span className={c.level && c.level !== 'ok' ? `dhw-val dhw-${c.level}` : 'dhw-val'}>{c.text}</span>
        </span>
      ))}
      {more > 0 && <span className="dhw-sub">+{more}</span>}
    </span>
  )
}

/** How many items the header has room for: under half of it, so the title and tabs keep theirs. */
function useHeaderRoom(button: { current: HTMLElement | null }, style: Prefs['style'], enabled: boolean): number {
  const [width, setWidth] = useState(1000)
  useLayoutEffect(() => {
    const header = enabled ? button.current?.closest('header') : null
    if (!header || typeof ResizeObserver === 'undefined') return
    const measure = (): void => { if (header.clientWidth > 0) setWidth(header.clientWidth) }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(header)
    return () => observer.disconnect()
  }, [enabled])
  return Math.max(1, Math.floor((width * 0.45) / CELL_WIDTH[style]))
}

function Readout({ data, t, stacked }: { data: HwData; t: T; stacked: boolean }): ReactNode {
  const p = prefs.use()
  const names = useNicknames()
  const { openSidebar } = useHost()
  const button = useRef<HTMLButtonElement>(null)
  const popover = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const room = useHeaderRoom(button, p.style, !stacked)
  const all = cellsFor(data, p, names, t)
  const { shown, more } = stacked ? { shown: all, more: 0 } : fitHeader(all, room)

  useEffect(() => {
    const el = popover.current!
    // Not onToggle: React 18, which dsh 0.2 uses, delivers that for <details> only.
    const onToggle = (e: Event): void => setOpen((e as ToggleEvent).newState === 'open')
    el.addEventListener('toggle', onToggle)
    return () => el.removeEventListener('toggle', onToggle)
  }, [])

  const place = (): void => {
    const box = button.current!.getBoundingClientRect()
    const page = document.documentElement
    const style = popover.current!.style
    // Below the header, or beside the Session panel so it does not cover it.
    const height = Math.min(720, page.clientHeight - 80)
    style.top = `${stacked ? Math.max(8, Math.min(box.top, page.clientHeight - height - 8)) : box.bottom + 6}px`
    style.right = `${Math.max(8, Math.min(page.clientWidth - (stacked ? box.left - 12 : box.right), page.clientWidth - 428))}px`
  }
  const viaSidebar = p.press === 'sidebar' && openSidebar !== null
  const press = (): void => {
    if (viaSidebar) return openSidebar()
    place()
    popover.current!.togglePopover?.()
  }
  return (
    <>
      <button ref={button} type="button" className={stacked ? 'dhw dhw-chip dhw-stacked' : 'dhw dhw-chip'} aria-label={t('open')} aria-haspopup={viaSidebar ? undefined : 'dialog'} aria-expanded={viaSidebar ? undefined : open} onClick={press}>
        {all.length > 0 ? <Cells cells={shown} more={more} stacked={stacked} /> : t('title')}
      </button>
      <div ref={popover} popover="auto" className="dhw dhw-pop" role="dialog" aria-label={t('title')}>
        {open && (
          <>
            <div className="dhw-pop-head">
              <span>{t('title')}</span>
              {openSidebar && <button type="button" className="dhw-link" onClick={() => { popover.current!.hidePopover?.(); openSidebar() }}>{t('fullView')}</button>}
            </div>
            <Cards t={t} />
          </>
        )}
      </div>
    </>
  )
}

/** Waits for the first reading. A separate component, so a hidden readout never polls. */
function Live({ t, stacked }: { t: T; stacked: boolean }): ReactNode {
  const { data } = useHardware()
  return data && <Readout data={data} t={t} stacked={stacked} />
}

export function HeaderReadout({ t }: { t: T }): ReactNode {
  const { place } = prefs.use()
  const { hasPanel } = useHost()
  // Without a Session panel, "panel" would show nothing at all.
  return place === 'header' || place === 'both' || (place === 'panel' && !hasPanel) ? <Live t={t} stacked={false} /> : null
}

export function PanelReadout({ t }: { t: T }): ReactNode {
  const { place } = prefs.use()
  return place === 'panel' || place === 'both' ? <Live t={t} stacked /> : null
}
