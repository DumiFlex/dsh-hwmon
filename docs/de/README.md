<p align="center"><img src="https://raw.githubusercontent.com/DumiFlex/dsh-hwmon/main/icon.svg" width="72" alt=""></p>
<h1 align="center">dsh-hwmon</h1>
<p align="center">Auslastung von GPU, CPU und Speicher live in <a href="https://github.com/deepseek-ai/deepseek-harness">DeepSeek Harness</a>,<br>für GPUs von NVIDIA, AMD und Intel.</p>
<p align="center"><a href="https://github.com/DumiFlex/dsh-hwmon/blob/main/README.md">English</a> · <a href="https://github.com/DumiFlex/dsh-hwmon/blob/main/docs/zh/README.md">中文</a> · <a href="https://github.com/DumiFlex/dsh-hwmon/blob/main/docs/ja/README.md">日本語</a> · <a href="https://github.com/DumiFlex/dsh-hwmon/blob/main/docs/es/README.md">Español</a> · <a href="https://github.com/DumiFlex/dsh-hwmon/blob/main/docs/fr/README.md">Français</a> · <b>Deutsch</b> · <a href="https://github.com/DumiFlex/dsh-hwmon/blob/main/docs/ru/README.md">Русский</a> · <a href="https://github.com/DumiFlex/dsh-hwmon/blob/main/docs/pt/README.md">Português</a></p>
<p align="center">
  <a href="https://www.npmjs.com/package/dsh-hwmon"><img src="https://img.shields.io/npm/v/dsh-hwmon?color=0aac23" alt="npm-Version"></a>
  <a href="https://github.com/DumiFlex/dsh-hwmon/actions/workflows/ci.yml"><img src="https://github.com/DumiFlex/dsh-hwmon/actions/workflows/ci.yml/badge.svg?branch=dev" alt="CI-Status"></a>
  <a href="https://github.com/DumiFlex/dsh-hwmon/blob/main/LICENSE"><img src="https://img.shields.io/github/license/DumiFlex/dsh-hwmon?color=0aac23" alt="MIT-Lizenz"></a>
</p>

<picture>
  <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/DumiFlex/dsh-hwmon/main/.github/assets/hardware-tab-light.png">
  <img src="https://raw.githubusercontent.com/DumiFlex/dsh-hwmon/main/.github/assets/hardware-tab.png" alt="Die Vollansicht in der rechten Seitenleiste mit einer NVIDIA-, einer AMD- und einer Intel-GPU, der CPU und dem Arbeitsspeicher">
</picture>
<p align="center"><sub>Die Bilder zeigen simulierte Messwerte in der echten Oberfläche von dsh (auf Englisch).</sub></p>

## Installation

```bash
npx @deepseek-ai/dsh plugin --profile web add dsh-hwmon
```

Laden Sie den Browser-Tab neu. Einzurichten gibt es nichts.

Zum Entfernen führen Sie denselben Befehl mit `remove` statt `add` aus.

## Was Sie bekommen

**In der Kopfzeile der Sitzung:** CPU, GPU und VRAM auf einen Blick.

<img src="https://raw.githubusercontent.com/DumiFlex/dsh-hwmon/main/.github/assets/header.png" width="353" alt="CPU 47%, GPU 67%, VRAM 97%">

**Einen Klick entfernt:** Darunter öffnen sich die Details. **Vollansicht** öffnet sie in der rechten Seitenleiste neben dem Chat. Dort erreichen Sie sie auch über das +-Menü.

<img src="https://raw.githubusercontent.com/DumiFlex/dsh-hwmon/main/.github/assets/popover.png" alt="Die Details öffnen sich unter der Kopfzeile, der Chat bleibt sichtbar">

- Jede GPU im Rechner, auch von verschiedenen Herstellern, jeweils mit Auslastungskurve über zwei Minuten, Speicher, Temperatur, Leistung, Lüfter und Takt
- CPU-Auslastung insgesamt und pro Kern, dazu der belegte Arbeitsspeicher
- Eigene Namen: Klicken Sie auf den Namen einer GPU, um ihn zu ändern
- Übernimmt das helle und dunkle Design und alle acht Sprachen von dsh
- `k. A.` mit Begründung, wenn sich ein Wert nicht auslesen lässt, nie eine erfundene Null
- Keine Laufzeitabhängigkeiten und keine Administratorrechte

## Nach Ihrem Geschmack

Unter **Einstellungen → Hardware** ändern Sie das Aussehen, mit Live-Vorschau.

<img src="https://raw.githubusercontent.com/DumiFlex/dsh-hwmon/main/.github/assets/settings.png" alt="Die Seite Hardware in den Einstellungen mit Vorschau, Position, Farben und Stil der Anzeige">

- **Position:** Kopfzeile, Sitzungsbereich von dsh, beides oder nirgends
- **Klick:** öffnet das Pop-up oder gleich die Seitenleiste
- **Farben:** drei Vorlagen, die Akzentfarbe Ihres Designs oder zwei eigene Farben, mit einem Hinweis, wenn eine schlecht zu erkennen ist
- **Anzeige:** Balken, nur Zahlen oder Mini-Diagramme, und was davon erscheint: CPU, GPU, VRAM, RAM, Temperatur und Leistung, für welche GPUs
- **Karten:** kompakt, mit oder ohne Diagramme, Details und CPU-Kerne

Im Sitzungsbereich bekommt jeder Eintrag eine eigene Zeile:

<img src="https://raw.githubusercontent.com/DumiFlex/dsh-hwmon/main/.github/assets/panel.png" width="300" alt="Balken für CPU, GPU und VRAM im Sitzungsbereich">

Die Einstellungen werden in Ihrem Browser gespeichert. Ein älteres dsh ohne Sitzungsbereich oder rechte Seitenleiste lässt weg, was diese braucht, und zeigt die Vollansicht als Tab.

Das Plugin verträgt sich mit [dsh-claude-style](https://www.npmjs.com/package/dsh-claude-style). Dieses blendet die rechte Seite der Kopfzeile aus, bis der Mauszeiger über dem Chat steht. Damit die Anzeige sichtbar bleibt, verschieben Sie sie in den Sitzungsbereich.

Mit [Pixel Mascots](https://www.npmjs.com/package/dsh-pixel-mascots) (neuer als 1.2.1) geraten Ihre Maskottchen ins Schwitzen, wenn eine GPU oder die CPU heiß wird, und melden sich, wenn der Arbeitsspeicher fast voll ist. Sie lesen mit, solange die Anzeige oder die Vollansicht auf der Seite ist. Dazu bekommen sie eine Propellermütze, einen Gehäuselüfter und einen RAM-Riegel als Snack. Wer das nicht möchte, schaltet es in den Einstellungen der Maskottchen unter Maskottchen aus.

## Was sich wo auslesen lässt

| | Auslastung | Speicher | Temperatur | Leistung | Lüfter | Takt |
|---|---|---|---|---|---|---|
| **NVIDIA**, Linux und Windows | ja | ja | ja | Watt | % | ja |
| **AMD**, Linux | ja | ja | ja | Watt | ja | ja |
| **AMD**, Windows | ja | ja | ja¹ | % vom Limit¹ | rpm¹ | nein |
| **Intel**, Linux | eigene Programme² | eigene Programme² | ja¹ | Watt¹ | rpm¹ | ja |
| **Intel**, Windows | ja | ja | ja¹ | % vom Limit¹ | rpm¹ | nein |
| **Apple und andere Mac-GPUs** | ja | ja | nein | nein | nein | nein |

¹ Falls der Treiber es meldet. Integrierte GPUs tun das oft nicht.<br>
² Linux zeigt die GPU-Nutzung eines Programms nur dem Benutzer, der es ausführt. Erfasst sind also Programme desselben Benutzers wie dsh, oder alle, wenn dsh als root läuft.

Die CPU-Temperatur gibt es nur unter Linux.

> [!NOTE]
> Auf echter Hardware getestet mit einer NVIDIA-GPU unter Windows 11, auch mit dem herstellerunabhängigen Windows-Leser, in dsh 0.3.0-rc.4. Die Oberfläche ist auch in dsh 0.2.0-rc.1 getestet. Die Leser für AMD, Intel, Linux und macOS sind mit Beispieldaten getestet. Wenn Sie so einen Rechner haben, ist eine [Rückmeldung](https://github.com/DumiFlex/dsh-hwmon/issues), was klappt und was nicht, sehr willkommen.

<details>
<summary><b>Woher die Zahlen kommen</b></summary>

| Quelle | Verwendet für |
|---|---|
| `nvidia-smi`, kommt mit dem Treiber | NVIDIA unter Linux und Windows |
| `/sys/class/drm` und die `hwmon`-Sensoren darin | AMD und Intel unter Linux |
| `/proc/<pid>/fdinfo` | Auslastung und Speicher von Intel unter Linux |
| Windows-Leistungsindikatoren und `D3DKMT`, wie im Task-Manager | jede GPU unter Windows, die `nvidia-smi` nicht abdeckt |
| `ioreg` | macOS |

`nvidia-smi` und der Windows-Leser (ein PowerShell-Prozess) laufen nur, solange eine dsh-Seite offen ist, und enden etwa zehn Sekunden, nachdem die letzte geschlossen wurde.
</details>

## Hinter einem Domainnamen

Das brauchen Sie nur, wenn Sie dsh über einen Domainnamen öffnen, zum Beispiel hinter einem Reverse Proxy. In der `cordis.patch.yml` des Profils:

```yaml
- id: dsh-hwmon
  config:
    allowedHosts: [dsh.example.com]
```

Die Datenroute ist nur lesbar und antwortet nur auf `localhost`, IP-Adressen und die hier genannten Namen. So können andere Websites sie nicht auslesen.

## Entwicklung

Benötigt Node 22.18 oder neuer.

```bash
git clone https://github.com/DumiFlex/dsh-hwmon.git
cd dsh-hwmon
npm install
npm run dev      # Vorschau auf http://localhost:5177, lädt beim Speichern neu
npm run check    # Build, Typprüfung und Tests
```

Die Vorschau braucht kein dsh. Im Menü wechseln Sie zwischen simulierten Rechnern, Fehlerzuständen und `this-pc`, Ihrer echten Hardware.

Um einen Build in dsh selbst zu testen, führen Sie `npm pack` aus und fügen die entstandene Datei hinzu: `npx @deepseek-ai/dsh plugin --profile web add ./dsh-hwmon-<version>.tgz`.

[CONTRIBUTING.md](https://github.com/DumiFlex/dsh-hwmon/blob/main/CONTRIBUTING.md) beschreibt, wie eine Änderung hineinkommt, [docs/RELEASING.md](https://github.com/DumiFlex/dsh-hwmon/blob/main/docs/RELEASING.md), wie eine Version entsteht (beide auf Englisch).

## Dank

Angeregt durch [dsh-vitals](https://github.com/JoblessJoe/dsh-vitals) von Johannes Tebbert. dsh-hwmon ist eine eigene Umsetzung.

[MIT](https://github.com/DumiFlex/dsh-hwmon/blob/main/LICENSE)
