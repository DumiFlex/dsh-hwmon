// macOS GPUs through ioreg. Temperature and power need root there.

import { totalmem } from 'node:os'
import type { GpuStat, Vendor } from '../../wire.ts'
import { run } from '../exec.ts'
import { blankGpu, num, scale } from '../util.ts'

const MIB = 1024 * 1024

export function parseIoreg(out: string, systemMb: number): GpuStat[] {
  const gpus: GpuStat[] = []
  for (const block of out.split(/^\+-o /m).slice(1)) {
    const util = num(block.match(/"Device Utilization %"\s*=\s*(\d+)/)?.[1])
    if (util === null) continue
    const name = block.match(/"model"\s*=\s*<?"([^"]+)"/)?.[1] ?? block.match(/^\S+/)?.[0] ?? 'GPU'
    const vendor: Vendor = /AMD|Radeon/i.test(name) ? 'amd' : /Intel/i.test(name) ? 'intel' : 'apple'
    const shared = vendor !== 'amd'
    const used = num(block.match(shared ? /"In use system memory"\s*=\s*(\d+)/ : /"vramUsedBytes"\s*=\s*(\d+)/)?.[1])
    gpus.push({
      ...blankGpu(`mac-${vendor}-${gpus.length}`, name, vendor),
      util,
      memUsedMb: scale(used, MIB),
      memTotalMb: shared ? systemMb : num(block.match(/"VRAM,totalMB"\s*=\s*(\d+)/)?.[1]),
      notes: shared ? ['shared-memory', 'mac-no-sensors'] : ['mac-no-sensors'],
    })
  }
  return gpus
}

export async function readMac(): Promise<GpuStat[]> {
  return parseIoreg(await run('ioreg', ['-r', '-d', '1', '-w', '0', '-c', 'IOAccelerator']) ?? '', totalmem() / MIB)
}
