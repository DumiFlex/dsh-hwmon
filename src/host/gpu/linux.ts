// AMD and Intel GPUs on Linux, from sysfs and /proc. NVIDIA cards are listed
// too, so one whose nvidia-smi is missing still shows up by name.

import { readlink } from 'node:fs/promises'
import { join } from 'node:path'
import type { GpuStat } from '../../wire.ts'
import { run } from '../exec.ts'
import { blankGpu, clampPct, list, num, readNum, readText, scale, vendorOf } from '../util.ts'

const MIB = 1024 * 1024

/** PCI slot to product name, from `lspci -D -vmm`. */
export function parseLspci(out: string): Map<string, string> {
  const names = new Map<string, string>()
  for (const block of out.split(/\n\s*\n/)) {
    const slot = block.match(/^Slot:\s*(\S+)/m)?.[1]
    const device = block.match(/^Device:\s*(.+)$/m)?.[1]?.trim()
    // "Navi 31 [Radeon RX 7900 XTX]": the bracket holds the name people know.
    if (slot && device) names.set(slot, device.match(/\[([^\]]+)\]\s*$/)?.[1] ?? device)
  }
  return names
}

interface Sensors { tempC: number | null; powerW: number | null; powerLimitW: number | null; energyUj: number | null; fanPct: number | null; fanRpm: number | null; clockMhz: number | null }

/** The card's hwmon directory. Units: millidegrees, microwatts, microjoules, hertz. */
async function readSensors(device: string): Promise<Sensors> {
  const none: Sensors = { tempC: null, powerW: null, powerLimitW: null, energyUj: null, fanPct: null, fanRpm: null, clockMhz: null }
  const name = (await list(join(device, 'hwmon')))[0]
  if (!name) return none
  const dir = join(device, 'hwmon', name)
  const files = (await list(dir)).sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))
  const at = (file: string): Promise<number | null> => (files.includes(file) ? readNum(join(dir, file)) : Promise.resolve(null))

  // Prefer the sensor vendors call "GPU temperature" over hotspot and memory.
  const temps = await Promise.all(files.filter(f => /^temp\d+_input$/.test(f)).map(async f => ({
    label: await readText(join(dir, f.replace('_input', '_label'))), value: await readNum(join(dir, f)),
  })))
  const temp = temps.find(t => t.label === 'edge' || t.label === 'pkg') ?? temps.find(t => t.label !== 'vram' && t.label !== 'mem')
  const energy = files.find(f => /^energy\d+_input$/.test(f))
  const pwm = await at('pwm1')
  return {
    tempC: scale(temp?.value ?? null, 1000),
    powerW: scale(await at('power1_average') ?? await at('power1_input'), 1e6),
    powerLimitW: scale(await at('power1_cap') ?? await at('power1_max'), 1e6),
    energyUj: energy ? await at(energy) : null,
    fanPct: pwm === null ? null : clampPct((pwm / (await at('pwm1_max') ?? 255)) * 100),
    fanRpm: await at('fan1_input'),
    clockMhz: scale(await at('freq1_input'), 1e6),
  }
}

/** One DRM client's counters for one GPU, from /proc/<pid>/fdinfo/<fd>. */
export interface DrmClient {
  pci: string
  client: string
  /** i915: busy nanoseconds per engine class. */
  busyNs: Record<string, number>
  /** xe: busy and total GPU cycles per engine class. */
  cycles: Record<string, { busy: number; total: number }>
  capacity: Record<string, number>
  localBytes: number
  systemBytes: number
}

const UNIT: Record<string, number> = { '': 1, B: 1, KiB: 1024, MiB: MIB, GiB: 1024 * MIB }

export function parseFdinfo(text: string): DrmClient | null {
  const kv = new Map([...text.matchAll(/^(drm-[\w-]+):\s*(.+)$/gm)].map(m => [m[1]!, m[2]!.trim()]))
  const pci = kv.get('drm-pdev')
  const client = kv.get('drm-client-id')
  if (!pci || !client) return null
  const out: DrmClient = { pci, client, busyNs: {}, cycles: {}, capacity: {}, localBytes: 0, systemBytes: 0 }
  // Prefer resident (really in memory) over total (allocated).
  const memKind = [...kv.keys()].some(k => k.startsWith('drm-resident-')) ? 'drm-resident-' : 'drm-total-'
  for (const [key, value] of kv) {
    const [amount = '0', unit = ''] = value.split(/\s+/)
    const n = Number(amount)
    if (!Number.isFinite(n)) continue
    if (key.startsWith('drm-engine-capacity-')) out.capacity[key.slice(20)] = n
    else if (key.startsWith('drm-engine-')) out.busyNs[key.slice(11)] = n
    else if (key.startsWith('drm-total-cycles-')) (out.cycles[key.slice(17)] ??= { busy: 0, total: 0 }).total = n
    else if (key.startsWith('drm-cycles-')) (out.cycles[key.slice(11)] ??= { busy: 0, total: 0 }).busy = n
    else if (key.startsWith(memKind)) {
      const region = key.slice(memKind.length)
      const bytes = n * (UNIT[unit] ?? 1)
      if (/^(local|vram)/.test(region)) out.localBytes += bytes
      else if (/^(system|gtt)/.test(region)) out.systemBytes += bytes
    }
  }
  return out
}

/** Load between two scans: the busiest engine class, as Task Manager and intel_gpu_top report it. */
export function drmUtil(prev: Map<string, DrmClient>, now: Map<string, DrmClient>, elapsedNs: number): number {
  const load: Record<string, number> = {}
  for (const [key, b] of now) {
    const a = prev.get(key)
    if (!a) continue
    for (const [engine, ns] of Object.entries(b.busyNs)) {
      load[engine] = (load[engine] ?? 0) + Math.max(0, ns - (a.busyNs[engine] ?? ns)) / elapsedNs / (b.capacity[engine] || 1)
    }
    for (const [engine, c] of Object.entries(b.cycles)) {
      const was = a.cycles[engine]
      if (was && c.total > was.total) {
        load[engine] = (load[engine] ?? 0) + Math.max(0, c.busy - was.busy) / (c.total - was.total) / (b.capacity[engine] || 1)
      }
    }
  }
  return clampPct(Math.max(0, ...Object.values(load)) * 100)
}

/** Every readable DRM client on the given GPUs, keyed so shared descriptors count once. */
async function scanClients(proc: string, slots: Set<string>): Promise<Map<string, DrmClient>> {
  const clients = new Map<string, DrmClient>()
  const pids = (await list(proc)).filter(p => /^\d+$/.test(p))
  await Promise.all(pids.map(async pid => {
    for (const fd of await list(join(proc, pid, 'fd'))) {
      const target = await readlink(join(proc, pid, 'fd', fd)).catch(() => '')
      if (!target.startsWith('/dev/dri/')) continue
      const client = parseFdinfo(await readText(join(proc, pid, 'fdinfo', fd)) ?? '')
      if (client && slots.has(client.pci)) clients.set(`${client.pci}/${client.client}`, client)
    }
  }))
  return clients
}

/** Reads one machine's GPUs; keeps the previous counters needed for rates. */
export class LinuxGpus {
  private names: Map<string, string> | null = null
  private energy = new Map<string, { uj: number; at: number }>()
  private clients: { at: number; map: Map<string, DrmClient> } | null = null
  private sys: string
  private proc: string
  private lspci: () => Promise<string | null>

  constructor(sys = '/sys', proc = '/proc', lspci = () => run('lspci', ['-D', '-vmm'], 3000)) {
    this.sys = sys
    this.proc = proc
    this.lspci = lspci
  }

  async read(now = performance.now()): Promise<GpuStat[]> {
    const drm = join(this.sys, 'class/drm')
    const cards = (await list(drm)).filter(c => /^card\d+$/.test(c)).sort((a, b) => Number(a.slice(4)) - Number(b.slice(4)))
    const found = await Promise.all(cards.map(async card => {
      const device = join(drm, card, 'device')
      const uevent = await readText(join(device, 'uevent')) ?? ''
      return {
        cardDir: join(drm, card), device,
        slot: uevent.match(/^PCI_SLOT_NAME=(.+)$/m)?.[1],
        driver: uevent.match(/^DRIVER=(.+)$/m)?.[1],
        vendor: vendorOf(num(await readText(join(device, 'vendor')))),
      }
    }))
    const gpus = found.filter(c => c.slot && (c.vendor === 'amd' || c.vendor === 'intel' || c.vendor === 'nvidia'))
    if (gpus.length === 0) return []

    this.names ??= parseLspci(await this.lspci() ?? '')
    const intel = new Set(gpus.filter(c => c.vendor === 'intel').map(c => c.slot!))
    const before = this.clients
    if (intel.size > 0) this.clients = { at: now, map: await scanClients(this.proc, intel) }

    return Promise.all(gpus.map(async ({ cardDir, device, slot, driver, vendor }) => {
      const id = slot!
      const label = { amd: 'AMD', intel: 'Intel', nvidia: 'NVIDIA' }[vendor as 'amd' | 'intel' | 'nvidia']
      const gpu = blankGpu(id, this.names!.get(id) ?? `${label} GPU`, vendor)
      if (vendor === 'nvidia') return { ...gpu, notes: ['nvidia-smi-missing' as const] }

      const s = await readSensors(device)
      Object.assign(gpu, { tempC: s.tempC, powerW: s.powerW, powerLimitW: s.powerLimitW, fanPct: s.fanPct, fanRpm: s.fanRpm, clockMhz: s.clockMhz })
      if (s.energyUj !== null) {
        const last = this.energy.get(id)
        if (last && now > last.at && s.energyUj >= last.uj) gpu.powerW = (s.energyUj - last.uj) / 1e3 / (now - last.at)
        this.energy.set(id, { uj: s.energyUj, at: now })
      }

      if (vendor === 'amd') {
        gpu.util = await readNum(join(device, 'gpu_busy_percent'))
        gpu.memUsedMb = scale(await readNum(join(device, 'mem_info_vram_used')), MIB)
        gpu.memTotalMb = scale(await readNum(join(device, 'mem_info_vram_total')), MIB)
      } else {
        gpu.clockMhz = driver === 'xe'
          ? await readNum(join(device, 'tile0/gt0/freq0/act_freq'))
          : await readNum(join(cardDir, 'gt_act_freq_mhz'))
        const mine = new Map([...this.clients!.map].filter(([, c]) => c.pci === id))
        if (before && now > before.at) gpu.util = drmUtil(before.map, mine, (now - before.at) * 1e6)
        const sum = (pick: (c: DrmClient) => number): number => [...mine.values()].reduce((n, c) => n + pick(c), 0)
        // Only discrete cards have a hwmon power/energy sensor or local memory.
        const discrete = s.energyUj !== null || sum(c => c.localBytes) > 0
        gpu.memUsedMb = sum(c => (discrete ? c.localBytes : c.systemBytes)) / MIB
        gpu.memTotalMb = scale(
          await readNum(join(cardDir, 'lmem_total_bytes')) ?? await readNum(join(device, 'tile0/physical_vram_size_bytes')), MIB)
        if (!discrete) gpu.notes.push('shared-memory')
        else if (gpu.memTotalMb === null) gpu.notes.push('vram-total-unknown')
        if (process.getuid?.() !== 0) gpu.notes.push('intel-own-processes')
      }
      if (gpu.tempC === null && s.powerW === null && s.energyUj === null) gpu.notes.push('no-sensors')
      return gpu
    }))
  }
}
