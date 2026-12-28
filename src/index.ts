// Host half: one read-only route on the dsh web server.

import type { IncomingMessage, ServerResponse } from 'node:http'
import type { Context } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-host-webserver'
import { readGpus, stopGpus } from './host/gpu/index.ts'
import { readCpu, readMem } from './host/system.ts'
import type { HwData } from './wire.ts'

export const name = 'dsh-hwmon'
export const inject = ['webServer']

export interface Config {
  /** Extra host names to answer, e.g. a reverse-proxy domain. */
  allowedHosts?: string[]
}

const SHARE_MS = 800

async function sample(): Promise<HwData> {
  const [cpu, mem, gpu] = await Promise.all([readCpu(), readMem(), readGpus()])
  return { ts: Date.now(), cpu, mem, ...gpu }
}

let shared: { until: number; data: Promise<HwData> } | null = null

/** Every open page polls; they share one reading so CPU deltas span a real interval. */
export function sharedSample(): Promise<HwData> {
  if (shared && Date.now() < shared.until) return shared.data
  const entry = { until: Infinity, data: sample() }
  const settle = (): void => { entry.until = Date.now() + SHARE_MS }
  entry.data.then(settle, () => { entry.until = 0 })
  shared = entry
  return entry.data
}

interface Admission { peer?: unknown; rejection?: number }

/**
 * dsh's own check: a trusted address and a signed-in browser. Since 0.2.3 the
 * web server does it before every route and hands over the peer it let in; an
 * older one leaves it to the plugin. Without a connection service nobody gets in.
 */
function rejection(ctx: Context, req: IncomingMessage, peer: unknown): number | undefined {
  if (peer) return undefined
  const connection = ctx.get('connection') as { admit?: (req: IncomingMessage) => Admission } | undefined
  const admission = connection?.admit?.(req) ?? { rejection: 503 }
  return admission.peer ? undefined : admission.rejection ?? 403
}

/**
 * Checked on top of dsh's own admission. A hostile page can point its
 * domain at 127.0.0.1 (DNS rebinding), but the Host header still names that
 * domain, so accept only IP addresses, localhost and configured names.
 */
export function hostAllowed(header: string | undefined, allowed: readonly string[]): boolean {
  let host: string
  try { host = new URL(`http://${header ?? ''}`).hostname } catch { return false }
  return host.startsWith('[') || /^\d+(\.\d+){3}$/.test(host)
    || host === 'localhost' || host.endsWith('.localhost') || allowed.includes(host)
}

export async function handle(req: IncomingMessage, res: ServerResponse, allowed: readonly string[], denied?: number): Promise<void> {
  const reply = (status: number, body: unknown): void => {
    res.writeHead(status, { 'content-type': 'application/json', 'cache-control': 'no-store' })
    res.end(req.method === 'HEAD' ? undefined : JSON.stringify(body))
  }
  if (denied !== undefined) return reply(denied, { error: 'not authorized' })
  if (req.headers['sec-fetch-site'] === 'cross-site' || !hostAllowed(req.headers.host, allowed)) return reply(403, { error: 'forbidden' })
  if (req.method !== 'GET' && req.method !== 'HEAD') return reply(405, { error: 'method not allowed' })
  try { reply(200, await sharedSample()) } catch (e) { reply(500, { error: (e as Error).message }) }
}

export function apply(ctx: Context, config?: Config): void {
  const allowed = Array.isArray(config?.allowedHosts) ? config.allowedHosts : []
  ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    path: '/plugins/dsh-hwmon/data',
    auth: 'required',
    handler: (req, res, peer) => handle(req, res, allowed, rejection(ctx, req, peer)),
  }), 'dsh-hwmon: data route')
  ctx.effect(() => stopGpus, 'dsh-hwmon: helper programs')
}
