# dsh-hwmon design

**Intent.** A DeepSeek Harness (dsh) web plugin that shows GPU, CPU and memory load while you work, for NVIDIA, AMD and Intel GPUs alike. Inspired by [dsh-vitals](https://github.com/JoblessJoe/dsh-vitals); written from scratch.

**Goals**
- A compact CPU / GPU / VRAM readout in the session header. Pressing it opens the full Hardware tab.
- Every GPU in the machine is listed, whatever mix of vendors.
- A value that cannot be read is shown as `n/a` with the reason, never as a fake 0.
- One failing reader never hides the others.
- Zero runtime dependencies, no elevated rights.

**Non-goals.** Overclocking or fan control, process lists, alerts, history that survives a page reload.

## Approaches considered

1. **Vendor CLIs only** (`nvidia-smi`, `amd-smi`, `xpu-smi`). Simple, but AMD and Intel users rarely have them installed.
2. **Native addon** (NVML, ADLX, Level Zero). Best data, but needs compiled binaries per platform.
3. **OS interfaces plus `nvidia-smi`** (chosen). Works on a stock install and needs no dependencies.

| | NVIDIA | AMD | Intel | Apple |
|---|---|---|---|---|
| Linux | `nvidia-smi` | amdgpu sysfs | i915/xe sysfs, DRM fdinfo | - |
| Windows | `nvidia-smi` | performance counters, D3DKMT | performance counters, D3DKMT | - |
| macOS | - | `ioreg` | `ioreg` | `ioreg` |

Known limits: on Linux without root, Intel load covers only processes of the user running dsh. On Windows, D3DKMT reports power as a percentage of the board limit.

## Repository

- `dev` is where work lands; `main` holds releases only. Merged feature branches are deleted automatically; `dev` and `main` are protected from deletion.
- CI runs on Linux, Windows and macOS. A release PR bumps the version and changelog; merging it tags, releases and publishes to npm through trusted publishing (no stored token).
- `npm run dev` serves a live-reloading preview with simulated GPUs of every vendor, or this machine's real data.
