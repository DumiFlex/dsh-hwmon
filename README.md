<p align="center"><img src="https://raw.githubusercontent.com/DumiFlex/dsh-hwmon/main/icon.svg" width="72" alt=""></p>
<h1 align="center">dsh-hwmon</h1>
<p align="center">Live GPU, CPU and memory load inside <a href="https://github.com/deepseek-ai/deepseek-harness">DeepSeek Harness</a>,<br>for NVIDIA, AMD and Intel GPUs.</p>
<p align="center"><b>English</b> · <a href="https://github.com/DumiFlex/dsh-hwmon/blob/main/docs/zh/README.md">中文</a> · <a href="https://github.com/DumiFlex/dsh-hwmon/blob/main/docs/ja/README.md">日本語</a> · <a href="https://github.com/DumiFlex/dsh-hwmon/blob/main/docs/es/README.md">Español</a> · <a href="https://github.com/DumiFlex/dsh-hwmon/blob/main/docs/fr/README.md">Français</a> · <a href="https://github.com/DumiFlex/dsh-hwmon/blob/main/docs/de/README.md">Deutsch</a> · <a href="https://github.com/DumiFlex/dsh-hwmon/blob/main/docs/ru/README.md">Русский</a> · <a href="https://github.com/DumiFlex/dsh-hwmon/blob/main/docs/pt/README.md">Português</a></p>
<p align="center">
  <a href="https://www.npmjs.com/package/dsh-hwmon"><img src="https://img.shields.io/npm/v/dsh-hwmon?color=0aac23" alt="npm version"></a>
  <a href="https://github.com/DumiFlex/dsh-hwmon/actions/workflows/ci.yml"><img src="https://github.com/DumiFlex/dsh-hwmon/actions/workflows/ci.yml/badge.svg?branch=dev" alt="CI status"></a>
  <a href="https://github.com/DumiFlex/dsh-hwmon/blob/main/LICENSE"><img src="https://img.shields.io/github/license/DumiFlex/dsh-hwmon?color=0aac23" alt="MIT license"></a>
</p>

<picture>
  <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/DumiFlex/dsh-hwmon/main/.github/assets/hardware-tab-light.png">
  <img src="https://raw.githubusercontent.com/DumiFlex/dsh-hwmon/main/.github/assets/hardware-tab.png" alt="The full view in the right sidebar, with an NVIDIA, an AMD and an Intel GPU, the CPU and memory">
</picture>
<p align="center"><sub>Screenshots show simulated readings in the real dsh interface.</sub></p>

## Install

```bash
npx @deepseek-ai/dsh plugin --profile web add dsh-hwmon
```

Reload the browser tab. There is nothing to configure.

To remove it, run the same command with `remove` instead of `add`.

## What you get

**In the session header:** CPU, GPU and VRAM at a glance.

<img src="https://raw.githubusercontent.com/DumiFlex/dsh-hwmon/main/.github/assets/header.png" width="353" alt="CPU 47%, GPU 67%, VRAM 97%">

**One press away:** the details open below it. **Full view** opens them in the right sidebar, beside the chat. You can also open it there from the + menu.

<img src="https://raw.githubusercontent.com/DumiFlex/dsh-hwmon/main/.github/assets/popover.png" alt="Details open below the header while the chat stays visible">

- Every GPU in the machine, in any mix of vendors, each with a two-minute load graph, memory, temperature, power, fan and clock
- CPU load overall and per core, and memory in use
- Nicknames: click a GPU's name to change it
- Follows dsh's light and dark theme and all eight of its languages
- `n/a` with the reason when a value cannot be read, never a made-up zero
- No runtime dependencies and no admin rights

## Make it yours

**Settings → Hardware** changes how it looks, with a live preview.

<img src="https://raw.githubusercontent.com/DumiFlex/dsh-hwmon/main/.github/assets/settings.png" alt="The Hardware page in Settings, with a preview, position, colors and readout style">

- **Position:** the header, dsh's Session panel, both, or nowhere
- **Press:** opens the popover or goes straight to the sidebar
- **Colors:** three presets, your theme's accent, or your own two colors, with a warning if one is hard to see
- **Readout:** bars, numbers only or mini graphs, and which of CPU, GPU, VRAM, RAM, temperature and power it shows, for which GPUs
- **Cards:** compact, and with or without graphs, details and CPU cores

In the Session panel, each item gets its own line:

<img src="https://raw.githubusercontent.com/DumiFlex/dsh-hwmon/main/.github/assets/panel.png" width="300" alt="CPU, GPU and VRAM bars in the Session panel">

Settings are kept in your browser. An older dsh without a Session panel or right sidebar leaves out what needs them, and shows the full view as a tab.

It works together with [dsh-claude-style](https://www.npmjs.com/package/dsh-claude-style). That plugin hides the right side of the header until the pointer is over the chat. To keep the readout in sight, move it to the Session panel.

With [Pixel Mascots](https://www.npmjs.com/package/dsh-pixel-mascots) (newer than 1.2.1), your mascots break into a sweat when a GPU or the CPU gets hot, and say so when the memory is nearly full. They read along while the readout or the full view is on the page. They also get a propeller cap, a case fan and a RAM stick to snack on. If you don't want that, switch it off in the mascots' settings, under Mascots.

## What can be read where

| | Load | Memory | Temperature | Power | Fan | Clock |
|---|---|---|---|---|---|---|
| **NVIDIA**, Linux and Windows | yes | yes | yes | watts | % | yes |
| **AMD**, Linux | yes | yes | yes | watts | yes | yes |
| **AMD**, Windows | yes | yes | yes¹ | % of limit¹ | rpm¹ | no |
| **Intel**, Linux | own programs² | own programs² | yes¹ | watts¹ | rpm¹ | yes |
| **Intel**, Windows | yes | yes | yes¹ | % of limit¹ | rpm¹ | no |
| **Apple and other Mac GPUs** | yes | yes | no | no | no | no |

¹ If the driver reports it. Integrated GPUs often do not.<br>
² Linux only shows a program's GPU use to the user who runs it, so this covers programs run by the same user as dsh, or all of them when dsh runs as root.

CPU temperature is available on Linux only.

> [!NOTE]
> Tested on real hardware with an NVIDIA GPU on Windows 11, including the vendor-neutral Windows reader, using dsh 0.3.0-rc.4. The interface is also tested in dsh 0.2.0-rc.1. The AMD, Intel, Linux and macOS readers are tested against sample data. If you have such a machine, a [report](https://github.com/DumiFlex/dsh-hwmon/issues) of what works or not is very welcome.

<details>
<summary><b>Where the numbers come from</b></summary>

| Source | Used for |
|---|---|
| `nvidia-smi`, installed with the driver | NVIDIA on Linux and Windows |
| `/sys/class/drm` and its `hwmon` sensors | AMD and Intel on Linux |
| `/proc/<pid>/fdinfo` | Intel load and memory on Linux |
| Windows performance counters and `D3DKMT`, as in Task Manager | any GPU on Windows that `nvidia-smi` does not cover |
| `ioreg` | macOS |

`nvidia-smi` and the Windows reader (a PowerShell process) run only while a dsh page is open, and stop about ten seconds after the last one closes.
</details>

## Behind a domain name

You need this only if you open dsh through a domain name, for example behind a reverse proxy. In the profile's `cordis.patch.yml`:

```yaml
- id: dsh-hwmon
  config:
    allowedHosts: [dsh.example.com]
```

The data route is read-only and answers only for `localhost`, IP addresses and the names listed here, which keeps other websites from reading it.

## Development

Requires Node 22.18 or newer.

```bash
git clone https://github.com/DumiFlex/dsh-hwmon.git
cd dsh-hwmon
npm install
npm run dev      # preview at http://localhost:5177, reloads when you save
npm run check    # build, typecheck and test
```

The preview does not need dsh. Its menu switches between simulated machines, error states and `this-pc`, your real hardware.

To try a build in dsh itself, run `npm pack` and add the resulting file: `npx @deepseek-ai/dsh plugin --profile web add ./dsh-hwmon-<version>.tgz`.

[CONTRIBUTING.md](https://github.com/DumiFlex/dsh-hwmon/blob/main/CONTRIBUTING.md) says how a change gets in, [docs/RELEASING.md](https://github.com/DumiFlex/dsh-hwmon/blob/main/docs/RELEASING.md) how a release is made.

## Credits

Inspired by [dsh-vitals](https://github.com/JoblessJoe/dsh-vitals) by Johannes Tebbert. dsh-hwmon is a separate implementation.

[MIT](https://github.com/DumiFlex/dsh-hwmon/blob/main/LICENSE)
