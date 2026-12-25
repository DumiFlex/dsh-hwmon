<p align="center"><img src="https://raw.githubusercontent.com/DumiFlex/dsh-hwmon/main/icon.svg" width="72" alt=""></p>
<h1 align="center">dsh-hwmon</h1>
<p align="center">Загрузка GPU, CPU и памяти в реальном времени прямо в <a href="https://github.com/deepseek-ai/deepseek-harness">DeepSeek Harness</a>,<br>для GPU NVIDIA, AMD и Intel.</p>
<p align="center"><a href="https://github.com/DumiFlex/dsh-hwmon/blob/main/README.md">English</a> · <a href="https://github.com/DumiFlex/dsh-hwmon/blob/main/docs/zh/README.md">中文</a> · <a href="https://github.com/DumiFlex/dsh-hwmon/blob/main/docs/ja/README.md">日本語</a> · <a href="https://github.com/DumiFlex/dsh-hwmon/blob/main/docs/es/README.md">Español</a> · <a href="https://github.com/DumiFlex/dsh-hwmon/blob/main/docs/fr/README.md">Français</a> · <a href="https://github.com/DumiFlex/dsh-hwmon/blob/main/docs/de/README.md">Deutsch</a> · <b>Русский</b> · <a href="https://github.com/DumiFlex/dsh-hwmon/blob/main/docs/pt/README.md">Português</a></p>
<p align="center">
  <a href="https://www.npmjs.com/package/dsh-hwmon"><img src="https://img.shields.io/npm/v/dsh-hwmon?color=0aac23" alt="версия в npm"></a>
  <a href="https://github.com/DumiFlex/dsh-hwmon/actions/workflows/ci.yml"><img src="https://github.com/DumiFlex/dsh-hwmon/actions/workflows/ci.yml/badge.svg?branch=dev" alt="состояние CI"></a>
  <a href="https://github.com/DumiFlex/dsh-hwmon/blob/main/LICENSE"><img src="https://img.shields.io/github/license/DumiFlex/dsh-hwmon?color=0aac23" alt="лицензия MIT"></a>
</p>

<picture>
  <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/DumiFlex/dsh-hwmon/main/.github/assets/hardware-tab-light.png">
  <img src="https://raw.githubusercontent.com/DumiFlex/dsh-hwmon/main/.github/assets/hardware-tab.png" alt="Полный вид в правой боковой панели: GPU NVIDIA, AMD и Intel, CPU и память">
</picture>
<p align="center"><sub>На снимках показаны смоделированные данные в настоящем интерфейсе dsh (на английском).</sub></p>

## Установка

```bash
npx @deepseek-ai/dsh plugin --profile web add dsh-hwmon
```

Перезагрузите вкладку браузера. Настраивать ничего не нужно.

Чтобы удалить плагин, выполните ту же команду с `remove` вместо `add`.

## Что вы получаете

**В заголовке сеанса:** CPU, GPU и VRAM с одного взгляда.

<img src="https://raw.githubusercontent.com/DumiFlex/dsh-hwmon/main/.github/assets/header.png" width="353" alt="CPU 47%, GPU 67%, VRAM 97%">

**В одно нажатие:** подробности открываются прямо под заголовком. **Полный вид** открывает их в правой боковой панели рядом с чатом. Там его можно открыть и через меню «+».

<img src="https://raw.githubusercontent.com/DumiFlex/dsh-hwmon/main/.github/assets/popover.png" alt="Подробности открываются под заголовком, чат остаётся виден">

- Все GPU компьютера, даже разных производителей: для каждого график загрузки за две минуты, память, температура, мощность, вентилятор и частота
- Загрузка CPU, общая и по ядрам, и занятая память
- Свои названия: нажмите на имя GPU, чтобы изменить его
- Светлая и тёмная темы dsh и все восемь его языков
- `н/д` с объяснением, если значение нельзя прочитать, и никогда не выдуманный ноль
- Без зависимостей во время работы и без прав администратора

## Настройте под себя

Внешний вид меняется в разделе **Настройки → Оборудование**, с предпросмотром в реальном времени.

<img src="https://raw.githubusercontent.com/DumiFlex/dsh-hwmon/main/.github/assets/settings.png" alt="Страница «Оборудование» в настройках: предпросмотр, место, цвета и вид индикатора">

- **Место:** заголовок, панель сеанса dsh, оба места или нигде
- **Нажатие:** открывает всплывающее окно или сразу боковую панель
- **Цвета:** три набора, акцентный цвет вашей темы или два своих цвета, с предупреждением, если какой-то плохо виден
- **Индикатор:** полосы, только числа или мини-графики, и что показывать: CPU, GPU, VRAM, RAM, температуру и мощность, для каких GPU
- **Карточки:** компактные, с графиками, подробностями и ядрами CPU или без них

В панели сеанса у каждого показателя своя строка:

<img src="https://raw.githubusercontent.com/DumiFlex/dsh-hwmon/main/.github/assets/panel.png" width="300" alt="Полосы CPU, GPU и VRAM в панели сеанса">

Настройки хранятся в вашем браузере. Более старый dsh без панели сеанса или правой боковой панели пропускает то, для чего они нужны, а полный вид показывает на вкладке.

Плагин работает вместе с [dsh-claude-style](https://www.npmjs.com/package/dsh-claude-style). Тот скрывает правую часть заголовка, пока указатель не окажется над чатом. Чтобы индикатор всегда был на виду, перенесите его в панель сеанса.

Вместе с [Pixel Mascots](https://www.npmjs.com/package/dsh-pixel-mascots) (новее 1.2.1) ваши маскоты потеют, когда GPU или CPU нагревается, и сообщают, когда память почти заполнена. Они следят за показаниями, пока на странице есть индикатор или полный вид. Ещё они получают кепку с пропеллером, вентилятор и планку памяти на перекус. Если это не нужно, отключите в настройках маскотов, на вкладке «Маскоты».

## Что и где можно прочитать

| | Загрузка | Память | Температура | Мощность | Вентилятор | Частота |
|---|---|---|---|---|---|---|
| **NVIDIA**, Linux и Windows | да | да | да | ватты | % | да |
| **AMD**, Linux | да | да | да | ватты | да | да |
| **AMD**, Windows | да | да | да¹ | % от предела¹ | rpm¹ | нет |
| **Intel**, Linux | свои программы² | свои программы² | да¹ | ватты¹ | rpm¹ | да |
| **Intel**, Windows | да | да | да¹ | % от предела¹ | rpm¹ | нет |
| **Apple и другие GPU в Mac** | да | да | нет | нет | нет | нет |

¹ Если драйвер это сообщает. Встроенные GPU часто не сообщают.<br>
² Linux показывает использование GPU программой только тому пользователю, который её запустил. Поэтому учитываются программы того же пользователя, что и dsh, или все, если dsh запущен от root.

Температура CPU доступна только в Linux.

> [!NOTE]
> Проверено на настоящем оборудовании с GPU NVIDIA в Windows 11, включая способ чтения для GPU любых производителей в Windows, с dsh 0.3.0-rc.4. Интерфейс проверен и в dsh 0.2.0-rc.1. Чтение данных AMD, Intel, Linux и macOS проверено на примерах данных. Если у вас такой компьютер, будем очень рады [сообщению](https://github.com/DumiFlex/dsh-hwmon/issues) о том, что работает, а что нет.

<details>
<summary><b>Откуда берутся числа</b></summary>

| Источник | Для чего |
|---|---|
| `nvidia-smi`, устанавливается с драйвером | NVIDIA в Linux и Windows |
| `/sys/class/drm` и его датчики `hwmon` | AMD и Intel в Linux |
| `/proc/<pid>/fdinfo` | загрузка и память Intel в Linux |
| Счётчики производительности Windows и `D3DKMT`, как в диспетчере задач | любой GPU в Windows, который не охватывает `nvidia-smi` |
| `ioreg` | macOS |

`nvidia-smi` и чтение в Windows (процесс PowerShell) работают, только пока открыта страница dsh, и останавливаются примерно через десять секунд после закрытия последней.
</details>

## За доменным именем

Это нужно, только если вы открываете dsh по доменному имени, например за обратным прокси. В файле `cordis.patch.yml` профиля:

```yaml
- id: dsh-hwmon
  config:
    allowedHosts: [dsh.example.com]
```

Адрес с данными доступен только для чтения и отвечает лишь на `localhost`, IP-адреса и перечисленные здесь имена. Поэтому другие сайты не могут его прочитать.

## Разработка

Нужен Node 22.18 или новее.

```bash
git clone https://github.com/DumiFlex/dsh-hwmon.git
cd dsh-hwmon
npm install
npm run dev      # предпросмотр на http://localhost:5177, обновляется при сохранении
npm run check    # сборка, проверка типов и тесты
```

Для предпросмотра dsh не нужен. В его меню можно переключаться между смоделированными компьютерами, состояниями ошибок и `this-pc`, вашим настоящим оборудованием.

Чтобы попробовать сборку в самом dsh, выполните `npm pack` и добавьте полученный файл: `npx @deepseek-ai/dsh plugin --profile web add ./dsh-hwmon-<version>.tgz`.

[CONTRIBUTING.md](https://github.com/DumiFlex/dsh-hwmon/blob/main/CONTRIBUTING.md) рассказывает, как внести изменение, а [docs/RELEASING.md](https://github.com/DumiFlex/dsh-hwmon/blob/main/docs/RELEASING.md), как выходит версия (оба на английском).

## Благодарности

Вдохновлено [dsh-vitals](https://github.com/JoblessJoe/dsh-vitals) Йоханнеса Тебберта (Johannes Tebbert). dsh-hwmon написан отдельно.

[MIT](https://github.com/DumiFlex/dsh-hwmon/blob/main/LICENSE)
