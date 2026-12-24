// The JSON contract between the host route and the browser. Types only.

export type Vendor = 'nvidia' | 'amd' | 'intel' | 'apple' | 'other'

/** Why a reading is missing or limited. The client turns these into sentences. */
export type Note =
  | 'nvidia-smi-missing'
  | 'intel-own-processes'
  | 'vram-total-unknown'
  | 'no-sensors'
  | 'mac-no-sensors'
  | 'windows-helper-failed'
  | 'shared-memory'

export interface GpuStat {
  /** Stable across reboots, so nicknames can be keyed on it. */
  id: string
  name: string
  vendor: Vendor
  /** Percent, 0-100. */
  util: number | null
  tempC: number | null
  powerW: number | null
  powerLimitW: number | null
  /** Percent of the board limit, where watts are not available. */
  powerPct: number | null
  fanPct: number | null
  fanRpm: number | null
  clockMhz: number | null
  memUsedMb: number | null
  memTotalMb: number | null
  notes: Note[]
}

export interface HwData {
  ts: number
  cpu: { model: string; total: number; cores: number[]; tempC: number | null }
  mem: { usedMb: number; totalMb: number }
  gpus: GpuStat[]
  /** True while a GPU reader is still starting, so "no GPU" would be premature. */
  warming: boolean
  problems: string[]
}
