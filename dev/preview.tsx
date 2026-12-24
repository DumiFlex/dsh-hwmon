// A stand-in for dsh's page: a header, tabs, and the plugin's two slots.
import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { HeaderReadout } from '../src/client/header.tsx'
import { en, zh, type T } from '../src/client/locales.ts'
import { HardwareView } from '../src/client/panel.tsx'
import { CSS } from '../src/client/styles.ts'
import { SCENARIOS } from './fleet.ts'

const params = new URLSearchParams(location.search)
const source = params.get('data') ?? 'mixed'
const realFetch = window.fetch
// Simulated time moves one second per poll, however fast the page polls.
let clock = Date.now()
window.fetch = (input, init) => realFetch(input === '/plugins/dsh-hwmon/data' ? `${input}?data=${source}&now=${clock += 1000}` : input, init)

document.head.append(Object.assign(document.createElement('style'), { textContent: CSS }))
new EventSource('/reload').onmessage = () => location.reload()

function Page() {
  const [tab, setTab] = useState(params.get('tab') ?? 'hardware')
  const [dark, setDark] = useState(params.get('theme') !== 'light')
  const [lang, setLang] = useState(params.get('lang') === 'zh' ? zh : en)
  document.body.toggleAttribute('data-ds-dark-theme', dark)
  const t: T = key => lang[key]
  return (
    <>
      <header>
        <b>Preview</b>
        <select aria-label="Data" value={source} onChange={e => { location.search = `?data=${e.target.value}` }}>
          {[...SCENARIOS, 'this-pc', 'broken'].map(s => <option key={s}>{s}</option>)}
        </select>
        <button onClick={() => setDark(!dark)}>{dark ? 'Light' : 'Dark'}</button>
        <button onClick={() => setLang(lang === en ? zh : en)}>{lang === en ? '中文' : 'English'}</button>
        <span style={{ marginLeft: 'auto' }}><HeaderReadout t={t} /></span>
      </header>
      <nav role="tablist">
        <button role="tab" aria-selected={tab === 'chat'} onClick={() => setTab('chat')}>Chat</button>
        <button role="tab" aria-selected={tab === 'hardware'} onClick={() => setTab('hardware')}>{t('title')}</button>
      </nav>
      <main>{tab === 'hardware' ? <HardwareView t={t} /> : <p style={{ padding: 16 }}>Chat goes here.</p>}</main>
    </>
  )
}
createRoot(document.getElementById('root')!).render(<Page />)
