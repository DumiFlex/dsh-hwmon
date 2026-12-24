import type { GpuStat } from '../../wire.ts'
import { LinuxGpus } from './linux.ts'
import { readMac } from './mac.ts'
import { readNvidia, stopNvidia } from './nvidia.ts'
import { readWindows, stopWindows } from './windows.ts'

export interface GpuReport { gpus: GpuStat[]; warming: boolean; problems: string[] }

const linux = new LinuxGpus()

/** End the helper programs now instead of after their idle time. */
export function stopGpus(): void {
  stopNvidia()
  stopWindows()
}

/** nvidia-smi's reading wins over the bare listing of the same card. */
export function merge(nvidia: GpuStat[], others: GpuStat[]): GpuStat[] {
  const ids = new Set(nvidia.map(g => g.id))
  const all = [...nvidia, ...others.filter(g => !ids.has(g.id))]
  // Discrete cards first: they are what people watch.
  return all.sort((a, b) => Number(a.notes.includes('shared-memory')) - Number(b.notes.includes('shared-memory')))
}

export async function readGpus(platform = process.platform): Promise<GpuReport> {
  const problems: string[] = []
  const guard = async <T>(name: string, read: () => Promise<T>, fallback: T): Promise<T> => {
    try { return await read() } catch (e) { problems.push(`${name}: ${(e as Error).message}`); return fallback }
  }
  const nothing = { gpus: [] as GpuStat[], warming: false }
  const nvidia = platform === 'darwin' ? nothing : await guard('nvidia-smi', readNvidia, nothing)
  // While nvidia-smi starts, other readers must not list its cards as missing.
  const covered = nvidia.gpus.length > 0 || nvidia.warming
  let rest = nothing
  if (platform === 'win32') rest = await guard('windows', () => readWindows(covered), nothing)
  else if (platform === 'darwin') rest = { gpus: await guard('ioreg', readMac, []), warming: false }
  else if (platform === 'linux') rest = { gpus: await guard('sysfs', () => linux.read(), []), warming: false }
  const others = nvidia.warming ? rest.gpus.filter(g => g.vendor !== 'nvidia') : rest.gpus
  return { gpus: merge(nvidia.gpus, others), warming: nvidia.warming || rest.warming, problems }
}
