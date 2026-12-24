// NVIDIA GPUs on Linux and Windows, through the nvidia-smi the driver installs.

import type { GpuStat } from '../../wire.ts'
import { LineStream, system32 } from '../exec.ts'
import { blankGpu, num } from '../util.ts'

const FIELDS = [
  'pci.bus_id', 'name', 'temperature.gpu', 'utilization.gpu', 'power.draw', 'power.limit',
  'memory.used', 'memory.total', 'fan.speed', 'clocks.gr',
]
const ARGS = [`--query-gpu=${FIELDS.join(',')}`, '--format=csv,noheader,nounits', '-lms', '1000']
const STALE_MS = 5000

/** "00000000:01:00.0" and "0000:01:00.0" are the same slot; use the kernel's form. */
export function pciId(busId: string): string {
  const [domain = '', ...rest] = busId.toLowerCase().split(':')
  return [domain.slice(-4).padStart(4, '0'), ...rest].join(':')
}

/** One CSV line of nvidia-smi output, or null when it is not a reading. */
export function parseNvidiaLine(line: string): GpuStat | null {
  const f = line.split(',').map(s => s.trim())
  if (f.length !== FIELDS.length || !/^[0-9a-f]+:[0-9a-f]+:[0-9a-f]+\.\d$/i.test(f[0]!)) return null
  const memTotalMb = num(f[7])
  return {
    ...blankGpu(pciId(f[0]!), f[1]!, 'nvidia'),
    tempC: num(f[2]), util: num(f[3]), powerW: num(f[4]), powerLimitW: num(f[5]),
    memUsedMb: num(f[6]), memTotalMb, fanPct: num(f[8]), clockMhz: num(f[9]),
    notes: memTotalMb === null ? ['shared-memory'] : [],
  }
}

/** Where the driver puts nvidia-smi: System32, or its own folder for old drivers. */
export const nvidiaPaths = (platform = process.platform): string[] => (platform === 'win32'
  ? [system32('nvidia-smi.exe'), 'C:\\Program Files\\NVIDIA Corporation\\NVSMI\\nvidia-smi.exe']
  : ['nvidia-smi'])

const latest = new Map<string, { gpu: GpuStat; at: number }>()

const stream = new LineStream({
  commands: nvidiaPaths().map(path => [path, ARGS]),
  onLine: line => {
    const gpu = parseNvidiaLine(line)
    if (gpu) latest.set(gpu.id, { gpu, at: Date.now() })
  },
})

export const stopNvidia = (): void => stream.stop()

export async function readNvidia(): Promise<{ gpus: GpuStat[]; warming: boolean }> {
  const state = await stream.touch(1500)
  const fresh = [...latest.values()].filter(e => Date.now() - e.at < STALE_MS)
  return { gpus: fresh.map(e => e.gpu), warming: state === 'starting' && fresh.length === 0 }
}
