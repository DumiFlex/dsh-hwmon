import assert from 'node:assert/strict'
import { win32 } from 'node:path'
import { test } from 'node:test'
import { merge } from '../src/host/gpu/index.ts'
import { drmUtil, parseFdinfo, parseLspci } from '../src/host/gpu/linux.ts'
import { parseIoreg } from '../src/host/gpu/mac.ts'
import { nvidiaPaths, parseNvidiaLine, pciId } from '../src/host/gpu/nvidia.ts'
import { parseDirectX, toGpu } from '../src/host/gpu/windows.ts'
import { blankGpu } from '../src/host/util.ts'

test('nvidia-smi: a full reading', () => {
  const gpu = parseNvidiaLine('00000000:07:00.0, NVIDIA GeForce RTX 5060 Ti, 44.29, 12, 21.50, 180.00, 14916, 16311, 30, 2625')!
  assert.equal(gpu.id, '0000:07:00.0')
  assert.equal(gpu.name, 'NVIDIA GeForce RTX 5060 Ti')
  assert.deepEqual([gpu.tempC, gpu.util, gpu.powerW, gpu.powerLimitW, gpu.memUsedMb, gpu.memTotalMb, gpu.fanPct, gpu.clockMhz],
    [44.29, 12, 21.5, 180, 14916, 16311, 30, 2625])
})

test('nvidia-smi: unsupported fields are null, never 0', () => {
  const gpu = parseNvidiaLine('00000000:01:00.0, Tesla T4, 40, [N/A], [Not Supported], [N/A], [N/A], [N/A], [N/A], 300')!
  assert.deepEqual([gpu.util, gpu.powerW, gpu.memUsedMb, gpu.fanPct], [null, null, null, null])
})

test('nvidia-smi: messages are not readings', () => {
  assert.equal(parseNvidiaLine('NVIDIA-SMI has failed because it could not communicate with the NVIDIA driver.'), null)
  assert.equal(parseNvidiaLine('a, b, c, d, e, f, g, h, i, j'), null)
})

test('Windows programs are never looked up in the current folder', () => {
  for (const path of nvidiaPaths('win32')) assert.ok(win32.isAbsolute(path), path)
})

test('PCI ids match between nvidia-smi and the kernel', () => {
  assert.equal(pciId('00000000:0A:00.0'), '0000:0a:00.0')
  assert.equal(pciId('0000:0a:00.0'), '0000:0a:00.0')
})

test('lspci: marketing names', () => {
  const names = parseLspci('Slot:\t0000:03:00.0\nClass:\tVGA compatible controller\nVendor:\tAMD\nDevice:\tNavi 31 [Radeon RX 7900 XTX]\n\nSlot:\t0000:00:02.0\nDevice:\tUHD Graphics\n')
  assert.equal(names.get('0000:03:00.0'), 'Radeon RX 7900 XTX')
  assert.equal(names.get('0000:00:02.0'), 'UHD Graphics')
})

const drm = (text: string) => { const c = parseFdinfo(text)!; return new Map([[`${c.pci}/${c.client}`, c]]) }

test('Intel i915: load from busy nanoseconds, split over engines of a class', () => {
  const at = (render: number, video: number): string => `pos:\t0\ndrm-driver:\ti915\ndrm-client-id:\t7\ndrm-pdev:\t0000:03:00.0
drm-engine-render:\t${render} ns\ndrm-engine-video:\t${video} ns\ndrm-engine-capacity-video:\t2\ndrm-total-local0:\t2 GiB\ndrm-resident-local0:\t1024 MiB\n`
  const a = drm(at(0, 0)), b = drm(at(4e8, 1e9))
  assert.equal(drmUtil(a, b, 1e9), 50) // video: 1 s over 2 engines beats render: 40 %
  assert.equal([...b.values()][0]!.localBytes, 1024 ** 3)
  assert.equal(drmUtil(new Map(), b, 1e9), 0, 'a client first seen now has no rate yet')
})

test('Intel xe: load from GPU cycles', () => {
  const at = (busy: number, total: number): string => `drm-client-id:\t1\ndrm-pdev:\t0000:03:00.0\ndrm-cycles-ccs:\t${busy}\ndrm-total-cycles-ccs:\t${total}\ndrm-resident-vram0:\t512 MiB\n`
  const b = drm(at(750, 1000))
  assert.equal(drmUtil(drm(at(0, 0)), b, 1e9), 75)
  assert.equal([...b.values()][0]!.localBytes, 512 * 1024 ** 2)
})

test('fdinfo of ordinary files is ignored', () => assert.equal(parseFdinfo('pos:\t0\nflags:\t02\n'), null))

test('macOS: Apple and AMD accelerators', () => {
  const [apple, amd, ...rest] = parseIoreg(`+-o AGXAcceleratorG13G  <class AGX>
    "model" = "Apple M1"
    "PerformanceStatistics" = {"In use system memory"=1073741824,"Device Utilization %"=37}
+-o AMDAccelerator <class AMD>
    "model" = "AMD Radeon Pro 5500M"
    "VRAM,totalMB" = 8192
    "PerformanceStatistics" = {"vramUsedBytes"=2147483648,"Device Utilization %"=5}
+-o Idle <class X>
`, 16384)
  assert.deepEqual([apple!.vendor, apple!.util, apple!.memUsedMb, apple!.memTotalMb], ['apple', 37, 1024, 16384])
  assert.deepEqual([amd!.vendor, amd!.memUsedMb, amd!.memTotalMb], ['amd', 2048, 8192])
  assert.equal(rest.length, 0)
})

const entry = (name: string, vendor: string, device: string, luid: string, dedicated: string): string => `
HKEY_LOCAL_MACHINE\\SOFTWARE\\Microsoft\\DirectX\\{X}
    Description    REG_SZ    ${name}
    VendorId    REG_DWORD    ${vendor}
    DeviceId    REG_DWORD    ${device}
    AdapterLuid    REG_QWORD    ${luid}
    DedicatedVideoMemory    REG_QWORD    ${dedicated}
    SharedSystemMemory    REG_QWORD    0x200000000
`

test('Windows: adapters, without Microsoft software ones; twins get their own id', () => {
  const arc = entry('Intel(R) Arc(TM) B580 Graphics', '0x8086', '0xe20b', '0x119a6', '0x2f8000000')
  const found = parseDirectX(arc + arc.replace('0x119a6', '0x2') + entry('Microsoft Basic Render Driver', '0x1414', '0x8c', '0x3', '0x0'))
  assert.deepEqual(found.map(a => a.id), ['win-8086-e20b-0', 'win-8086-e20b-1'])
  assert.equal(found[0]!.name, 'Intel Arc B580 Graphics')
  assert.equal(found[0]!.luid, String(0x119a6))
})

test('Windows: discrete, integrated and unreadable adapters', () => {
  const [arc] = parseDirectX(entry('Intel(R) Arc(TM) B580 Graphics', '0x8086', '0xe20b', '0x1', '0x300000000'))
  const [igpu] = parseDirectX(entry('AMD Radeon(TM) Graphics', '0x1002', '0x1', '0x2', '0x20000000'))
  const reading = { luid: '1', util: 40.5, ded: 4 * 1024 ** 3, shr: 1024 ** 3, temp: -1, fan: -1, power: -1 }
  const d = toGpu(arc!, reading)
  assert.deepEqual([d.vendor, d.util, d.memUsedMb, d.memTotalMb, d.tempC, d.notes], ['intel', 40.5, 4096, 12288, null, ['no-sensors']])
  const i = toGpu(igpu!, { ...reading, temp: 50, power: 12 })
  assert.deepEqual([i.memUsedMb, i.memTotalMb, i.tempC, i.powerPct, i.notes], [5120, 8704, 50, 12, ['shared-memory']])
  assert.deepEqual(toGpu(arc!, undefined).notes, ['windows-helper-failed'])
})

test('mixed vendors: each card once, discrete first', () => {
  const nvidia = { ...blankGpu('0000:01:00.0', 'RTX', 'nvidia'), util: 5 }
  const igpu = { ...blankGpu('0000:00:02.0', 'UHD', 'intel'), notes: ['shared-memory' as const] }
  const all = merge([nvidia], [igpu, blankGpu('0000:01:00.0', 'RTX', 'nvidia'), blankGpu('0000:03:00.0', 'RX', 'amd')])
  assert.deepEqual(all.map(g => [g.name, g.util]), [['RTX', 5], ['RX', null], ['UHD', null]])
})
