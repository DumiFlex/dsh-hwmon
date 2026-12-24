// Any GPU on Windows, without vendor tools or admin rights. A small PowerShell
// helper reads the same sources as Task Manager: the "GPU Engine" and "GPU
// Adapter Memory" performance counters, and D3DKMT for temperature, fan and
// power. It only runs when nvidia-smi does not already cover every GPU.

import type { GpuStat } from '../../wire.ts'
import { LineStream, run, system32 } from '../exec.ts'
import { blankGpu, num, scale, vendorOf } from '../util.ts'

const MIB = 1024 * 1024
const STALE_MS = 8000

export interface Adapter { id: string; luid: string; name: string; vendorId: number; dedicated: number; shared: number }

/** Adapters from `reg query HKLM\SOFTWARE\Microsoft\DirectX /s`. */
export function parseDirectX(out: string): Adapter[] {
  const adapters: Adapter[] = []
  const seen = new Map<string, number>()
  for (const block of out.split(/^HKEY_/m)) {
    const get = (key: string): string | undefined => block.match(new RegExp(`^\\s+${key}\\s+REG_\\w+\\s+(.+?)\\s*$`, 'm'))?.[1]
    const name = get('Description')
    const luid = get('AdapterLuid')
    const vendorId = num(get('VendorId'))
    // 0x1414 is Microsoft: software and virtual adapters.
    if (!name || !luid || vendorId === null || vendorId === 0x1414) continue
    const key = `win-${vendorId.toString(16)}-${(num(get('DeviceId')) ?? 0).toString(16)}`
    const nth = seen.get(key) ?? 0
    seen.set(key, nth + 1)
    adapters.push({
      id: `${key}-${nth}`, luid: BigInt(luid).toString(), name: name.replace(/\((R|TM)\)/g, ''), vendorId,
      dedicated: num(get('DedicatedVideoMemory')) ?? 0, shared: num(get('SharedSystemMemory')) ?? 0,
    })
  }
  return adapters
}

/** One helper reading; -1 means the driver did not provide it. */
interface Reading { luid: string; util: number; ded: number; shr: number; temp: number; fan: number; power: number }

const known = (n: number): number | null => (n < 0 ? null : n)

export function toGpu(a: Adapter, r: Reading | undefined): GpuStat {
  const gpu = blankGpu(a.id, a.name, vendorOf(a.vendorId))
  if (!r) return { ...gpu, notes: ['windows-helper-failed'] }
  // Integrated GPUs reserve only a sliver of memory and borrow the rest.
  const integrated = a.dedicated <= 1024 * MIB
  gpu.util = known(r.util)
  gpu.memUsedMb = scale(integrated ? Math.max(0, r.ded) + Math.max(0, r.shr) : known(r.ded), MIB)
  gpu.memTotalMb = (integrated ? a.dedicated + a.shared : a.dedicated) / MIB
  gpu.tempC = known(r.temp)
  gpu.fanRpm = known(r.fan)
  gpu.powerPct = known(r.power)
  if (integrated) gpu.notes.push('shared-memory')
  if (gpu.tempC === null && gpu.powerPct === null) gpu.notes.push('no-sensors')
  return gpu
}

const CSHARP = `
using System; using System.Collections; using System.Collections.Generic; using System.Diagnostics;
using System.Globalization; using System.Runtime.InteropServices; using System.Text;
public static class HwMon {
  [StructLayout(LayoutKind.Sequential)] struct Open { public long Luid; public uint H; }
  [StructLayout(LayoutKind.Sequential)] struct Close { public uint H; }
  [StructLayout(LayoutKind.Sequential)] struct Query { public uint H; public uint Type; public IntPtr Data; public uint Size; }
  [StructLayout(LayoutKind.Sequential)] struct Perf { public uint Phys; public ulong MemF, MaxMemF, MaxMemOc, MemBw, Pcie; public uint Fan, Power, Temp; public byte Pso; }
  [DllImport("gdi32.dll")] static extern int D3DKMTOpenAdapterFromLuid(ref Open o);
  [DllImport("gdi32.dll")] static extern int D3DKMTCloseAdapter(ref Close c);
  [DllImport("gdi32.dll")] static extern int D3DKMTQueryAdapterInfo(ref Query q);
  static Dictionary<string, CounterSample> last = new Dictionary<string, CounterSample>();
  static long Luid(string s) {
    int i = s.IndexOf("luid_0x"); if (i < 0) return -1;
    string[] p = s.Substring(i + 5).Split('_');
    return (Convert.ToInt64(p[0], 16) << 32) | Convert.ToInt64(p[1], 16);
  }
  static ICollection Read(string category, string counter) {
    InstanceDataCollection c = new PerformanceCounterCategory(category).ReadCategory()[counter];
    return c == null ? new object[0] : c.Values;
  }
  static void Add(Dictionary<long, double> d, long k, double v) { double o; d.TryGetValue(k, out o); d[k] = o + v; }
  static double Get(Dictionary<long, double> d, long k, double other) { double v; return d.TryGetValue(k, out v) ? v : other; }
  public static string Sample(long[] luids) {
    bool first = last.Count == 0;
    Dictionary<string, CounterSample> now = new Dictionary<string, CounterSample>();
    Dictionary<string, double> engines = new Dictionary<string, double>();
    foreach (InstanceData d in Read("GPU Engine", "Utilization Percentage")) {
      now[d.InstanceName] = d.Sample; CounterSample was;
      if (!last.TryGetValue(d.InstanceName, out was)) continue;
      double t = d.Sample.TimeStamp100nSec - was.TimeStamp100nSec; if (t <= 0) continue;
      string key = d.InstanceName.Substring(Math.Max(0, d.InstanceName.IndexOf("luid_")));
      double o; engines.TryGetValue(key, out o);
      engines[key] = o + Math.Max(0, d.Sample.RawValue - was.RawValue) * 100.0 / t;
    }
    last = now;
    Dictionary<long, double> util = new Dictionary<long, double>();
    foreach (KeyValuePair<string, double> e in engines) { long l = Luid(e.Key); util[l] = Math.Max(Get(util, l, 0), Math.Min(100, e.Value)); }
    Dictionary<long, double> ded = new Dictionary<long, double>(), shr = new Dictionary<long, double>();
    foreach (InstanceData d in Read("GPU Adapter Memory", "Dedicated Usage")) Add(ded, Luid(d.InstanceName), d.RawValue);
    foreach (InstanceData d in Read("GPU Adapter Memory", "Shared Usage")) Add(shr, Luid(d.InstanceName), d.RawValue);
    StringBuilder b = new StringBuilder();
    foreach (long luid in luids) {
      Open o = new Open(); o.Luid = luid;
      if (D3DKMTOpenAdapterFromLuid(ref o) != 0) continue;
      Perf f = new Perf(); int n = Marshal.SizeOf(typeof(Perf)); IntPtr p = Marshal.AllocHGlobal(n);
      try {
        Marshal.StructureToPtr(f, p, false);
        Query q = new Query(); q.H = o.H; q.Type = 62; q.Data = p; q.Size = (uint)n;
        if (D3DKMTQueryAdapterInfo(ref q) == 0) f = (Perf)Marshal.PtrToStructure(p, typeof(Perf));
      } finally { Marshal.FreeHGlobal(p); Close c = new Close(); c.H = o.H; D3DKMTCloseAdapter(ref c); }
      if (b.Length > 0) b.Append(',');
      b.AppendFormat(CultureInfo.InvariantCulture,
        "{{\\"luid\\":\\"{0}\\",\\"util\\":{1:0.0},\\"ded\\":{2:0},\\"shr\\":{3:0},\\"temp\\":{4:0.0},\\"fan\\":{5},\\"power\\":{6:0.0}}}",
        luid, first ? -1 : Get(util, luid, 0), Get(ded, luid, -1), Get(shr, luid, -1),
        f.Temp == 0 ? -1 : f.Temp / 10.0, f.Fan == 0 ? -1 : (long)f.Fan, f.Power == 0 ? -1 : f.Power / 10.0);
    }
    return b.Length == 0 ? null : "[" + b + "]";
  }
}`

/** The helper exits by itself when dsh is gone or no adapter can be opened. */
export function helperScript(luids: string[], parentPid: number): string {
  return `$ErrorActionPreference='Stop'
Add-Type -TypeDefinition @'
${CSHARP}
'@
[long[]]$luids=${luids.join(',')}
while(Get-Process -Id ${parentPid} -ErrorAction SilentlyContinue){
  $line=[HwMon]::Sample($luids); if(-not $line){exit 1}
  [Console]::Out.WriteLine($line); [Console]::Out.Flush()
  Start-Sleep -Milliseconds 1000
}`
}

let adapters: Promise<Adapter[]> | null = null
let helper: { key: string; stream: LineStream } | null = null
let latest: { at: number; readings: Reading[] } | null = null

export const stopWindows = (): void => helper?.stream.stop()

/** @param covered - nvidia-smi already reports the NVIDIA cards. */
export async function readWindows(covered: boolean): Promise<{ gpus: GpuStat[]; warming: boolean }> {
  adapters ??= run(system32('reg.exe'), ['query', 'HKLM\\SOFTWARE\\Microsoft\\DirectX', '/s']).then(out => parseDirectX(out ?? ''))
  const wanted = (await adapters).filter(a => !(covered && a.vendorId === 0x10de))
  if (wanted.length === 0) { helper?.stream.stop(); helper = null; return { gpus: [], warming: false } }

  const luids = wanted.map(a => a.luid)
  if (helper?.key !== luids.join()) {
    helper?.stream.stop()
    helper = {
      key: luids.join(),
      stream: new LineStream({
        commands: [[system32('WindowsPowerShell', 'v1.0', 'powershell.exe'), ['-NoProfile', '-NonInteractive', '-Command', helperScript(luids, process.pid)]]],
        onLine: line => { try { latest = { at: Date.now(), readings: JSON.parse(line) } } catch { /* not a reading */ } },
        retryMs: 300_000,
      }),
    }
  }
  // PowerShell takes a few seconds to start; the page polls again meanwhile.
  const state = await helper.stream.touch(200)
  const readings = latest && Date.now() - latest.at < STALE_MS ? latest.readings : null
  if (!readings) return state === 'starting' ? { gpus: [], warming: true } : { gpus: wanted.map(a => toGpu(a, undefined)), warming: false }
  // An adapter the helper could not open is a leftover of removed hardware.
  return { gpus: wanted.flatMap(a => { const r = readings.find(x => x.luid === a.luid); return r ? [toGpu(a, r)] : [] }), warming: false }
}
