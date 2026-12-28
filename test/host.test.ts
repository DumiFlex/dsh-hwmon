// The shipped host bundle over real HTTP, on this machine's real hardware.
import assert from 'node:assert/strict'
import { createServer, request, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { after, before, test } from 'node:test'
import { LineStream } from '../src/host/exec.ts'
import { coreLoad, parseVmStat } from '../src/host/system.ts'
import type { HwData } from '../src/wire.ts'

let server: Server
let route: { path: string; handler: (req: unknown, res: unknown, peer?: unknown) => void } | undefined
let peer: object | undefined
let connection: { admit: (req: unknown) => { peer?: object; rejection?: number } } | undefined = { admit: () => ({ peer: {} }) }
const disposers: (() => void)[] = []

before(async () => {
  const { apply } = await import(new URL('../lib/index.js', import.meta.url).href)
  apply({
    get: (name: string) => name === 'connection' ? connection : undefined,
    effect: (run: () => () => void) => { disposers.push(run()) },
    webServer: { register: (r: typeof route) => { route = r; return () => { route = undefined } } },
  }, { allowedHosts: ['dsh.example.com'] })
  server = createServer((req, res) => route!.handler(req, res, peer))
  await new Promise<void>(done => server.listen(0, '127.0.0.1', done))
})
after(() => { server.close() })

const call = (headers: Record<string, string> = {}, method = 'GET'): Promise<{ status: number; body: string }> => new Promise((resolve, reject) => {
  request({ port: (server.address() as AddressInfo).port, path: route!.path, method, headers }, res => {
    let body = ''
    res.on('data', chunk => { body += chunk }).on('end', () => resolve({ status: res.statusCode!, body }))
  }).on('error', reject).end()
})

test('serves a sane reading', async () => {
  const { status, body } = await call()
  assert.equal(status, 200)
  const data = JSON.parse(body) as HwData
  assert.deepEqual(data.problems, [])
  assert.ok(data.cpu.cores.length > 0 && data.cpu.cores.every(c => c >= 0 && c <= 100))
  assert.ok(data.mem.usedMb > 0 && data.mem.usedMb < data.mem.totalMb)
  assert.equal(new Set(data.gpus.map(g => g.id)).size, data.gpus.length)
})

test('concurrent viewers share one reading', async () => {
  const replies = await Promise.all([call(), call(), call()])
  assert.equal(new Set(replies.map(r => (JSON.parse(r.body) as HwData).ts)).size, 1)
})

test('answers only trusted hosts, same-site pages and reads', async () => {
  const status = async (headers?: Record<string, string>, method?: string): Promise<number> => (await call(headers, method)).status
  assert.equal(await status({ host: 'evil.example' }), 403)
  assert.equal(await status({ host: 'localhost.evil.example' }), 403)
  assert.equal(await status({ 'sec-fetch-site': 'cross-site' }), 403)
  assert.equal(await status({ host: 'localhost:3080' }), 200)
  assert.equal(await status({ host: '[::1]:3080' }), 200)
  assert.equal(await status({ host: 'dsh.example.com' }), 200)
  assert.equal(await status({}, 'POST'), 405)
  assert.deepEqual(await call({}, 'HEAD'), { status: 200, body: '' })
})

test('answers only who dsh lets in', async () => {
  const signedIn = connection
  connection = { admit: () => ({ rejection: 401 }) }
  assert.deepEqual(await call(), { status: 401, body: '{"error":"not authorized"}' })
  connection = undefined
  assert.equal((await call()).status, 503)
  // Since 0.2.3 the web server has asked already, and hands over the peer.
  peer = {}
  assert.equal((await call()).status, 200)
  peer = undefined
  connection = signedIn
  assert.equal((await call()).status, 200)
})

test('unloading the plugin removes the route', () => { for (const dispose of disposers) dispose(); assert.equal(route, undefined) })

test('CPU load per core', () => {
  const core = (user: number, idle: number) => ({ times: { user, nice: 0, sys: 0, idle, irq: 0 } })
  assert.deepEqual(coreLoad([core(0, 0), core(5, 5)], [core(75, 25), core(5, 5)]), [75, 0])
})

test('macOS memory counts reclaimable pages as free', () => {
  assert.equal(parseVmStat('Mach Virtual Memory Statistics: (page size of 16384 bytes)\nPages free:  10.\nPages active:  99.\nPages inactive:  20.\nPages speculative:  5.\n'), 35 * 16384)
  assert.equal(parseVmStat('nonsense'), null)
})

test('a stream falls back to the next command, and stops when nobody watches', async () => {
  const lines: string[] = []
  const stream = new LineStream({
    commands: [['no-such-program-hwmon', []], [process.execPath, ['-e', 'setInterval(()=>console.log("tick"),20)']]],
    onLine: line => lines.push(line), idleMs: 1000, // longer than a busy machine needs to start node
  })
  assert.equal(await stream.touch(5000), 'live')
  await new Promise(done => setTimeout(done, 1500))
  const count = lines.length
  await new Promise(done => setTimeout(done, 200))
  assert.ok(count > 0)
  assert.equal(lines.length, count, 'still running after going idle')
  assert.equal(await stream.touch(5000), 'live', 'starts again when watched')
  stream.stop()
})

test('a stream with no working command reports failure at once', async () => {
  const stream = new LineStream({ commands: [['no-such-program-hwmon', []]], onLine: () => {} })
  assert.equal(await stream.touch(5000), 'failed')
  assert.equal(await stream.touch(5000), 'failed')
  stream.stop()
})
