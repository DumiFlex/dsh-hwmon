<p align="center"><img src="https://raw.githubusercontent.com/DumiFlex/dsh-hwmon/main/icon.svg" width="72" alt=""></p>
<h1 align="center">dsh-hwmon</h1>
<p align="center">在 <a href="https://github.com/deepseek-ai/deepseek-harness">DeepSeek Harness</a> 中实时查看 GPU、CPU 和内存负载，<br>支持 NVIDIA、AMD 和 Intel GPU。</p>
<p align="center"><a href="https://github.com/DumiFlex/dsh-hwmon/blob/main/README.md">English</a> · <b>中文</b> · <a href="https://github.com/DumiFlex/dsh-hwmon/blob/main/docs/ja/README.md">日本語</a> · <a href="https://github.com/DumiFlex/dsh-hwmon/blob/main/docs/es/README.md">Español</a> · <a href="https://github.com/DumiFlex/dsh-hwmon/blob/main/docs/fr/README.md">Français</a> · <a href="https://github.com/DumiFlex/dsh-hwmon/blob/main/docs/de/README.md">Deutsch</a> · <a href="https://github.com/DumiFlex/dsh-hwmon/blob/main/docs/ru/README.md">Русский</a> · <a href="https://github.com/DumiFlex/dsh-hwmon/blob/main/docs/pt/README.md">Português</a></p>
<p align="center">
  <a href="https://www.npmjs.com/package/dsh-hwmon"><img src="https://img.shields.io/npm/v/dsh-hwmon?color=0aac23" alt="npm 版本"></a>
  <a href="https://github.com/DumiFlex/dsh-hwmon/actions/workflows/ci.yml"><img src="https://github.com/DumiFlex/dsh-hwmon/actions/workflows/ci.yml/badge.svg?branch=dev" alt="CI 状态"></a>
  <a href="https://github.com/DumiFlex/dsh-hwmon/blob/main/LICENSE"><img src="https://img.shields.io/github/license/DumiFlex/dsh-hwmon?color=0aac23" alt="MIT 许可证"></a>
</p>

<picture>
  <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/DumiFlex/dsh-hwmon/main/.github/assets/hardware-tab-light.png">
  <img src="https://raw.githubusercontent.com/DumiFlex/dsh-hwmon/main/.github/assets/hardware-tab.png" alt="右侧栏中的完整视图，包含 NVIDIA、AMD 和 Intel GPU 各一块，以及 CPU 和内存">
</picture>
<p align="center"><sub>截图为真实 dsh 界面（英文）中的模拟读数。</sub></p>

## 安装

```bash
npx @deepseek-ai/dsh plugin --profile web add dsh-hwmon
```

重新加载浏览器标签页即可，无需任何配置。

如需移除，将同一命令中的 `add` 换成 `remove`。

## 功能

**会话标题栏：** CPU、GPU 和显存一目了然。

<img src="https://raw.githubusercontent.com/DumiFlex/dsh-hwmon/main/.github/assets/header.png" width="353" alt="CPU 47%, GPU 67%, VRAM 97%">

**点击一下：** 详情就在下方打开。**完整视图**会在聊天旁的右侧栏中打开，也可以从右侧栏的 + 菜单打开。

<img src="https://raw.githubusercontent.com/DumiFlex/dsh-hwmon/main/.github/assets/popover.png" alt="详情在标题栏下方打开，聊天内容仍然可见">

- 显示机器中的每块 GPU，不同厂商可以混用；每块都有两分钟负载图，以及显存、温度、功耗、风扇和频率
- CPU 总负载和每个核心的负载，以及已用内存
- 昵称：点击 GPU 的名称即可修改
- 跟随 dsh 的浅色和深色主题，以及它的八种语言
- 无法读取的数值显示为`无`并说明原因，绝不编造零值
- 没有运行时依赖，也不需要管理员权限

## 按喜好调整

在**设置 → 硬件**中更改外观，并可实时预览。

<img src="https://raw.githubusercontent.com/DumiFlex/dsh-hwmon/main/.github/assets/settings.png" alt="设置中的“硬件”页面，包含预览、位置、颜色和概览样式">

- **位置：** 标题栏、dsh 的会话面板、两处都显示或不显示
- **点击：** 打开弹出窗口，或直接打开右侧栏
- **颜色：** 三种预设、主题强调色或自选两种颜色；不易看清时会有提示
- **概览：** 进度条、仅数字或迷你图表；可选择显示 CPU、GPU、显存、内存、温度和功耗中的哪些项目，以及针对哪些 GPU
- **卡片：** 紧凑模式，以及是否显示图表、详情和 CPU 核心

在会话面板中，每个项目各占一行：

<img src="https://raw.githubusercontent.com/DumiFlex/dsh-hwmon/main/.github/assets/panel.png" width="300" alt="会话面板中的 CPU、GPU 和显存进度条">

设置保存在浏览器中。较旧的 dsh 如果没有会话面板或右侧栏，会省去依赖它们的功能，并以标签页显示完整视图。

可与 [dsh-claude-style](https://www.npmjs.com/package/dsh-claude-style) 一起使用。该插件会隐藏标题栏右侧，直到指针移到聊天区域上。若想让概览始终可见，请将它移到会话面板。

安装 [Pixel Mascots](https://www.npmjs.com/package/dsh-pixel-mascots)（需高于 1.2.1）后，GPU 或 CPU 发烫时宠物会流汗，内存快满时也会提醒你。只有概览或完整视图显示在页面上时，它们才会读取数据。它们还会得到竹蜻蜓帽、机箱风扇和可以当零食的内存条。如果不想要，可在宠物设置的“宠物”标签页中关闭。

## 各平台可读取的数据

| | 负载 | 显存 | 温度 | 功耗 | 风扇 | 频率 |
|---|---|---|---|---|---|---|
| **NVIDIA**，Linux 和 Windows | 是 | 是 | 是 | 瓦特 | % | 是 |
| **AMD**，Linux | 是 | 是 | 是 | 瓦特 | 是 | 是 |
| **AMD**，Windows | 是 | 是 | 是¹ | 上限的 %¹ | rpm¹ | 否 |
| **Intel**，Linux | 自己的程序² | 自己的程序² | 是¹ | 瓦特¹ | rpm¹ | 是 |
| **Intel**，Windows | 是 | 是 | 是¹ | 上限的 %¹ | rpm¹ | 否 |
| **Apple 及其他 Mac GPU** | 是 | 是 | 否 | 否 | 否 | 否 |

¹ 取决于驱动是否提供。集成 GPU 通常不提供。<br>
² Linux 只向运行程序的用户显示该程序的 GPU 使用情况，因此仅包含与 dsh 同一用户运行的程序；如果 dsh 以 root 运行，则包含全部程序。

CPU 温度仅在 Linux 上可用。

> [!NOTE]
> 已在真实硬件上测试：Windows 11、NVIDIA GPU、dsh 0.3.0-rc.4，包括适用于各厂商的 Windows 读取方式。界面也在 dsh 0.2.0-rc.1 中测试过。AMD、Intel、Linux 和 macOS 的读取方式使用示例数据测试。如果你有这类机器，欢迎[反馈](https://github.com/DumiFlex/dsh-hwmon/issues)哪些可用、哪些不可用。

<details>
<summary><b>数据来源</b></summary>

| 来源 | 用途 |
|---|---|
| `nvidia-smi`，随驱动安装 | Linux 和 Windows 上的 NVIDIA |
| `/sys/class/drm` 及其 `hwmon` 传感器 | Linux 上的 AMD 和 Intel |
| `/proc/<pid>/fdinfo` | Linux 上 Intel 的负载和显存 |
| Windows 性能计数器和 `D3DKMT`，与任务管理器相同 | Windows 上 `nvidia-smi` 不支持的所有 GPU |
| `ioreg` | macOS |

`nvidia-smi` 和 Windows 读取程序（一个 PowerShell 进程）只在打开 dsh 页面时运行，最后一个页面关闭约十秒后停止。
</details>

## 通过域名访问

只有通过域名打开 dsh 时才需要，例如使用反向代理时。在配置档的 `cordis.patch.yml` 中添加：

```yaml
- id: dsh-hwmon
  config:
    allowedHosts: [dsh.example.com]
```

数据接口为只读，只响应 `localhost`、IP 地址和此处列出的名称，因此其他网站无法读取。

## 开发

需要 Node 22.18 或更高版本。

```bash
git clone https://github.com/DumiFlex/dsh-hwmon.git
cd dsh-hwmon
npm install
npm run dev      # 在 http://localhost:5177 预览，保存后自动刷新
npm run check    # 构建、类型检查和测试
```

预览不需要 dsh。可在菜单中切换模拟机器、错误状态和 `this-pc`（你的真实硬件）。

要在 dsh 中试用构建结果，请运行 `npm pack` 并添加生成的文件：`npx @deepseek-ai/dsh plugin --profile web add ./dsh-hwmon-<version>.tgz`。

[CONTRIBUTING.md](https://github.com/DumiFlex/dsh-hwmon/blob/main/CONTRIBUTING.md) 说明如何提交更改，[docs/RELEASING.md](https://github.com/DumiFlex/dsh-hwmon/blob/main/docs/RELEASING.md) 说明如何发布版本（均为英文）。

## 致谢

灵感来自 Johannes Tebbert 的 [dsh-vitals](https://github.com/JoblessJoe/dsh-vitals)。dsh-hwmon 是独立实现。

[MIT](https://github.com/DumiFlex/dsh-hwmon/blob/main/LICENSE)
