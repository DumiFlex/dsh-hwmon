// The Hardware page in dsh's Settings. Every change applies at once.

import { useId, type ReactNode } from 'react'
import { cellsFor } from './cells.ts'
import { useHost } from './host.ts'
import type { Key, T } from './locales.ts'
import { useNicknames } from './nicknames.ts'
import { GpuCard } from './panel.tsx'
import { CARD_PARTS, change, colors, DEFAULTS, hardToSee, ITEMS, PALETTES, PLACES, prefs, PRESSES, STYLES, type Prefs } from './prefs.ts'
import { Cells } from './readout.tsx'
import { useHardware } from './store.ts'

function Group({ title, hint, children }: { title: string; hint?: string; children: ReactNode }): ReactNode {
  return (
    <fieldset className="dhw-group">
      <legend>{title}</legend>
      {hint && <p className="dhw-note">{hint}</p>}
      {children}
    </fieldset>
  )
}

function Choice<V extends string>({ options, value, onChange, children }: { options: readonly V[]; value: V; onChange: (v: V) => void; children: (v: V) => ReactNode }): ReactNode {
  const name = useId()
  return (
    <div className="dhw-options">
      {options.map(v => (
        <label key={v} className="dhw-option">
          <input type="radio" name={name} value={v} checked={v === value} onChange={() => onChange(v)} />
          {children(v)}
        </label>
      ))}
    </div>
  )
}

function Check({ checked, onChange, children }: { checked: boolean; onChange: (on: boolean) => void; children: ReactNode }): ReactNode {
  return <label className="dhw-option"><input type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)} />{children}</label>
}

function Swatch({ palette }: { palette: Prefs['palette'] }): ReactNode {
  const { light, dark } = colors({ ...prefs.use(), palette })
  return (
    <span className="dhw-swatch" aria-hidden="true">
      {([0, 1] as const).map(i => <span key={i}><i className="dhw-on-light" style={{ background: light[i] }} /><i className="dhw-on-dark" style={{ background: dark[i] }} /></span>)}
    </span>
  )
}

function ColorField({ label, value, onChange, t }: { label: string; value: string; onChange: (hex: string) => void; t: T }): ReactNode {
  const hard = hardToSee(value)
  return (
    <div className="dhw-color">
      <label><input type="color" value={value} onChange={e => onChange(e.target.value)} />{label}</label>
      {hard.map(theme => <p key={theme} className="dhw-note dhw-warn" role="status">{t(`hard.${theme}`)}</p>)}
    </div>
  )
}

function Preview({ t }: { t: T }): ReactNode {
  const p = prefs.use()
  const names = useNicknames()
  const { data, error, history } = useHardware()
  if (!data) return <p className="dhw-note">{error ? `${t('failed')} ${error}` : t('loading')}</p>
  const cells = cellsFor(data, p, names, t)
  const gpu = data.gpus.find(g => !p.hiddenGpus.includes(g.id)) ?? data.gpus[0]
  return (
    <div className={p.compact ? 'dhw-preview dhw-compact' : 'dhw-preview'}>
      <div className="dhw-card">{cells.length > 0 ? <Cells cells={cells} stacked /> : <p className="dhw-note">{t('nothingShown')}</p>}</div>
      {gpu && <GpuCard gpu={gpu} history={history[gpu.id] ?? []} t={t} />}
    </div>
  )
}

export function SettingsPage({ t }: { t: T }): ReactNode {
  const p = prefs.use()
  const names = useNicknames()
  const { data } = useHardware()
  const { hasPanel, openSidebar } = useHost()
  const text = (key: string): string => t(key as Key)
  const places: readonly Prefs['place'][] = hasPanel ? PLACES : PLACES.filter(v => v === 'header' || v === 'off')
  const place = places.includes(p.place) ? p.place : 'header'
  return (
    <div className="dhw dhw-settings">
      <h2>{t('title')}</h2>
      <Preview t={t} />
      <Group title={t('place')} hint={place === 'off' && openSidebar ? t('offHint') : undefined}>
        <Choice options={places} value={place} onChange={v => change({ place: v })}>{v => text(`place.${v}`)}</Choice>
      </Group>
      {openSidebar && (
        <Group title={t('press')}>
          <Choice options={PRESSES} value={p.press} onChange={press => change({ press })}>{v => text(`press.${v}`)}</Choice>
        </Group>
      )}
      <Group title={t('colors')}>
        <Choice options={PALETTES} value={p.palette} onChange={palette => change({ palette })}>{v => <><Swatch palette={v} />{text(`palette.${v}`)}</>}</Choice>
        {p.palette === 'custom' && (
          <div className="dhw-options">
            <ColorField label={t('colorLoad')} value={p.load} onChange={load => change({ load })} t={t} />
            <ColorField label={t('colorMem')} value={p.mem} onChange={mem => change({ mem })} t={t} />
          </div>
        )}
      </Group>
      <Group title={t('style')}>
        <Choice options={STYLES} value={p.style} onChange={style => change({ style })}>{v => text(`style.${v}`)}</Choice>
      </Group>
      <Group title={t('items')} hint={t('itemsHint')}>
        <div className="dhw-options">
          {ITEMS.map(item => <Check key={item} checked={p.items[item]} onChange={on => change({ items: { ...p.items, [item]: on } })}>{text(`item.${item}`)}</Check>)}
        </div>
        {data && data.gpus.length > 1 && (
          <div className="dhw-options">
            {data.gpus.map((g, i) => (
              <Check key={g.id} checked={!p.hiddenGpus.includes(g.id)} onChange={on => change({ hiddenGpus: on ? p.hiddenGpus.filter(id => id !== g.id) : [...p.hiddenGpus, g.id] })}>
                GPU{i} · {names[g.id] ?? g.name}
              </Check>
            ))}
          </div>
        )}
      </Group>
      <Group title={t('cards')}>
        <div className="dhw-options">
          <Check checked={p.compact} onChange={compact => change({ compact })}>{t('compact')}</Check>
          {CARD_PARTS.map(part => <Check key={part} checked={p.cards[part]} onChange={on => change({ cards: { ...p.cards, [part]: on } })}>{text(`card.${part}`)}</Check>)}
        </div>
      </Group>
      <div><button type="button" className="dhw-reset" onClick={() => prefs.set(DEFAULTS)}>{t('reset')}</button></div>
    </div>
  )
}
