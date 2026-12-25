// The cards: one per GPU, then CPU and memory. Used by the full view and by
// the popover the readout opens.

import { useState, type ReactNode, type PointerEvent } from 'react'
import type { GpuStat, HwData } from '../wire.ts'
import * as fmt from './format.ts'
import type { Key, T } from './locales.ts'
import { setNickname, useNicknames } from './nicknames.ts'
import { prefs } from './prefs.ts'
import { HISTORY, useHardware } from './store.ts'

const VENDOR = { nvidia: 'NVIDIA', amd: 'AMD', intel: 'Intel', apple: 'Apple', other: '' }

const x = (i: number, count: number): number => ((HISTORY - count + i) / (HISTORY - 1)) * 100

/** Percentages as a line, newest at the right edge. */
export function Line({ values, color, children }: { values: readonly (number | null)[]; color: 'load' | 'mem'; children?: ReactNode }): ReactNode {
  // A missing reading breaks the line instead of drawing a false zero.
  const runs: [number, number][][] = []
  values.forEach((v, i) => {
    if (v === null) return
    if (i === 0 || values[i - 1] == null) runs.push([])
    runs.at(-1)!.push([x(i, values.length), 39 - (v / 100) * 38])
  })
  const path = (run: [number, number][]): string => run.map(([px, py]) => `${px.toFixed(2)},${py.toFixed(2)}`).join('L')
  return (
    <svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">
      <line x1="0" x2="100" y1="39.5" y2="39.5" stroke="var(--dhw-line)" vectorEffect="non-scaling-stroke" />
      {runs.map((run, i) => (
        <g key={i}>
          <path d={`M${run[0]![0]},40L${path(run)}L${run.at(-1)![0]},40Z`} style={{ fill: `var(--dhw-${color})` }} fillOpacity=".14" />
          <path d={`M${path(run)}`} fill="none" style={{ stroke: `var(--dhw-${color})` }} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        </g>
      ))}
      {children}
    </svg>
  )
}

/** Two minutes of percentages. Hover to read any second. */
function Sparkline({ values, label, color = 'load', t }: { values: readonly (number | null)[]; label: string; color?: 'load' | 'mem'; t: T }): ReactNode {
  const [hover, setHover] = useState<number | null>(null)
  if (!prefs.use().cards.graphs) return null
  const onMove = (e: PointerEvent<HTMLDivElement>): void => {
    const box = e.currentTarget.getBoundingClientRect()
    const i = Math.round(((e.clientX - box.left) / box.width) * (HISTORY - 1)) - (HISTORY - values.length)
    setHover(i >= 0 && i < values.length ? i : null)
  }
  const at = hover === null ? 0 : x(hover, values.length)
  return (
    <div className="dhw-spark" role="img" aria-label={`${label}: ${t('history')}`} onPointerMove={onMove} onPointerLeave={() => setHover(null)}>
      <Line values={values} color={color}>
        {hover !== null && <line x1={at} x2={at} y1="0" y2="40" stroke="var(--dhw-dim)" vectorEffect="non-scaling-stroke" />}
      </Line>
      {hover !== null && (
        <span className="dhw-tip" style={{ left: `${Math.min(88, Math.max(12, at))}%` }}>
          {fmt.pct(values[hover] ?? null, t)} · {t('ago').replace('{n}', String(values.length - 1 - hover))}
        </span>
      )}
    </div>
  )
}

function Hero({ value, t, children }: { value: number | null; t: T; children: ReactNode }): ReactNode {
  return <div className="dhw-hero"><span className={value === null ? 'dhw-big na' : 'dhw-big'}>{fmt.pct(value, t)}</span>{children}</div>
}

function MemoryMeter({ label, used, total, t }: { label: string; used: number | null; total: number | null; t: T }): ReactNode {
  const p = fmt.share(used, total)
  const level = fmt.memLevel(p)
  return (
    <div>
      <div className="dhw-meter-top">
        <span className="dhw-sub">{label}{level !== 'ok' && <span className={`dhw-${level}`}> · {t('full')}</span>}</span>
        <span>{fmt.memory(used, total, t)}</span>
      </div>
      {p !== null && <span className="dhw-track"><span className="dhw-fill" style={{ width: `${p}%`, background: 'var(--dhw-mem)' }} /></span>}
    </div>
  )
}

function Temp({ value, t }: { value: number | null; t: T }): ReactNode {
  const level = fmt.tempLevel(value)
  return <span className={level === 'ok' ? undefined : `dhw-${level}`}>{fmt.celsius(value, t)}{level !== 'ok' && ` ${t('hot')}`}</span>
}

function GpuName({ gpu, nickname, t }: { gpu: GpuStat; nickname: string | undefined; t: T }): ReactNode {
  const [draft, setDraft] = useState<string | null>(null)
  if (draft === null) {
    return <button type="button" className="dhw-name" title={t('rename')} aria-label={`${t('rename')}: ${nickname ?? gpu.name}`} onClick={() => setDraft(nickname ?? '')}>{nickname ?? gpu.name}</button>
  }
  return (
    <input
      className="dhw-rename" autoFocus maxLength={40} value={draft} placeholder={gpu.name} aria-label={`${t('rename')}: ${gpu.name}`}
      onChange={e => setDraft(e.target.value)}
      onBlur={() => { setNickname(gpu.id, draft); setDraft(null) }}
      onKeyDown={e => {
        if (e.key === 'Enter' && !e.nativeEvent.isComposing) e.currentTarget.blur()
        // Cancel the edit only; do not also close the popover around it.
        if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); setDraft(null) }
      }}
    />
  )
}

export function GpuCard({ gpu, history, t }: { gpu: GpuStat; history: readonly (number | null)[]; t: T }): ReactNode {
  const nickname = useNicknames()[gpu.id]
  const { details } = prefs.use().cards
  return (
    <section className="dhw-card" aria-label={nickname ?? gpu.name}>
      <div className="dhw-head">
        <GpuName gpu={gpu} nickname={nickname} t={t} />
        <span className="dhw-sub dhw-end" style={{ maxWidth: '50%' }}>{nickname ? gpu.name : VENDOR[gpu.vendor]}</span>
      </div>
      <Hero value={gpu.util} t={t}><Sparkline values={history} label={nickname ?? gpu.name} t={t} /></Hero>
      <MemoryMeter label={gpu.notes.includes('shared-memory') ? t('memory') : 'VRAM'} used={gpu.memUsedMb} total={gpu.memTotalMb} t={t} />
      {details && (
        <dl className="dhw-stats">
          <div><dt>{t('temp')}</dt><dd><Temp value={gpu.tempC} t={t} /></dd></div>
          <div><dt>{t('power')}</dt><dd>{fmt.power(gpu, t)}</dd></div>
          <div><dt>{t('fan')}</dt><dd>{fmt.fan(gpu, t)}</dd></div>
          <div><dt>{t('clock')}</dt><dd>{fmt.clock(gpu.clockMhz, t)}</dd></div>
        </dl>
      )}
      {gpu.notes.length > 0 && <div>{gpu.notes.map(note => <p key={note} className="dhw-note">{t(`note.${note}` as Key)}</p>)}</div>}
    </section>
  )
}

function CpuCard({ cpu, history, t }: { cpu: HwData['cpu']; history: readonly (number | null)[]; t: T }): ReactNode {
  const { cores } = prefs.use().cards
  return (
    <section className="dhw-card" aria-label="CPU">
      <div className="dhw-head"><span className="dhw-name">CPU</span><span className="dhw-sub dhw-end" style={{ maxWidth: '75%' }}>{cpu.model}</span></div>
      <Hero value={cpu.total} t={t}><Sparkline values={history} label="CPU" t={t} /></Hero>
      <div>
        <div className="dhw-meter-top">
          <span className="dhw-sub">{t('cores')} · {cpu.cores.length}</span>
          {cpu.tempC !== null && <Temp value={cpu.tempC} t={t} />}
        </div>
        {cores && (
          <div className="dhw-cores" role="img" aria-label={`${t('cores')}: ${cpu.cores.map(load => fmt.pct(load, t)).join(', ')}`}>
            {cpu.cores.map((load, i) => (
              <span key={i} className="dhw-core" title={`${t('cores')} ${i}: ${fmt.pct(load, t)}`}>
                <span className="dhw-fill" style={{ height: `${load}%`, background: 'var(--dhw-load)' }} />
              </span>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

export function Cards({ t }: { t: T }): ReactNode {
  const { data, error, history } = useHardware()
  const { compact } = prefs.use()
  if (!data) return <p className="dhw-note" role="status">{error ? `${t('failed')} ${error}` : t('loading')}</p>
  return (
    <div className={compact ? 'dhw-grid dhw-compact' : 'dhw-grid'}>
      {error !== null && <p className="dhw-banner" role="status">{t('stale')}</p>}
      {data.problems.length > 0 && <p className="dhw-banner">{data.problems.join(' · ')}</p>}
      {data.gpus.map(g => <GpuCard key={g.id} gpu={g} history={history[g.id] ?? []} t={t} />)}
      {data.gpus.length === 0 && <section className="dhw-card"><p className="dhw-note">{t(data.warming ? 'warming' : 'noGpu')}</p></section>}
      <CpuCard cpu={data.cpu} history={history.cpu ?? []} t={t} />
      <section className="dhw-card" aria-label={t('memory')}>
        <div className="dhw-head"><span className="dhw-name">{t('memory')}</span></div>
        <Hero value={fmt.share(data.mem.usedMb, data.mem.totalMb)} t={t}><Sparkline values={history.mem ?? []} label={t('memory')} color="mem" t={t} /></Hero>
        <MemoryMeter label={t('used')} used={data.mem.usedMb} total={data.mem.totalMb} t={t} />
      </section>
    </div>
  )
}

export function HardwareView({ t }: { t: T }): ReactNode {
  return <div className="dhw dhw-panel"><Cards t={t} /></div>
}
