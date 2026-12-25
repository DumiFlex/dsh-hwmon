// The shipped browser bundle, loaded the way dsh loads it, in jsdom.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { afterEach, test } from 'node:test'
import { JSDOM } from 'jsdom'
import type { ReactNode } from 'react'
import type { HwData } from '../src/wire.ts'
import { fleet } from '../dev/fleet.ts'
import { cellsFor, fitHeader } from '../src/client/cells.ts'
import { dictionaries, en } from '../src/client/locales.ts'
import { colors, contrast, DEFAULTS, hardToSee, parsePrefs, type Prefs } from '../src/client/prefs.ts'
import { watcher, type News } from '../src/client/mascots.ts'
import { nextHistory } from '../src/client/store.ts'

const require = createRequire(import.meta.url)
const bundle = readFileSync(new URL('../lib/client.js', import.meta.url), 'utf8')

const dom = new JSDOM('<!doctype html><body><div id="root"></div></body>', { url: 'http://localhost/', pretendToBeVisual: true })
const { window } = dom
const { document } = window
Object.assign(globalThis, { window, document, localStorage: window.localStorage, IS_REACT_ACT_ENVIRONMENT: true })

let respond: () => HwData = () => fleet('mixed')
let intervals: (() => void)[] = []
globalThis.fetch = (async () => {
  const data = respond()
  return { ok: true, json: async () => data }
}) as unknown as typeof fetch
globalThis.setInterval = ((fn: () => void) => { intervals.push(fn); return intervals.length }) as unknown as typeof setInterval
globalThis.clearInterval = (() => { intervals = [] }) as typeof clearInterval

const { act, createElement } = require('react') as typeof import('react')
const { createRoot } = require('react-dom/client') as typeof import('react-dom/client')

const HEADER = 'conversation.session.header.utilities'
const PANEL = 'conversation.session.panel.section'
const TAB = 'conversation.view'
const SIDE = 'sidebar.right.pane.tab'
const SETTINGS = 'settings.section'

type View = (props: { t: (key: keyof typeof en) => string }) => ReactNode
const views: Record<string, View> = {}
const disposers: (() => void)[] = []
// dsh parts that arrive after the plugin, as in a real page load.
let startSidebar = (): void => {}
let startPanel = (): void => {}
let startMascots = (_: unknown): void => {}
const opened: string[] = []
;(window as unknown as Record<string, unknown>).__ModuleLoader__ = {
  load: ({ id, factory }: { id: string; factory: (r: NodeJS.Require) => { apply: (ctx: unknown) => void } }) => {
    assert.equal(id, 'dsh-hwmon')
    const slots = {
      inject: (name: string, run: () => () => void) => {
        if (name === PANEL) { startPanel = run; return () => {} }
        return run()
      },
      register: (options: { name: string }, view: View) => {
        views[options.name] = view
        return () => { delete views[options.name] }
      },
    }
    const effect = (run: () => () => void): void => { disposers.push(run()) }
    factory(require).apply({
      effect, slots,
      locale: { bind: () => (key: keyof typeof en) => en[key], register: () => () => {} },
      inject: (names: string[], run: (side: unknown) => void) => {
        if (names.includes('pixelMascots')) { startMascots = pixelMascots => run({ effect, pixelMascots }); return }
        startSidebar = () => run({ effect, slots, sidebarRight: { openTab: (kind: string) => opened.push(kind) }, sidebarRightTabs: { register: () => () => {} } })
      },
    })
  },
}
new Function(bundle)()

let root: ReturnType<typeof createRoot> | undefined
const container = document.getElementById('root')!
const settle = (): Promise<void> => act(async () => { await new Promise(done => setTimeout(done, 5)) })
async function show(slot: string, data: () => HwData): Promise<string> {
  respond = data
  root = createRoot(container)
  await act(async () => root!.render(createElement(views[slot]!, { t: key => en[key] })))
  await settle()
  return container.textContent!
}
afterEach(async () => { await act(async () => root?.unmount()); root = undefined })

const click = (el: Element | null | undefined): Promise<void> => act(async () => { (el as HTMLElement).click() })
const option = (label: string): HTMLInputElement =>
  [...container.querySelectorAll('label')].find(l => l.textContent === label)!.querySelector('input')!
const stylesheet = (): string => document.querySelector('style[data-plugin="dsh-hwmon"]')!.textContent!
const saved = (): Prefs => JSON.parse(localStorage.getItem('dsh-hwmon.prefs')!)

test('an older dsh: the full view is a tab, and settings offer only what exists', async () => {
  assert.deepEqual(Object.keys(views).sort(), [HEADER, SETTINGS, TAB].sort())
  assert.equal(document.querySelectorAll('style[data-plugin="dsh-hwmon"]').length, 1)
  const text = await show(SETTINGS, () => fleet('single'))
  assert.ok(!text.includes(en['place.panel']) && !text.includes(en.press))
})

test('the sidebar replaces the tab, and the Session panel is used when dsh has it', () => {
  startSidebar()
  startPanel()
  assert.deepEqual(Object.keys(views).sort(), [HEADER, PANEL, SETTINGS, SIDE].sort())
})

test('full view: one card per GPU of any vendor, plus CPU and memory', async () => {
  const text = await show(SIDE, () => fleet('mixed'))
  for (const part of ['RTX 5090', 'RX 9070 XT', 'B580', 'CPU', 'Memory']) assert.ok(text.includes(part), part)
  assert.equal(container.querySelectorAll('.dhw-card').length, 5)
  assert.match(text, /38%/, 'power as a percentage where watts are unknown')
})

test('full view: missing readings say n/a and why', async () => {
  const text = await show(SIDE, () => fleet('limited'))
  const card = container.querySelector('[aria-label="GeForce GTX 1080"]')!
  assert.equal(card.querySelector('.dhw-big')!.textContent, 'n/a')
  assert.ok(text.includes(en['note.nvidia-smi-missing']) && text.includes(en['note.intel-own-processes']))
})

test('full view: "starting" and "no GPU" are different messages', async () => {
  assert.ok((await show(SIDE, () => fleet('starting'))).includes(en.warming))
  await act(async () => root?.unmount())
  assert.ok((await show(SIDE, () => fleet('none'))).includes(en.noGpu))
})

test('full view: a failed poll keeps the last reading and says so', async () => {
  await show(SIDE, () => fleet('single'))
  respond = () => { throw new Error('offline') }
  await act(async () => intervals.forEach(fn => fn()))
  await settle()
  assert.ok(container.textContent!.includes(en.stale) && container.textContent!.includes('RTX 5090'))
})

test('nickname: saved, shown, and removed when emptied', async () => {
  await show(SIDE, () => fleet('single'))
  const rename = async (value: string): Promise<void> => {
    await act(async () => container.querySelector<HTMLElement>('button.dhw-name')!.click())
    const input = container.querySelector('input')!
    await act(async () => {
      Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')!.set!.call(input, value)
      input.dispatchEvent(new window.Event('input', { bubbles: true }))
    })
    await act(async () => input.blur())
  }
  await rename('  Main card ')
  assert.equal(container.querySelector('button.dhw-name')!.textContent, 'Main card')
  assert.deepEqual(JSON.parse(localStorage.getItem('dsh-hwmon.nicknames')!), { '0000:01:00.0': 'Main card' })
  await rename('')
  assert.equal(container.querySelector('button.dhw-name')!.textContent, 'NVIDIA GeForce RTX 5090')
})

test('header: CPU, GPU and VRAM for one card; load only for several', async () => {
  assert.match(await show(HEADER, () => fleet('single')), /^CPU\d+%GPU\d+%VRAM97%$/)
  await act(async () => root?.unmount())
  assert.match(await show(HEADER, () => fleet('many')), /^CPU\d+%GPU0\d+%GPU1\d+%\+6$/)
})

test('header: what does not fit is dropped whole, except GPUs, which are counted', () => {
  const cells = (gpus: 'mixed' | 'many' | 'single') => cellsFor(fleet(gpus), { ...DEFAULTS, items: { cpu: true, gpu: true, vram: true, ram: true, temp: true, power: true } }, {}, key => en[key])
  const fit = (gpus: 'mixed' | 'many' | 'single', room: number): string => {
    const { shown, more } = fitHeader(cells(gpus), room)
    return shown.map(c => c.label).join(' ') + (more ? ` +${more}` : '')
  }
  assert.equal(fit('single', 9), 'CPU GPU VRAM RAM Temp Power')
  assert.equal(fit('single', 3), 'CPU GPU VRAM')
  assert.equal(fit('mixed', 5), 'CPU GPU0 GPU1 GPU2', 'no half set of VRAM, and nothing less important instead')
  assert.equal(fit('many', 4), 'CPU GPU0 GPU1 GPU2 +5')
  assert.equal(fit('mixed', 1), 'CPU +3')
})

test('readout: hiding a GPU keeps the numbers of the others', () => {
  const labels = cellsFor(fleet('mixed'), { ...DEFAULTS, hiddenGpus: ['0000:01:00.0'] }, {}, key => en[key]).map(c => c.label)
  assert.deepEqual(labels, ['CPU', 'GPU1', 'VRAM1', 'GPU2', 'VRAM2'])
})

test('settings: position, style, items and colours apply and are saved', async () => {
  await show(SETTINGS, () => fleet('mixed'))
  await click(option(en['place.panel']))
  await click(option(en['style.graph']))
  await click(option(en['item.ram']))
  await click(option(en['palette.pink']))
  assert.equal(saved().place, 'panel')
  assert.match(stylesheet(), /--dhw-load:#c2185b/)
  assert.ok(container.querySelector('.dhw-preview .dhw-mini'))
  await act(async () => root?.unmount())
  assert.equal(await show(HEADER, () => fleet('mixed')), '')
  await act(async () => root?.unmount())
  assert.match(await show(PANEL, () => fleet('mixed')), /^CPU.*GPU0.*VRAM0.*GPU1.*VRAM1.*GPU2.*VRAM2.*RAM\d+%$/)
})

test('settings: a custom colour warns for the theme it is weak in', async () => {
  await show(SETTINGS, () => fleet('single'))
  await click(option(en['palette.custom']))
  const load = container.querySelector<HTMLInputElement>('input[type=color]')!
  await act(async () => {
    Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')!.set!.call(load, '#ffee00')
    load.dispatchEvent(new window.Event('input', { bubbles: true }))
  })
  assert.match(stylesheet(), /--dhw-load:#ffee00/)
  assert.ok(container.textContent!.includes(en['hard.light']) && !container.textContent!.includes(en['hard.dark']))
})

test('settings: card parts can be hidden', async () => {
  await show(SETTINGS, () => fleet('single'))
  await click(option(en['card.graphs']))
  await click(option(en['card.details']))
  await click(option(en['card.cores']))
  await act(async () => root?.unmount())
  await show(SIDE, () => fleet('single'))
  assert.equal(container.querySelectorAll('.dhw-spark, .dhw-stats, .dhw-cores').length, 0)
  assert.equal(container.querySelectorAll('.dhw-card').length, 3)
})

test('pressing the readout can open the sidebar directly; reset undoes everything', async () => {
  await show(SETTINGS, () => fleet('single'))
  await click(option(en['press.sidebar']))
  await act(async () => root?.unmount())
  await show(PANEL, () => fleet('single'))
  await click(container.querySelector('.dhw-chip'))
  assert.deepEqual(opened, ['dsh-hwmon'])
  await act(async () => root?.unmount())
  await show(SETTINGS, () => fleet('single'))
  await click(container.querySelector('.dhw-reset'))
  assert.deepEqual(saved(), DEFAULTS)
})

test('stored settings: broken fields fall back alone', () => {
  assert.deepEqual(parsePrefs(null), DEFAULTS)
  assert.deepEqual(parsePrefs('nonsense'), DEFAULTS)
  assert.deepEqual(parsePrefs({ place: 'moon', style: 'graph', load: 'red;}*{display:none', items: { ram: true, cpu: 'yes' }, hiddenGpus: [1, 'a'], cards: null }),
    { ...DEFAULTS, style: 'graph', items: { ...DEFAULTS.items, ram: true }, hiddenGpus: ['a'] })
})

test('presets are visible in both themes, also on the darkest and warmest card', () => {
  assert.equal(contrast('#000000', '#ffffff'), 21)
  assert.deepEqual(hardToSee('#777777'), [])
  for (const palette of ['green', 'violet', 'pink'] as const) {
    const { light, dark } = colors({ ...DEFAULTS, palette })
    for (const c of light) assert.ok(contrast(c, '#f7f1e3') >= 3, `${palette} ${c}`)
    for (const c of dark) assert.ok(contrast(c, '#26221e') >= 3, `${palette} ${c}`)
  }
})

test('history: capped, keeps gaps, drops removed GPUs', () => {
  let h = {}
  for (let i = 0; i < 130; i++) h = nextHistory(h, fleet('limited', i * 1000))
  assert.equal((h as Record<string, unknown[]>)['cpu']!.length, 120)
  assert.equal((h as Record<string, unknown[]>)['0000:05:00.0']![0], null)
  assert.deepEqual(Object.keys(nextHistory(h, fleet('none'))), ['cpu', 'mem'])
})

test('every language has every text, with its {places}', () => {
  const places = (text: string): string[] => (text.match(/\{\w+\}/g) ?? []).sort()
  for (const [language, texts] of Object.entries(dictionaries)) {
    assert.deepEqual(Object.keys(texts), Object.keys(en), language)
    for (const key of Object.keys(en) as (keyof typeof en)[]) {
      assert.notEqual(texts[key].trim(), '', `${language} ${key}`)
      assert.deepEqual(places(texts[key]), places(en[key]), `${language} ${key}`)
    }
  }
})

test('every language of dsh has a plugin page: title, description and a README that ships', () => {
  const read = (path: string): string => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')
  const { files } = JSON.parse(read('package.json')) as { files: string[] }
  assert.ok(files.includes('locale') && files.includes('docs/*/README.md'))
  for (const language of Object.keys(dictionaries)) {
    const { meta } = JSON.parse(read(`locale/${language}.json`)) as { meta: Record<string, string> }
    assert.ok(meta.title && meta.description, language)
    if (language === 'en') continue
    assert.equal(meta.detail, `docs/${language}/README.md`)
    // The same sections, pictures and commands as the English one.
    const shape = (text: string): unknown => ({ headings: text.match(/^#+ /gm), images: text.match(/[\w-]+\.png/g), code: text.match(/^npx .*|^npm [^#\n]*|allowedHosts.*/gm) })
    assert.deepEqual(shape(read(meta.detail)), shape(read('README.md')), language)
  }
})

const at = (tempC: number | null, usedMb = 1000): HwData => {
  const data = fleet('single')
  return { ...data, cpu: { ...data.cpu, tempC: null }, mem: { usedMb, totalMb: 10000 }, gpus: [{ ...data.gpus[0]!, tempC }] }
}

test('mascots: they hear once that something is hot, and when it is over', () => {
  const heard: News[] = []
  let there = false
  const look = watcher(key => en[key], () => 'Big one', news => { if (there) heard.push(news); return there })
  const seconds = (n: number, data: HwData): void => { for (let i = 0; i < n; i++) look(data) }
  seconds(4, at(88))
  seconds(1, at(60))
  seconds(4, at(88))
  there = true
  assert.equal(heard.length, 0, 'a spike is not news')
  there = false
  seconds(3, at(88))
  there = true
  seconds(9, at(89))
  assert.deepEqual(heard.splice(0), [{ trick: 'sweat', text: 'Big one is at 89°C!' }], 'told as soon as somebody listens')
  seconds(3, at(78))
  assert.equal(heard.length, 0, 'not cool yet')
  seconds(3, at(70))
  assert.deepEqual(heard.splice(0), [{ trick: 'cool', text: 'Phew. Big one is down to 70°C' }])
  seconds(9, at(null, 9700))
  seconds(9, at(null, 5000))
  assert.deepEqual(heard.map(n => n.trick), ['full'])
})

test('mascots: what we bring is taken out with us, and readings reach them', async () => {
  const reacted: string[] = []
  let removed = 0
  let brought: { id: string; name: string } | undefined
  const before = disposers.length
  startMascots({ add: (d: typeof brought) => { brought = d; return { react: (what: string) => { reacted.push(what); return true }, remove: () => { removed++ } } } })
  assert.equal(brought?.name, en['mascot.from'])
  await show(HEADER, () => at(91))
  for (let i = 0; i < 6; i++) { await act(async () => intervals.forEach(fn => fn())); await settle() }
  assert.deepEqual(reacted, ['sweat'])
  disposers.splice(before).forEach(stop => stop())
  assert.equal(removed, 1)
})

test('unloading removes the stylesheet', () => {
  for (const dispose of disposers) dispose?.()
  assert.equal(document.querySelector('style[data-plugin="dsh-hwmon"]'), null)
})
