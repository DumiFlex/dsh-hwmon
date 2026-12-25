<p align="center"><img src="https://raw.githubusercontent.com/DumiFlex/dsh-hwmon/main/icon.svg" width="72" alt=""></p>
<h1 align="center">dsh-hwmon</h1>
<p align="center">GPU、CPU、メモリの負荷を<a href="https://github.com/deepseek-ai/deepseek-harness">DeepSeek Harness</a>の中でリアルタイムに表示します。<br>NVIDIA、AMD、IntelのGPUに対応しています。</p>
<p align="center"><a href="https://github.com/DumiFlex/dsh-hwmon/blob/main/README.md">English</a> · <a href="https://github.com/DumiFlex/dsh-hwmon/blob/main/docs/zh/README.md">中文</a> · <b>日本語</b> · <a href="https://github.com/DumiFlex/dsh-hwmon/blob/main/docs/es/README.md">Español</a> · <a href="https://github.com/DumiFlex/dsh-hwmon/blob/main/docs/fr/README.md">Français</a> · <a href="https://github.com/DumiFlex/dsh-hwmon/blob/main/docs/de/README.md">Deutsch</a> · <a href="https://github.com/DumiFlex/dsh-hwmon/blob/main/docs/ru/README.md">Русский</a> · <a href="https://github.com/DumiFlex/dsh-hwmon/blob/main/docs/pt/README.md">Português</a></p>
<p align="center">
  <a href="https://www.npmjs.com/package/dsh-hwmon"><img src="https://img.shields.io/npm/v/dsh-hwmon?color=0aac23" alt="npmのバージョン"></a>
  <a href="https://github.com/DumiFlex/dsh-hwmon/actions/workflows/ci.yml"><img src="https://github.com/DumiFlex/dsh-hwmon/actions/workflows/ci.yml/badge.svg?branch=dev" alt="CIの状態"></a>
  <a href="https://github.com/DumiFlex/dsh-hwmon/blob/main/LICENSE"><img src="https://img.shields.io/github/license/DumiFlex/dsh-hwmon?color=0aac23" alt="MITライセンス"></a>
</p>

<picture>
  <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/DumiFlex/dsh-hwmon/main/.github/assets/hardware-tab-light.png">
  <img src="https://raw.githubusercontent.com/DumiFlex/dsh-hwmon/main/.github/assets/hardware-tab.png" alt="右サイドバーの全体表示。NVIDIA、AMD、IntelのGPU、CPU、メモリが並んでいる">
</picture>
<p align="center"><sub>画像は、実際のdshの画面（英語表示）にシミュレーションの計測値を表示したものです。</sub></p>

## インストール

```bash
npx @deepseek-ai/dsh plugin --profile web add dsh-hwmon
```

ブラウザーのタブを再読み込みしてください。設定は不要です。

削除するときは、同じコマンドの`add`を`remove`に変えて実行します。

## できること

**セッションのヘッダー：** CPU、GPU、VRAMがひと目でわかります。

<img src="https://raw.githubusercontent.com/DumiFlex/dsh-hwmon/main/.github/assets/header.png" width="353" alt="CPU 47%, GPU 67%, VRAM 97%">

**クリックひとつで：** すぐ下に詳細が開きます。**全体表示**を押すと、チャットの横の右サイドバーに開きます。サイドバーの「+」メニューからも開けます。

<img src="https://raw.githubusercontent.com/DumiFlex/dsh-hwmon/main/.github/assets/popover.png" alt="ヘッダーの下に詳細が開き、チャットは見えたまま">

- マシンにあるすべてのGPU（メーカーが混在していても可）。それぞれに2分間の負荷グラフ、メモリ、温度、電力、ファン、クロックを表示
- CPU全体とコアごとの負荷、使用中のメモリ
- ニックネーム：GPUの名前をクリックすると変更できます
- dshのライト／ダークテーマと8つの言語に対応
- 読み取れない値は理由とともに`不明`と表示し、架空のゼロは出しません
- 実行時の依存関係も管理者権限も不要

## 好みに合わせる

**設定 → ハードウェア**で、プレビューを見ながら外観を変更できます。

<img src="https://raw.githubusercontent.com/DumiFlex/dsh-hwmon/main/.github/assets/settings.png" alt="設定の「ハードウェア」ページ。プレビュー、位置、色、表示スタイルがある">

- **位置：** ヘッダー、dshのセッションパネル、両方、または非表示
- **クリック：** ポップアップを開くか、直接サイドバーを開くか
- **色：** 3種類のプリセット、テーマのアクセントカラー、または自分で選ぶ2色。見えにくい色には警告が出ます
- **表示：** バー、数値のみ、ミニグラフ。CPU、GPU、VRAM、RAM、温度、電力のどれを、どのGPUについて表示するかも選べます
- **カード：** コンパクト表示、グラフ・詳細・CPUコアの有無

セッションパネルでは、項目ごとに1行ずつ表示されます。

<img src="https://raw.githubusercontent.com/DumiFlex/dsh-hwmon/main/.github/assets/panel.png" width="300" alt="セッションパネルに表示されたCPU、GPU、VRAMのバー">

設定はブラウザーに保存されます。セッションパネルや右サイドバーのない古いdshでは、それらが必要な機能は省かれ、全体表示はタブとして表示されます。

[dsh-claude-style](https://www.npmjs.com/package/dsh-claude-style)と一緒に使えます。このプラグインは、ポインターがチャットの上に来るまでヘッダーの右側を隠します。常に見えるようにするには、表示場所をセッションパネルに変更してください。

[Pixel Mascots](https://www.npmjs.com/package/dsh-pixel-mascots)（1.2.1より新しい版）があると、GPUやCPUが熱くなったときにマスコットが汗をかき、メモリがほぼいっぱいになると知らせます。概要またはフルビューがページに表示されている間だけ計測値を読み取ります。プロペラ帽、ケースファン、おやつのRAMスティックも加わります。不要な場合は、マスコットの設定の「マスコット」タブでオフにできます。

## 環境ごとに読み取れる値

| | 負荷 | メモリ | 温度 | 電力 | ファン | クロック |
|---|---|---|---|---|---|---|
| **NVIDIA**、LinuxとWindows | 可 | 可 | 可 | ワット | % | 可 |
| **AMD**、Linux | 可 | 可 | 可 | ワット | 可 | 可 |
| **AMD**、Windows | 可 | 可 | 可¹ | 上限に対する%¹ | rpm¹ | 不可 |
| **Intel**、Linux | 自分のプログラム² | 自分のプログラム² | 可¹ | ワット¹ | rpm¹ | 可 |
| **Intel**、Windows | 可 | 可 | 可¹ | 上限に対する%¹ | rpm¹ | 不可 |
| **Appleなど、MacのGPU** | 可 | 可 | 不可 | 不可 | 不可 | 不可 |

¹ ドライバーが報告する場合のみ。内蔵GPUでは報告されないことがよくあります。<br>
² Linuxでは、プログラムのGPU使用量は実行したユーザーにしか見えません。そのため、dshと同じユーザーのプログラムが対象です。dshをrootで実行している場合はすべてが対象になります。

CPUの温度はLinuxでのみ取得できます。

> [!NOTE]
> 実機では、Windows 11とNVIDIA GPU、dsh 0.3.0-rc.4でテスト済みです（メーカーを問わないWindows用の読み取りも含む）。画面はdsh 0.2.0-rc.1でもテストしています。AMD、Intel、Linux、macOSの読み取りはサンプルデータでのテストです。該当するマシンをお持ちでしたら、動作の可否を[報告](https://github.com/DumiFlex/dsh-hwmon/issues)していただけると助かります。

<details>
<summary><b>数値の取得元</b></summary>

| 取得元 | 用途 |
|---|---|
| `nvidia-smi`（ドライバーに付属） | LinuxとWindowsのNVIDIA |
| `/sys/class/drm` と、その`hwmon`センサー | LinuxのAMDとIntel |
| `/proc/<pid>/fdinfo` | LinuxでのIntelの負荷とメモリ |
| Windowsのパフォーマンスカウンターと`D3DKMT`（タスクマネージャーと同じ） | Windowsで`nvidia-smi`が対応しないすべてのGPU |
| `ioreg` | macOS |

`nvidia-smi`とWindows用の読み取り（PowerShellのプロセス）は、dshのページが開いている間だけ動き、最後のページを閉じて約10秒後に止まります。
</details>

## ドメイン名で使う場合

リバースプロキシの背後など、ドメイン名でdshを開く場合にのみ必要です。プロファイルの`cordis.patch.yml`に書きます。

```yaml
- id: dsh-hwmon
  config:
    allowedHosts: [dsh.example.com]
```

データの取得先は読み取り専用で、`localhost`、IPアドレス、ここに書いた名前にだけ応答します。そのため、ほかのウェブサイトからは読み取れません。

## 開発

Node 22.18以降が必要です。

```bash
git clone https://github.com/DumiFlex/dsh-hwmon.git
cd dsh-hwmon
npm install
npm run dev      # http://localhost:5177 でプレビュー、保存すると再読み込み
npm run check    # ビルド、型チェック、テスト
```

プレビューにdshは必要ありません。メニューで、シミュレーションのマシン、エラー状態、実際のハードウェアを使う`this-pc`を切り替えられます。

ビルドをdsh本体で試すには、`npm pack`を実行し、できたファイルを追加します：`npx @deepseek-ai/dsh plugin --profile web add ./dsh-hwmon-<version>.tgz`。

変更の取り込み方は[CONTRIBUTING.md](https://github.com/DumiFlex/dsh-hwmon/blob/main/CONTRIBUTING.md)、リリースの手順は[docs/RELEASING.md](https://github.com/DumiFlex/dsh-hwmon/blob/main/docs/RELEASING.md)にあります（どちらも英語）。

## 謝辞

Johannes Tebbertさんの[dsh-vitals](https://github.com/JoblessJoe/dsh-vitals)に着想を得ました。dsh-hwmonは独立した実装です。

[MIT](https://github.com/DumiFlex/dsh-hwmon/blob/main/LICENSE)
