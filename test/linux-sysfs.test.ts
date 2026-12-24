// Runs the Linux reader on a made-up /sys and /proc.
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { after, test } from 'node:test'
import { LinuxGpus } from '../src/host/gpu/linux.ts'
import { cpuTemp } from '../src/host/system.ts'

const root = mkdtempSync(join(tmpdir(), 'hwmon-'))
after(() => rmSync(root, { recursive: true }))
const put = (path: string, value: string | number): void => {
  mkdirSync(dirname(join(root, path)), { recursive: true })
  writeFileSync(join(root, path), `${value}\n`)
}
const card = (n: number, vendor: string, driver: string, slot: string): string => {
  const dir = `sys/class/drm/card${n}/device`
  put(`${dir}/vendor`, vendor)
  put(`${dir}/uevent`, `DRIVER=${driver}\nPCI_CLASS=30000\nPCI_SLOT_NAME=${slot}`)
  return dir
}

const amd = card(0, '0x1002', 'amdgpu', '0000:03:00.0')
put(`${amd}/gpu_busy_percent`, 88)
put(`${amd}/mem_info_vram_used`, 8 * 1024 ** 3)
put(`${amd}/mem_info_vram_total`, 24 * 1024 ** 3)
for (const [file, value] of Object.entries({
  temp1_input: 61000, temp1_label: 'edge', temp2_input: 78000, temp2_label: 'junction',
  power1_average: 212000000, power1_cap: 355000000, pwm1: 102, pwm1_max: 255, fan1_input: 1400, freq1_input: 2400000000,
})) put(`${amd}/hwmon/hwmon3/${file}`, value)

const intel = card(1, '0x8086', 'xe', '0000:04:00.0')
for (const [file, value] of Object.entries({
  temp2_input: 49000, temp2_label: 'pkg', temp3_input: 60000, temp3_label: 'vram', energy1_input: 5000000, power1_max: 190000000, fan1_input: 900,
})) put(`${intel}/hwmon/hwmon4/${file}`, value)
put(`${intel}/tile0/gt0/freq0/act_freq`, 2850)

card(2, '0x10de', 'nouveau', '0000:05:00.0')
card(3, '0x1af4', 'virtio-pci', '0000:06:00.0')
put('sys/class/drm/card0-DP-1/status', 'connected')

const gpus = new LinuxGpus(join(root, 'sys'), join(root, 'proc'), async () => 'Slot:\t0000:03:00.0\nDevice:\tNavi 31 [Radeon RX 7900 XTX]\n')

test('reads every vendor and skips virtual cards', async () => {
  const list = await gpus.read(1000)
  assert.deepEqual(list.map(g => g.name), ['Radeon RX 7900 XTX', 'Intel GPU', 'NVIDIA GPU'])
})

test('AMD: all readings, edge temperature rather than hotspot', async () => {
  const [g] = await gpus.read(2000)
  assert.deepEqual([g!.util, g!.tempC, g!.powerW, g!.powerLimitW, g!.fanPct, g!.fanRpm, g!.clockMhz, g!.memUsedMb, g!.memTotalMb, g!.notes],
    [88, 61, 212, 355, 40, 1400, 2400, 8192, 24576, []])
})

test('Intel: power is the energy used between two reads', async () => {
  await gpus.read(3000)
  put(`${intel}/hwmon/hwmon4/energy1_input`, 5000000 + 90000000)
  const g = (await gpus.read(4000))[1]!
  assert.deepEqual([g.powerW, g.powerLimitW, g.tempC, g.clockMhz, g.memTotalMb], [90, 190, 49, 2850, null])
  assert.ok(g.notes.includes('vram-total-unknown'))
})

test('Intel: load comes from DRM clients, counting shared descriptors once', { skip: process.platform === 'win32' && 'needs symlinks' }, async () => {
  const info = (busy: number, total: number): string => `drm-client-id:\t9\ndrm-pdev:\t0000:04:00.0\ndrm-cycles-ccs:\t${busy}\ndrm-total-cycles-ccs:\t${total}\ndrm-resident-vram0:\t2 GiB`
  mkdirSync(join(root, 'proc/42/fd'), { recursive: true })
  for (const fd of [3, 4]) symlinkSync('/dev/dri/renderD129', join(root, `proc/42/fd/${fd}`))
  for (const fd of [3, 4]) put(`proc/42/fdinfo/${fd}`, info(0, 0))
  await gpus.read(5000)
  for (const fd of [3, 4]) put(`proc/42/fdinfo/${fd}`, info(600, 1000))
  const g = (await gpus.read(6000))[1]!
  assert.deepEqual([g.util, g.memUsedMb], [60, 2048])
})

test('NVIDIA without nvidia-smi is listed with the reason', async () => {
  const g = (await gpus.read(7000))[2]!
  assert.deepEqual([g.id, g.util, g.notes], ['0000:05:00.0', null, ['nvidia-smi-missing']])
})

test('no /sys at all means no GPUs, not a crash', async () => {
  assert.deepEqual(await new LinuxGpus(join(root, 'missing')).read(), [])
})

test('CPU temperature comes from the CPU chip', async () => {
  put('sys/class/hwmon/hwmon0/name', 'nvme')
  put('sys/class/hwmon/hwmon0/temp1_input', 30000)
  put('sys/class/hwmon/hwmon1/name', 'k10temp')
  put('sys/class/hwmon/hwmon1/temp1_input', 55500)
  assert.equal(await cpuTemp(join(root, 'sys')), 55.5)
  assert.equal(await cpuTemp(join(root, 'missing')), null)
})
