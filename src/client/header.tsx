// The readout in the session header. Pressing it opens the details below it.

import { useRef, useState, type ReactNode } from 'react'
import { pct, share } from './format.ts'
import type { T } from './locales.ts'
import { useNicknames } from './nicknames.ts'
import { Cards } from './panel.tsx'
import { useHardware } from './store.ts'

/** More GPUs than this stay in the popover, so the header never overflows. */
const MAX_GPUS = 3

function Cell({ label, value, color, title }: { label: string; value: number | null; color: 'load' | 'mem'; title?: string }): ReactNode {
  return (
    <span className="dhw-cell" title={title}>
      <span className="dhw-sub">{label}</span>
      <span className="dhw-track"><span className="dhw-fill" style={{ width: `${value ?? 0}%`, background: `var(--dhw-${color})` }} /></span>
      <span className="dhw-val">{pct(value)}</span>
    </span>
  )
}

/** dsh offers no call for switching views, so press the tab. It is absent when folded into the More menu. */
const findTab = (label: string): HTMLElement | undefined =>
  [...document.querySelectorAll<HTMLElement>('[role="tab"]')].find(tab => tab.textContent?.trim() === label)

export function HeaderReadout({ t }: { t: T }): ReactNode {
  const { data } = useHardware()
  const names = useNicknames()
  const button = useRef<HTMLButtonElement>(null)
  const popover = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [hasTab, setHasTab] = useState(false)
  if (!data) return null

  const place = (): void => {
    const box = button.current!.getBoundingClientRect()
    const style = popover.current!.style
    style.top = `${box.bottom + 6}px`
    style.right = `${Math.max(8, document.documentElement.clientWidth - box.right)}px`
    setHasTab(findTab(t('title')) !== undefined)
  }
  const gpus = data.gpus.slice(0, MAX_GPUS)
  const only = data.gpus.length === 1 ? data.gpus[0]! : null
  return (
    <>
      <button ref={button} type="button" className="dhw dhw-chip" aria-label={t('open')} aria-haspopup="dialog" aria-expanded={open} onClick={() => { place(); popover.current!.togglePopover?.() }}>
        <Cell label="CPU" value={data.cpu.total} color="load" />
        {gpus.map((g, i) => <Cell key={g.id} label={only ? 'GPU' : `GPU${i}`} value={g.util} color="load" title={names[g.id] ?? g.name} />)}
        {only && <Cell label={only.notes.includes('shared-memory') ? 'MEM' : 'VRAM'} value={share(only.memUsedMb, only.memTotalMb)} color="mem" />}
        {data.gpus.length > MAX_GPUS && <span className="dhw-sub">+{data.gpus.length - MAX_GPUS}</span>}
      </button>
      <div ref={popover} popover="auto" className="dhw dhw-pop" role="dialog" aria-label={t('title')} onToggle={e => setOpen(e.nativeEvent.newState === 'open')}>
        {open && (
          <>
            <div className="dhw-pop-head">
              <span>{t('title')}</span>
              {hasTab && <button type="button" className="dhw-link" onClick={() => { popover.current!.hidePopover?.(); findTab(t('title'))?.click() }}>{t('fullView')}</button>}
            </div>
            <Cards t={t} />
          </>
        )}
      </div>
    </>
  )
}
