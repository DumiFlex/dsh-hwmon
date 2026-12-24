import { execFile, spawn, type ChildProcess } from 'node:child_process'
import { win32 } from 'node:path'

/**
 * Full path of a Windows system program. Windows looks up a bare name in the
 * current folder first, so dsh started inside an untrusted project could
 * otherwise run a program planted there.
 */
export const system32 = (...path: string[]): string => win32.join(process.env.SystemRoot ?? 'C:\\Windows', 'System32', ...path)

/** Run a program (no shell). Resolves its stdout, or null on any failure. */
export function run(cmd: string, args: string[], timeout = 2000): Promise<string | null> {
  return new Promise(resolve => {
    execFile(cmd, args, { timeout, windowsHide: true, maxBuffer: 8 << 20 }, (err, stdout) => resolve(err ? null : stdout))
  })
}

export interface LineStreamOptions {
  /** Commands to try in order; the next is used when one fails. */
  commands: [cmd: string, args: string[]][]
  onLine: (line: string) => void
  /** Stop the program after this long without a `touch()`. */
  idleMs?: number
  /** Wait this long before trying again once every command has failed. */
  retryMs?: number
}

export type StreamState = 'starting' | 'live' | 'failed'

/**
 * A long-running program that prints readings line by line. Starting
 * nvidia-smi or PowerShell for each poll would cost far more than keeping one
 * open, so it runs only while someone is watching.
 */
export class LineStream {
  state: StreamState = 'starting'
  private child: ChildProcess | null = null
  private opts: Required<LineStreamOptions>
  private command = 0
  private retryAt = 0
  private idle: NodeJS.Timeout | undefined
  private waiters: (() => void)[] = []
  private readonly onExit = (): void => { this.child?.kill() }

  constructor(opts: LineStreamOptions) {
    this.opts = { idleMs: 10_000, retryMs: 30_000, ...opts }
  }

  /** Keep the program running; resolves once it has produced data, failed, or `waitMs` passed. */
  async touch(waitMs: number): Promise<StreamState> {
    clearTimeout(this.idle)
    this.idle = setTimeout(() => this.stop(), this.opts.idleMs)
    this.idle.unref()
    if (!this.child && Date.now() >= this.retryAt) this.start()
    if (this.state === 'starting') {
      await new Promise<void>(resolve => {
        const timer = setTimeout(resolve, waitMs)
        this.waiters.push(() => { clearTimeout(timer); resolve() })
      })
    }
    return this.state
  }

  stop(): void {
    clearTimeout(this.idle)
    const child = this.child
    this.child = null
    if (this.state === 'live') this.state = 'starting'
    process.off('exit', this.onExit)
    child?.kill()
    this.wake()
  }

  private start(): void {
    const [cmd, args] = this.opts.commands[this.command]!
    this.state = 'starting'
    const child = spawn(cmd, args, { windowsHide: true, stdio: ['ignore', 'pipe', 'ignore'] })
    this.child = child
    process.on('exit', this.onExit)
    let rest = ''
    child.stdout!.setEncoding('utf8')
    child.stdout!.on('data', (chunk: string) => {
      if (this.child !== child) return
      const lines = (rest + chunk).split(/\r?\n/)
      rest = lines.pop()!
      for (const line of lines) if (line.trim()) this.opts.onLine(line)
      if (lines.length > 0) { this.state = 'live'; this.wake() }
    })
    const ended = (): void => {
      if (this.child !== child) return // stopped on purpose, or already handled
      this.child = null
      process.off('exit', this.onExit)
      if (this.state === 'starting' && this.command + 1 < this.opts.commands.length) {
        this.command += 1
        this.start()
        return
      }
      this.command = 0
      this.retryAt = Date.now() + this.opts.retryMs
      this.state = 'failed'
      this.wake()
    }
    child.on('error', ended)
    child.on('close', ended)
  }

  private wake(): void {
    for (const waiter of this.waiters.splice(0)) waiter()
  }
}
