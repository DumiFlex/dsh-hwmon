// The shipped browser bundle, loaded the way dsh loads it, in jsdom.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { afterEach, test } from 'node:test'
import { JSDOM } from 'jsdom'
import type { ReactNode } from 'react'
import type { HwData } from '../src/wire.ts'
import { fleet } from '../dev/fleet.ts'
import { en, zh } from '../src/client/locales.ts'
import { nextHistory } from '../src/client/store.ts'

const require = createRequire(import.meta.url)
const bundle = readFileSync(new URL('../lib/client.js', import.meta.url), 'utf8')

const dom = new JSDOM('<!doctype html><body><button role="tab">Hardware</button><div id="root"></div></body>', { url: 'http://localhost/', pretendToBeVisual: true })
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

type View = (props: { t: (key: keyof typeof en) => string }) => ReactNode
const views: Record<string, View> = {}
const disposers: (() => void)[] = []
;(window as unknown as Record<string, unknown>).__ModuleLoader__ = {
  load: ({ id, factory }: { id: string; factory: (r: NodeJS.Require) => { apply: (ctx: unknown) => void } }) => {
    assert.equal(id, 'dsh-hwmon')
    factory(require).apply({
      effect: (run: () => () => void) => { disposers.push(run()) },
      locale: { bind: () => (key: keyof typeof en) => en[key], register: () => () => {} },
      slots: {
        inject: (_: string, run: () => void) => { run(); return () => {} },
        register: (options: { name: string }, view: View) => { views[options.name] = view },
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

const HEADER = 'conversation.session.header.utilities'
const TAB = 'conversation.view'

test('registers both views and one stylesheet', () => {
  assert.deepEqual(Object.keys(views).sort(), [HEADER, TAB].sort())
  assert.equal(document.querySelectorAll('style[data-plugin="dsh-hwmon"]').length, 1)
})

test('tab: one card per GPU of any vendor, plus CPU and memory', async () => {
  const text = await show(TAB, () => fleet('mixed'))
  for (const part of ['RTX 5090', 'RX 9070 XT', 'B580', 'CPU', 'Memory']) assert.ok(text.includes(part), part)
  assert.equal(container.querySelectorAll('.dhw-card').length, 5)
  assert.match(text, /38%/, 'power as a percentage where watts are unknown')
})

test('tab: missing readings say n/a and why', async () => {
  const text = await show(TAB, () => fleet('limited'))
  const card = container.querySelector('[aria-label="GeForce GTX 1080"]')!
  assert.equal(card.querySelector('.dhw-big')!.textContent, 'n/a')
  assert.ok(text.includes(en['note.nvidia-smi-missing']) && text.includes(en['note.intel-own-processes']))
})

test('tab: "starting" and "no GPU" are different messages', async () => {
  assert.ok((await show(TAB, () => fleet('starting'))).includes(en.warming))
  await act(async () => root?.unmount())
  assert.ok((await show(TAB, () => fleet('none'))).includes(en.noGpu))
})

test('tab: a failed poll keeps the last reading and says so', async () => {
  await show(TAB, () => fleet('single'))
  respond = () => { throw new Error('offline') }
  await act(async () => intervals.forEach(fn => fn()))
  await settle()
  assert.ok(container.textContent!.includes(en.stale) && container.textContent!.includes('RTX 5090'))
})

test('nickname: saved, shown, and removed when emptied', async () => {
  await show(TAB, () => fleet('single'))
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
  assert.match(await show(HEADER, () => fleet('many')), /^CPU\d+%GPU0\d+%GPU1\d+%GPU2\d+%\+5$/)
})

test('history: capped, keeps gaps, drops removed GPUs', () => {
  let h = {}
  for (let i = 0; i < 130; i++) h = nextHistory(h, fleet('limited', i * 1000))
  assert.equal((h as Record<string, unknown[]>)['cpu']!.length, 120)
  assert.equal((h as Record<string, unknown[]>)['0000:05:00.0']![0], null)
  assert.deepEqual(Object.keys(nextHistory(h, fleet('none'))), ['cpu', 'mem'])
})

test('both languages have every text', () => assert.deepEqual(Object.keys(zh), Object.keys(en)))

test('unloading removes the stylesheet', () => {
  for (const dispose of disposers) dispose?.()
  assert.equal(document.querySelector('style[data-plugin="dsh-hwmon"]'), null)
})
