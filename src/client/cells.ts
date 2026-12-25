// What the readout shows, and how much of it fits in the header.

import type { GpuStat, HwData } from '../wire.ts'
import { celsius, pct, share, tempLevel, watts, type Level } from './format.ts'
import type { T } from './locales.ts'
import type { Item, Prefs } from './prefs.ts'
import { vramKey } from './store.ts'

export interface Cell {
  id: string
  item: Item
  label: string
  text: string
  /** Full name, shown on hover. */
  title?: string
  /** For the bar, 0 to 100. Null when there is no such share, as for a temperature. */
  share: number | null
  color: 'load' | 'mem'
  /** Key into the history, for the mini graph. */
  history?: string
  level?: Level
}

/** Everything the settings ask for, one GPU after the other. */
export function cellsFor(data: HwData, p: Prefs, names: Readonly<Record<string, string>>, t: T): Cell[] {
  const cells: Cell[] = []
  const cpu = data.cpu
  if (p.items.cpu) cells.push({ id: 'cpu', item: 'cpu', label: 'CPU', text: pct(cpu.total, t), share: cpu.total, color: 'load', history: 'cpu' })
  const add = (gpu: GpuStat, n: string): void => {
    const title = names[gpu.id] ?? gpu.name
    const memory = share(gpu.memUsedMb, gpu.memTotalMb)
    const all: Cell[] = [
      { id: `${gpu.id} gpu`, item: 'gpu', label: `GPU${n}`, text: pct(gpu.util, t), share: gpu.util, color: 'load', history: gpu.id },
      { id: `${gpu.id} vram`, item: 'vram', label: `${gpu.notes.includes('shared-memory') ? 'MEM' : 'VRAM'}${n}`, text: pct(memory, t), share: memory, color: 'mem', history: vramKey(gpu.id) },
      { id: `${gpu.id} temp`, item: 'temp', label: `${t('temp')}${n && ` ${n}`}`, text: celsius(gpu.tempC, t), share: null, color: 'load', level: tempLevel(gpu.tempC) },
      { id: `${gpu.id} power`, item: 'power', label: `${t('power')}${n && ` ${n}`}`, text: watts(gpu, t), share: null, color: 'load' },
    ]
    cells.push(...all.filter(c => p.items[c.item]).map(c => ({ ...c, title })))
  }
  data.gpus.forEach((gpu, i) => {
    // The number is the GPU's place in the machine, so hiding one never renames the others.
    if (!p.hiddenGpus.includes(gpu.id)) add(gpu, data.gpus.length === 1 ? '' : String(i))
  })
  const memory = share(data.mem.usedMb, data.mem.totalMb)
  if (p.items.ram) cells.push({ id: 'ram', item: 'ram', label: 'RAM', text: pct(memory, t), share: memory, color: 'mem', history: 'mem' })
  return cells
}

const HEADER_ORDER: readonly Item[] = ['cpu', 'gpu', 'vram', 'ram', 'temp', 'power']
/**
 * The items that fit in the header, in order of importance. An item kind shows
 * for every GPU or for none, except GPU load: that shows what fits and counts the rest.
 */
export function fitHeader(cells: readonly Cell[], room: number): { shown: Cell[]; more: number } {
  const shown: Cell[] = []
  let more = 0
  for (const item of HEADER_ORDER) {
    const group = cells.filter(c => c.item === item)
    const free = Math.max(0, room - shown.length)
    if (group.length <= free) shown.push(...group)
    else if (item === 'gpu' || shown.length === 0) {
      const some = group.slice(0, Math.max(shown.length === 0 ? 1 : 0, free))
      shown.push(...some)
      if (item === 'gpu') more = group.length - some.length
    } else break
  }
  return { shown, more }
}
