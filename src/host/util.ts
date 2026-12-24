import { readFile, readdir } from 'node:fs/promises'
import type { GpuStat, Vendor } from '../wire.ts'

/** Number from tool output; blank, "[N/A]" and other text become null. */
export function num(value: string | null | undefined): number | null {
  if (value == null || value.trim() === '') return null
  const n = Number(value)
  return Number.isFinite(n) ? n : null
}

export const scale = (n: number | null, divisor: number): number | null => (n === null ? null : n / divisor)

export const clampPct = (n: number): number => Math.max(0, Math.min(100, n))

export async function readText(path: string): Promise<string | null> {
  try { return (await readFile(path, 'utf8')).trim() } catch { return null }
}

export const readNum = async (path: string): Promise<number | null> => num(await readText(path))

export async function list(path: string): Promise<string[]> {
  try { return await readdir(path) } catch { return [] }
}

/** A GPU with nothing measured yet. */
export function blankGpu(id: string, name: string, vendor: Vendor): GpuStat {
  return {
    id, name, vendor, util: null, tempC: null, powerW: null, powerLimitW: null, powerPct: null,
    fanPct: null, fanRpm: null, clockMhz: null, memUsedMb: null, memTotalMb: null, notes: [],
  }
}

/** PCI vendor id to vendor. */
export function vendorOf(pciVendor: number | null): Vendor {
  switch (pciVendor) {
    case 0x10de: return 'nvidia'
    case 0x1002: return 'amd'
    case 0x8086: return 'intel'
    case 0x106b: return 'apple'
    default: return 'other'
  }
}
