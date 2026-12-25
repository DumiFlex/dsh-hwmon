// `npm run dev`: a preview page that rebuilds and reloads when a file is saved.
import { createServer, type ServerResponse } from 'node:http'
import { context } from 'esbuild'
import { fleet, SCENARIOS, type Scenario } from './fleet.ts'
import { sharedSample } from '../src/index.ts'

const PORT = Number(process.env.PORT ?? 5177)
const HTML = `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>dsh-hwmon preview</title><style>
body{margin:0;height:100vh;display:flex;flex-direction:column;font:14px system-ui;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);
--dsw-alias-bg-base:#fff;--dsw-alias-bg-layer-1:#fff;--dsw-alias-label-primary:#1c1c1e;color-scheme:light}
body[data-ds-dark-theme]{--dsw-alias-bg-base:#151517;--dsw-alias-bg-layer-1:#232324;--dsw-alias-label-primary:#f2f2f4;color-scheme:dark}
#root{display:contents}header{display:flex;gap:10px;align-items:center;padding:8px 16px}nav{padding:0 16px;border-bottom:1px solid #8883}
nav button{border:0;background:none;color:inherit;padding:8px;opacity:.6}nav [aria-selected=true]{opacity:1;border-bottom:2px solid}main{flex:1;min-height:0;display:flex;gap:16px}main>p{flex:1;padding:16px}
.panel{width:280px;padding:10px 14px;border:1px solid #8883;border-radius:12px;align-self:start}h2{font-size:12px;margin:0 0 6px}.panel:not(:has(button)){display:none}
aside{width:620px;max-width:50%;border-left:1px solid #8883;display:flex;flex-direction:column}aside>div{flex:1;min-height:0;overflow:auto}.settings{padding:16px}</style>
<div id="root"></div><script type="module" src="/preview.js"></script>`

const pages = new Set<ServerResponse>()
let script = ''

const ctx = await context({
  entryPoints: ['dev/preview.tsx'], bundle: true, format: 'esm', jsx: 'automatic', charset: 'utf8', write: false, sourcemap: 'inline', logLevel: 'info',
  plugins: [{
    name: 'reload',
    setup: build => build.onEnd(result => {
      if (!result.outputFiles?.[0]) return // a syntax error: keep the last good build
      script = result.outputFiles[0].text
      for (const page of pages) page.write('data: reload\n\n')
    }),
  }],
})
await ctx.watch()

createServer(async (req, res) => {
  const url = new URL(req.url!, 'http://localhost')
  const send = (type: string, body: string, status = 200): void => { res.writeHead(status, { 'content-type': type, 'cache-control': 'no-store' }).end(body) }
  if (url.pathname === '/') return send('text/html', HTML)
  if (url.pathname === '/preview.js') return send('text/javascript', script)
  if (url.pathname === '/reload') {
    res.writeHead(200, { 'content-type': 'text/event-stream' }).write('\n')
    pages.add(res)
    req.on('close', () => pages.delete(res))
    return
  }
  if (url.pathname === '/plugins/dsh-hwmon/data') {
    const data = url.searchParams.get('data')
    if (data === 'broken') return send('text/plain', 'broken on purpose', 500)
    if (data === 'this-pc') return send('application/json', JSON.stringify(await sharedSample()))
    return send('application/json', JSON.stringify(fleet(SCENARIOS.includes(data as Scenario) ? data as Scenario : 'mixed', Number(url.searchParams.get('now')) || undefined)))
  }
  send('text/plain', 'not found', 404)
}).listen(PORT, '127.0.0.1', () => console.log(`Preview: http://localhost:${PORT}`))
