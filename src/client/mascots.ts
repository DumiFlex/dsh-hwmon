// What this plugin brings to Pixel Mascots (dsh-pixel-mascots), if that is installed:
// they sweat when something gets hot, and have a hat, a scarf and a snack from here.
// The service: https://github.com/DumiFlex/pixel-mascots/blob/main/docs/other-plugins.md

import type { Context } from '@deepseek-ai/cordis'
import type { HwData } from '../wire.ts'
import { celsius, memLevel, share, tempLevel } from './format.ts'
import type { T } from './locales.ts'
import { nicknames } from './nicknames.ts'
import { listen } from './store.ts'

interface Guest {
  react(what: string, options?: { text?: string }): boolean
  remove(): void
}
interface PixelMascots { add(description: object): Guest }

/** Readings in a row before it counts: a spike of a second is nothing to sweat about. */
const LASTING = 5
/** It has to cool down this far before the same thing is news again. */
const COOL_C = 75
const FREE_PCT = 90

export interface News { trick: 'sweat' | 'cool' | 'full'; text: string }

/** Tells what got hot or full, once, and when it has cooled down again. `tell` answers whether anybody took notice. */
export function watcher(t: T, name: (id: string) => string | undefined, tell: (news: News) => boolean): (data: HwData) => void {
  const count = new Map<string, number>()
  const told = new Set<string>()
  const look = (key: string, bad: boolean, over: boolean, start: News, end?: News): void => {
    count.set(key, bad ? (count.get(key) ?? 0) + 1 : 0)
    // Nobody had time: it is still news with the next reading.
    if (!told.has(key) && count.get(key)! >= LASTING && tell(start)) told.add(key)
    else if (told.has(key) && over) {
      told.delete(key)
      if (end) tell(end)
    }
  }
  const heat = (key: string, label: string, c: number | null): void => {
    if (c === null) return
    const say = (text: 'mascot.hot' | 'mascot.cool'): string => t(text).replace('{name}', label).replace('{temp}', celsius(c, t))
    look(key, tempLevel(c) !== 'ok', c <= COOL_C, { trick: 'sweat', text: say('mascot.hot') }, { trick: 'cool', text: say('mascot.cool') })
  }
  return data => {
    for (const gpu of data.gpus) heat(gpu.id, name(gpu.id) ?? gpu.name, gpu.tempC)
    heat('cpu', 'CPU', data.cpu.tempC)
    // Not video memory: a local model fills that on purpose.
    const memory = share(data.mem.usedMb, data.mem.totalMb)
    look('mem', memLevel(memory) !== 'ok', memory !== null && memory <= FREE_PCT, { trick: 'full', text: t('mascot.full') })
  }
}

const ink = '#17131f'
const pictures = {
  propeller: {
    rows: [
      '.kkkk...kkkk.',
      'krrrrkkkyyyyk',
      'krrrrrkyyyyyk',
      '.kkkkkkkkkkk.',
      '.....kkk.....',
      '...kggwggk...',
      '..kgggwgggk..',
      '.kggggwggggk.',
      '.kkkkkkkkkkk.',
    ],
    colours: { k: ink, g: '#2fb457', w: '#eef3f6', r: '#e2495b', y: '#ffd45e' },
  },
  fan: {
    rows: ['kkkkkkkkk', 'ksdbbddsk', 'kdbbbdbdk', 'kddbbbbbk', 'kbbbwbbbk', 'kbbbbbddk', 'kdbdbbbdk', 'ksddbbdsk', 'kkkkkkkkk'],
    colours: { k: ink, s: '#93a1ae', d: '#2f3440', b: '#4fd0e8', w: '#ffffff' },
  },
  ram: {
    rows: ['kkkkkkkkkkkkkkk', 'kgggggggggggggk', 'kgdddgdddgdddgk', 'kgdddgdddgdddgk', 'kGGGGGGGGGGGGGk', 'kyykyyyyyykyyyk', '.kkkkkkkkkkkkk.'],
    colours: { k: ink, g: '#2fb457', G: '#1f8a40', d: '#2f3440', y: '#ffd45e' },
  },
  thermometer: {
    rows: ['..kkk..', '.kwwwk.', '.kwrwk.', '.kwrwkk', '.kwrwk.', '.kwrwkk', '.kwrwk.', '.kwrwk.', 'krrrrrk', 'krpRRrk', 'krrRRrk', '.krrrk.', '..kkk..'],
    colours: { k: ink, w: '#eef3f6', r: '#e2495b', R: '#a82c47', p: '#ffb3bd' },
  },
  ice: {
    rows: ['..kkkkk..', '.kwwwwbk.', 'kwwbbbbBk', 'kwbbbbbBk', 'kwbbbbbBk', 'kbbbbbBBk', '.kBBBBBk.', '..kkkkk..'],
    colours: { k: ink, w: '#ffffff', b: '#a9e2f7', B: '#6cb8dc' },
  },
}

const describe = (t: T): object => ({
  id: 'hwmon',
  name: t('mascot.from'),
  pictures,
  outfits: [
    { id: 'propeller', name: t('mascot.propeller'), on: 'head', picture: 'propeller', pin: [6, 7] },
    { id: 'fan', name: t('mascot.fan'), on: 'neck', picture: 'fan', rarity: 'uncommon' },
  ],
  snacks: [{ id: 'ram', name: t('mascot.ram'), picture: 'ram' }],
  tricks: [
    {
      id: 'sweat',
      name: t('mascot.sweat'),
      steps: [
        { do: 'show', picture: 'thermometer', at: 'front', ms: 5000 },
        { do: 'keep', what: 'scared', move: 'droop' },
        { do: 'repeat', times: 4, steps: [{ do: 'burst', from: 'head', colours: ['#6cc4ec', '#a9e2f7'], count: 5, far: 26 }, { do: 'wait', ms: 700 }] },
        { do: 'play', what: 'faint', or: 'failed' },
        { do: 'play', what: 'revive', or: 'tap' },
      ],
    },
    {
      id: 'cool',
      name: t('mascot.chill'),
      steps: [
        { do: 'show', picture: 'ice', at: 'front', ms: 3200 },
        { do: 'burst', from: 'front', colours: ['#a9e2f7', '#ffffff'], count: 10, far: 40 },
        { do: 'play', what: 'done', move: 'hop' },
      ],
    },
    {
      id: 'full',
      name: t('mascot.stuffed'),
      steps: [
        { do: 'show', picture: 'ram', at: 'front', ms: 3000 },
        { do: 'play', what: 'full', or: 'tap', move: 'grow', times: 2 },
        { do: 'burst', from: 'middle', colours: ['#2fb457', '#ffd45e'], count: 8, far: 34 },
      ],
    },
  ],
})

export function mascots(ctx: Context, t: T, id: string): void {
  ctx.inject(['pixelMascots'], side => {
    side.effect(() => {
      const service = (side as unknown as { pixelMascots: PixelMascots }).pixelMascots
      const language = (): string | undefined => ctx.locale.getLocale?.().active
      let spoken = language()
      let guest = service.add(describe(t))
      const stops = [
        listen(watcher(t, gpu => nicknames()[gpu], ({ trick, text }) => guest.react(trick, { text }))),
        ctx.locale.subscribe?.(() => {
          if (language() === spoken) return
          spoken = language()
          guest.remove()
          guest = service.add(describe(t))
        }),
      ]
      return () => { for (const stop of stops) stop?.(); guest.remove() }
    }, `${id}: pixel mascots`)
  })
}
