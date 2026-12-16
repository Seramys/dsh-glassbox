/**
 * The client half of self-update.
 *
 * Same shape as DSHQ's `lib/update.ts`: a read-only check, a POST that starts
 * the install and returns immediately, and a progress poll the page runs while
 * the install is in flight. Nothing here throws — a failed check returns a
 * `failure` the UI turns into one line of copy, and a failed poll returns null.
 */

export interface UpdateInfo {
  current: string
  latest: string
  hasUpdate: boolean
  publishedAt?: string
  reason?: string
  checkedAt: string
  installKind: 'npm' | 'local'
  pending?: boolean
}

export interface ApplyUpdateResult {
  ok: boolean
  message: string
  command?: string
  restart?: boolean
}

export type UpdateFailure =
  | { kind: 'offline'; message: string }
  | { kind: 'stale-host'; message: string }
  | { kind: 'http'; message: string }

export interface UpdateCheckResult {
  info: UpdateInfo | null
  failure?: UpdateFailure
}

export interface UpdateProgress {
  running: boolean
  stage: string
  percent: number
  message: string
  bytesPerSecond?: number
  result?: ApplyUpdateResult
}

const BASE = '/dsh-glassbox/api/update'

/**
 * Ask the host whether a newer version exists.
 *
 * The host answers JSON. A non-JSON 200 means the plugin on disk predates these
 * routes and the page was served by a stale bundle — say so instead of showing
 * an empty panel.
 */
export async function checkUpdate(force = false): Promise<UpdateCheckResult> {
  let response: Response
  try {
    response = await fetch(`${BASE}${force ? '?force=1' : ''}`, { cache: 'no-store' })
  } catch (error) {
    return { info: null, failure: { kind: 'offline', message: error instanceof Error ? error.message : String(error) } }
  }
  if (!response.ok) return { info: null, failure: { kind: 'http', message: `HTTP ${response.status}` } }
  const type = response.headers.get('content-type') ?? ''
  if (!type.includes('application/json')) {
    return {
      info: null,
      failure: { kind: 'stale-host', message: '当前运行的还是旧版插件，重启 DSH 后再试。' },
    }
  }
  try {
    return { info: (await response.json()) as UpdateInfo }
  } catch (error) {
    return { info: null, failure: { kind: 'http', message: error instanceof Error ? error.message : String(error) } }
  }
}

export async function fetchUpdateProgress(): Promise<UpdateProgress | null> {
  try {
    const response = await fetch(`${BASE}/progress`, { cache: 'no-store' })
    if (!response.ok) return null
    return (await response.json()) as UpdateProgress
  } catch {
    return null
  }
}

/** Starts the install; the host answers 202 and reports through `progress`. */
export async function applyUpdate(): Promise<ApplyUpdateResult> {
  try {
    const response = await fetch(`${BASE}/apply`, { method: 'POST' })
    if (!response.ok) return { ok: false, message: `更新失败：HTTP ${response.status}` }
    return { ok: true, message: '已开始更新…' }
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) }
  }
}

/**
 * Start an update and report progress until it ends.
 *
 * The host runs the install in the background; this polls once a second. A
 * single missing poll is not a restart: `dsh plugin add` rewrites the profile's
 * node_modules while the host serves from it, so the route can blink. Only a
 * run of consecutive misses counts as the host having gone away, and the last
 * progress seen is still reported so the pill never jumps back.
 */
export async function runUpdateWithProgress(
  onProgress: (progress: UpdateProgress) => void,
): Promise<ApplyUpdateResult> {
  const started = await applyUpdate()
  if (!started.ok) return started

  let last: UpdateProgress | null = null
  let misses = 0
  for (let index = 0; index < 1200; index += 1) {
    await new Promise((resolve) => setTimeout(resolve, 1000))
    const progress = await fetchUpdateProgress()
    if (progress === null) {
      misses += 1
      if (misses >= 8) {
        const message = '已更新，正在重启…'
        onProgress({ running: true, stage: 'restart', percent: 100, message })
        return { ok: true, message, restart: true }
      }
      continue
    }
    misses = 0
    last = progress
    onProgress(progress)
    if (!progress.running) {
      return progress.result ?? { ok: false, message: progress.message || '更新失败' }
    }
  }
  return last?.result ?? { ok: false, message: '更新超时' }
}

/** How often the page asks for a new version while it is visible. */
export const UPDATE_POLL_MS = 30 * 60 * 1000
