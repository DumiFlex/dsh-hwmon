// CPU and memory. Node reads /proc, sysctl or the Windows API for us.

import { cpus, freemem, totalmem, type CpuInfo } from 'node:os'
import { join } from 'node:path'
import type { HwData } from '../wire.ts'
import { run } from './exec.ts'
import { clampPct, list, readNum, readText } from './util.ts'

const MIB = 1024 * 1024

type Times = Pick<CpuInfo, 'times'>

/** Busy percent per core between two snapshots. */
export function coreLoad(prev: Times[], now: Times[]): number[] {
  return now.map((core, i) => {
    const before = prev[i]?.times ?? core.times
    let total = 0
    for (const key of Object.keys(core.times) as (keyof CpuInfo['times'])[]) total += core.times[key] - before[key]
    return total <= 0 ? 0 : clampPct((1 - (core.times.idle - before.idle) / total) * 100)
  })
}

let previous = cpus()

const CPU_CHIPS = ['coretemp', 'k10temp', 'zenpower', 'cpu_thermal']

/** Linux only: macOS needs root for this, and Windows has no reliable source without admin. */
export async function cpuTemp(sys = '/sys'): Promise<number | null> {
  const hwmon = join(sys, 'class/hwmon')
  for (const chip of await list(hwmon)) {
    if (!CPU_CHIPS.includes(await readText(join(hwmon, chip, 'name')) ?? '')) continue
    const milli = await readNum(join(hwmon, chip, 'temp1_input'))
    if (milli !== null) return milli / 1000
  }
  return null
}

export async function readCpu(): Promise<HwData['cpu']> {
  const now = cpus()
  const cores = coreLoad(previous, now)
  previous = now
  return {
    model: now[0]?.model.trim() ?? '',
    total: cores.length ? cores.reduce((a, b) => a + b, 0) / cores.length : 0,
    cores,
    tempC: process.platform === 'linux' ? await cpuTemp() : null,
  }
}

/** Available bytes from `vm_stat`; os.freemem() on macOS counts cached files as used. */
export function parseVmStat(out: string): number | null {
  const page = Number(out.match(/page size of (\d+) bytes/)?.[1])
  if (!(page > 0)) return null
  const pages = (name: string): number => Number(out.match(new RegExp(`^Pages ${name}:\\s+(\\d+)`, 'm'))?.[1] ?? 0)
  return (pages('free') + pages('inactive') + pages('speculative')) * page || null
}

export async function readMem(): Promise<HwData['mem']> {
  const total = totalmem()
  const mac = process.platform === 'darwin' ? parseVmStat(await run('vm_stat', []) ?? '') : null
  return { totalMb: total / MIB, usedMb: Math.max(0, total - (mac ?? freemem())) / MIB }
}
