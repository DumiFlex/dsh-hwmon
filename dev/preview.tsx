// A stand-in for dsh's page: header, chat, Session panel, right sidebar and Settings.
import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { setHost } from '../src/client/host.ts'
import { dictionaries, type T } from '../src/client/locales.ts'
import { HardwareView } from '../src/client/panel.tsx'
import { colorCss, prefs } from '../src/client/prefs.ts'
import { HeaderReadout, PanelReadout } from '../src/client/readout.tsx'
import { SettingsPage } from '../src/client/settings.tsx'
import { CSS } from '../src/client/styles.ts'
import { SCENARIOS } from './fleet.ts'

const params = new URLSearchParams(location.search)
const source = params.get('data') ?? 'mixed'
const realFetch = window.fetch
// Simulated time moves one second per poll, however fast the page polls.
let clock = Date.now()
window.fetch = (input, init) => realFetch(input === '/plugins/dsh-hwmon/data' ? `${input}?data=${source}&now=${clock += 1000}` : input, init)

const style = document.head.appendChild(document.createElement('style'))
const write = (): void => { style.textContent = CSS + colorCss(prefs.get()) }
write()
prefs.subscribe(write)
new EventSource('/reload').onmessage = () => location.reload()

function Page() {
  const [side, setSide] = useState(params.get('side') ?? 'settings')
  const [dark, setDark] = useState(params.get('theme') !== 'light')
  const [lang, setLang] = useState(params.get('lang') as keyof typeof dictionaries ?? 'en')
  useEffect(() => setHost({ hasPanel: true, openSidebar: () => setSide('full') }), [])
  document.body.toggleAttribute('data-ds-dark-theme', dark)
  const t: T = key => dictionaries[lang][key]
  return (
    <>
      <header>
        <b>Preview</b>
        <select aria-label="Data" value={source} onChange={e => { location.search = `?data=${e.target.value}` }}>
          {[...SCENARIOS, 'this-pc', 'broken'].map(s => <option key={s}>{s}</option>)}
        </select>
        <button onClick={() => setDark(!dark)}>{dark ? 'Light' : 'Dark'}</button>
        <select aria-label="Language" value={lang} onChange={e => setLang(e.target.value as typeof lang)}>
          {Object.keys(dictionaries).map(l => <option key={l}>{l}</option>)}
        </select>
        <span style={{ marginLeft: 'auto' }}><HeaderReadout t={t} /></span>
      </header>
      <main>
        <p>Chat goes here.</p>
        <section className="panel"><h2>{t('title')}</h2><PanelReadout t={t} /></section>
        <aside>
          <nav role="tablist">
            <button role="tab" aria-selected={side === 'full'} onClick={() => setSide('full')}>{t('title')}</button>
            <button role="tab" aria-selected={side === 'settings'} onClick={() => setSide('settings')}>Settings page</button>
          </nav>
          {side === 'full' ? <HardwareView t={t} /> : <div className="settings"><SettingsPage t={t} /></div>}
        </aside>
      </main>
    </>
  )
}
createRoot(document.getElementById('root')!).render(<Page />)
