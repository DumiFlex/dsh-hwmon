// Made-up readings for the preview and the client tests.
import type { GpuStat, HwData, Vendor } from '../src/wire.ts'

const gpu = (id: string, name: string, vendor: Vendor, rest: Partial<GpuStat>): GpuStat => ({
  id, name, vendor, util: null, tempC: null, powerW: null, powerLimitW: null, powerPct: null,
  fanPct: null, fanRpm: null, clockMhz: null, memUsedMb: null, memTotalMb: null, notes: [], ...rest,
})

const wave = (t: number, speed: number, low: number, high: number): number =>
  low + (high - low) * (0.5 + 0.35 * Math.sin(t / speed) + 0.15 * Math.sin(t / speed * 3.7))

export const SCENARIOS = ['mixed', 'single', 'limited', 'many', 'none', 'starting'] as const
export type Scenario = (typeof SCENARIOS)[number]

export function fleet(scenario: Scenario, now = Date.now()): HwData {
  const t = now / 1000
  const rtx = gpu('0000:01:00.0', 'NVIDIA GeForce RTX 5090', 'nvidia', { util: wave(t, 9, 55, 100), tempC: wave(t, 40, 66, 84), powerW: wave(t, 9, 280, 560), powerLimitW: 575, fanPct: 58, clockMhz: 2610, memUsedMb: 31600, memTotalMb: 32607 })
  const radeon = gpu('0000:03:00.0', 'Radeon RX 9070 XT', 'amd', { util: wave(t, 6, 10, 70), tempC: 57, powerW: wave(t, 6, 60, 240), powerLimitW: 304, fanPct: 34, fanRpm: 1120, clockMhz: 2890, memUsedMb: 9100, memTotalMb: 16304 })
  const arc = gpu('win-8086-e20b-0', 'Intel Arc B580 Graphics', 'intel', { util: wave(t, 5, 5, 45), tempC: 49, powerPct: 38, fanRpm: 890, memUsedMb: 4200, memTotalMb: 12216 })
  const uhd = gpu('0000:00:02.0', 'UHD Graphics 770', 'intel', { util: wave(t, 7, 0, 12), clockMhz: 1150, memUsedMb: 610, notes: ['shared-memory', 'intel-own-processes', 'no-sensors'] })
  const nouveau = gpu('0000:05:00.0', 'GeForce GTX 1080', 'nvidia', { notes: ['nvidia-smi-missing'] })
  const gpus: Record<Scenario, GpuStat[]> = {
    mixed: [rtx, radeon, arc], single: [rtx], limited: [uhd, nouveau], none: [], starting: [],
    many: Array.from({ length: 8 }, (_, i) => ({ ...rtx, id: `0000:0${i}:00.0`, util: wave(t + i * 5, 9, 20, 100) })),
  }
  const cores = Array.from({ length: 24 }, (_, i) => Math.max(0, wave(t + i * 11, 3 + (i % 5), 0, 90)))
  return {
    ts: now,
    cpu: { model: 'AMD Ryzen 9 7900X 12-Core Processor', cores, total: cores.reduce((a, b) => a + b, 0) / 24, tempC: 63 },
    mem: { usedMb: 41200, totalMb: 63400 },
    gpus: gpus[scenario], warming: scenario === 'starting', problems: [],
  }
}
