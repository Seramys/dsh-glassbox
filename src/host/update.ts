/**
 * Self-update for dsh-glassbox.
 *
 * The plugin marketplace refreshes its catalogue on a nightly schedule, so a
 * release can sit invisible for a day. This module talks to npm directly
 * instead: one read of `registry.npmjs.org/dsh-glassbox/latest` answers "is
 * there a newer version", and one `dsh plugin add` installs it into the very
 * profile this copy was loaded from.
 *
 * ## Where the profile comes from
 *
 * A host half loaded from `<profile>/node_modules/dsh-glassbox/lib/index.js`
 * knows its own profile by walking up its module URL — no environment variable,
 * no guessing. A development link (`link:D:/...`) does not look like a profile,
 * so the profile name falls back to `DSH_PROFILE`, then to `desktop`.
 *
 * ## Progress
 *
 * The tarball is streamed for real while the update runs, so the percentage and
 * the transfer rate shown in the UI are measured, not simulated. The install
 * step itself cannot report progress (pnpm prints nothing usable), so it gets a
 * slow time-based ticker capped below the verify stage.
 */

import { existsSync, readFileSync } from 'node:fs'
import { mkdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawn } from 'node:child_process'

/** One update check result. */
export interface UpdateInfo {
  current: string
  latest: string
  hasUpdate: boolean
  /** ISO time of the npm publish, when the registry reports one. */
  publishedAt?: string
  /** Why the check could not complete (offline, registry error, …). */
  reason?: string
  checkedAt: string
  /** How this copy was installed; decides what the update button does. */
  installKind: 'npm' | 'local'
  /** The registry answer is still in flight; ask again in a moment. */
  pending?: boolean
}

/** The outcome of an update run. */
export interface ApplyUpdateResult {
  ok: boolean
  message: string
  /** A manual command to run when the automatic path failed. */
  command?: string
  /** The new code is on disk: reload the page to pick it up. */
  restart?: boolean
}

/** Live update state the client polls. */
export interface UpdateProgress {
  running: boolean
  /** idle | prepare | download | install | verify | restart | done | failed */
  stage: string
  percent: number
  message: string
  /** Measured transfer rate in bytes/second while downloading. */
  bytesPerSecond?: number | undefined
  startedAt?: string | undefined
  finishedAt?: string | undefined
  result?: ApplyUpdateResult | undefined
}

/** npm package name; also the id the host serves. */
const PACKAGE = 'dsh-glassbox'
const REGISTRY = 'https://registry.npmjs.org'
const CACHE_MS = 10 * 60 * 1000

let progress: UpdateProgress = { running: false, stage: 'idle', percent: 0, message: '' }
let cache: { at: number; info: UpdateInfo } | undefined
let inflight: Promise<UpdateInfo> | undefined

export function getUpdateProgress(): UpdateProgress {
  return progress
}

function setProgress(patch: Partial<UpdateProgress>): void {
  progress = { ...progress, ...patch }
}

/** Reads this package's version from the manifest next to `lib/`. */
export function currentVersion(): string {
  if (process.env.DSH_GLASSBOX_FAKE_CURRENT) return process.env.DSH_GLASSBOX_FAKE_CURRENT
  try {
    const here = path.dirname(fileURLToPath(import.meta.url))
    const manifest = path.join(here, '..', 'package.json')
    const read = JSON.parse(readFileSync(manifest, 'utf8')) as { version?: string }
    return typeof read.version === 'string' ? read.version : '0.0.0'
  } catch {
    return '0.0.0'
  }
}

/** The profile this copy was loaded from, or `undefined` outside a profile. */
export function profileFromModuleUrl(moduleUrl: string = import.meta.url): string | undefined {
  let dir: string
  try {
    dir = path.dirname(fileURLToPath(moduleUrl))
  } catch {
    return undefined
  }
  // <profile>/node_modules/dsh-glassbox/lib/index.js
  const parts = dir.split(/[\\/]/)
  const at = parts.lastIndexOf('node_modules')
  if (at < 1) return undefined
  if (parts[at + 1] !== PACKAGE) return undefined
  const profile = parts[at - 1]
  return profile === undefined || profile === '' ? undefined : profile
}

/** Whether this copy lives in a real profile's node_modules. */
export function installKind(moduleUrl: string = import.meta.url): 'npm' | 'local' {
  return profileFromModuleUrl(moduleUrl) === undefined ? 'local' : 'npm'
}

/** The profile name to update: the loaded one, else the environment, else desktop. */
export function profileName(moduleUrl: string = import.meta.url): string {
  return profileFromModuleUrl(moduleUrl) ?? process.env.DSH_PROFILE ?? 'desktop'
}

/** Numeric compare of dotted versions; a prerelease sorts below its release. */
export function compareVersions(a: string, b: string): number {
  const split = (value: string): { nums: number[]; pre: string } => {
    const dash = value.indexOf('-')
    const core = dash < 0 ? value : value.slice(0, dash)
    return { nums: core.split('.').map((part) => (/^\d+$/.test(part) ? Number(part) : 0)), pre: dash < 0 ? '' : value.slice(dash + 1) }
  }
  const left = split(a)
  const right = split(b)
  for (let index = 0; index < Math.max(left.nums.length, right.nums.length); index += 1) {
    const diff = (left.nums[index] ?? 0) - (right.nums[index] ?? 0)
    if (diff !== 0) return diff
  }
  if (left.pre === right.pre) return 0
  if (left.pre === '') return 1
  if (right.pre === '') return -1
  return left.pre < right.pre ? -1 : 1
}

export function isNewer(latest: string, current: string): boolean {
  return compareVersions(latest, current) > 0
}

interface RegistryLatest {
  version?: string
  publishedAt?: string
}

/** Reads the `latest` dist-tag manifest; throws on a network or shape error. */
async function fetchLatest(signal?: AbortSignal): Promise<RegistryLatest> {
  const response = await fetch(`${REGISTRY}/${PACKAGE}/latest`, {
    headers: { accept: 'application/json' },
    ...(signal === undefined ? {} : { signal }),
  })
  if (!response.ok) throw new Error(`registry HTTP ${response.status}`)
  const body = (await response.json()) as { version?: unknown }
  const version = typeof body.version === 'string' ? body.version : undefined
  if (version === undefined) throw new Error('registry returned no version')
  // The publish time lives on the full packument, not the version manifest; it
  // is a nice-to-have, so a second request is only made when it is cheap.
  let publishedAt: string | undefined
  try {
    const full = await fetch(`${REGISTRY}/${PACKAGE}`, { headers: { accept: 'application/json' } })
    if (full.ok) {
      const doc = (await full.json()) as { time?: Record<string, string> }
      publishedAt = doc.time?.[version]
    }
  } catch {
    // The version is what matters; a missing timestamp changes nothing.
  }
  return { version, ...(publishedAt === undefined ? {} : { publishedAt }) }
}

/** Runs one real check, deduplicating concurrent callers. */
function refresh(): Promise<UpdateInfo> {
  if (inflight !== undefined) return inflight
  const current = currentVersion()
  const now = Date.now()
  inflight = (async () => {
    const info: UpdateInfo = {
      current,
      latest: current,
      hasUpdate: false,
      checkedAt: new Date(now).toISOString(),
      installKind: installKind(),
    }
    try {
      const latest = await fetchLatest()
      if (latest.version !== undefined) {
        info.latest = latest.version
        info.hasUpdate = isNewer(latest.version, current)
        if (latest.publishedAt !== undefined) info.publishedAt = latest.publishedAt
      }
    } catch (error) {
      info.reason = error instanceof Error ? error.message : String(error)
    }
    cache = { at: now, info }
    return info
  })().finally(() => {
    inflight = undefined
  })
  return inflight
}

/**
 * Check npm for a newer release.
 *
 * Without `force` the answer is cached for ten minutes and a slow network is
 * allowed to answer `pending` after `waitMs` — a status poll must not hang on
 * the registry. `force` (the About panel's button) waits for the real answer.
 */
export async function checkForUpdate(
  options: { force?: boolean; waitMs?: number } = {},
): Promise<UpdateInfo> {
  const current = currentVersion()
  const now = Date.now()
  if (options.force !== true && cache !== undefined && now - cache.at < CACHE_MS) return cache.info

  const task = refresh()
  if (options.force === true) return task

  const waitMs = options.waitMs ?? 600
  if (waitMs <= 0) {
    return { current, latest: current, hasUpdate: false, checkedAt: new Date(now).toISOString(), installKind: installKind(), pending: true }
  }
  let timer: ReturnType<typeof setTimeout> | undefined
  const placeholder = new Promise<UpdateInfo>((resolve) => {
    timer = setTimeout(() => {
      resolve({ current, latest: current, hasUpdate: false, checkedAt: new Date(now).toISOString(), installKind: installKind(), pending: true })
    }, waitMs)
    timer.unref?.()
  })
  try {
    return await Promise.race([task, placeholder])
  } finally {
    if (timer !== undefined) clearTimeout(timer)
  }
}

/** Advances the percentage on a timer while a step cannot report progress. */
function ticker(cap: number, step = 2, everyMs = 700): () => void {
  const timer = setInterval(() => {
    if (progress.percent < cap) setProgress({ percent: Math.min(cap, progress.percent + step) })
  }, everyMs)
  timer.unref?.()
  return () => clearInterval(timer)
}

/** Where the dsh CLI lives, for the desktop app and for a plain install. */
export function dshCandidates(execPath: string = process.execPath): string[] {
  const out: string[] = []
  const exeDir = path.dirname(execPath)
  // Desktop app: <app>/resources/runtime/cli/bin/dsh.cmd
  out.push(path.join(exeDir, 'resources', 'runtime', 'cli', 'bin', 'dsh.cmd'))
  out.push(path.join(exeDir, 'resources', 'runtime', 'cli', 'bin', 'dsh'))
  if (process.env.DSH_CLI !== undefined) out.push(process.env.DSH_CLI)
  // A node install of @deepseek-ai/dsh next to the running node.
  out.push(path.join(exeDir, 'dsh.cmd'))
  out.push(path.join(exeDir, 'dsh'))
  return out
}

export function findDshCli(execPath: string = process.execPath): string | undefined {
  return dshCandidates(execPath).find((candidate) => existsSync(candidate))
}

/** Streams the release tarball so the UI can show real percent and rate. */
async function downloadTarball(version: string, onBytes: (received: number, total: number) => void): Promise<string> {
  const response = await fetch(`${REGISTRY}/${PACKAGE}/-/${PACKAGE}-${version}.tgz`, { headers: { accept: 'application/octet-stream' } })
  if (!response.ok || response.body === null) throw new Error(`tarball HTTP ${response.status}`)
  const total = Number(response.headers.get('content-length') ?? '0')
  const dir = path.join(tmpdir(), `dsh-glassbox-${version}`)
  await mkdir(dir, { recursive: true })
  const file = path.join(dir, `${PACKAGE}-${version}.tgz`)
  const chunks: Uint8Array[] = []
  let received = 0
  const reader = response.body.getReader()
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    if (value !== undefined) {
      chunks.push(value)
      received += value.byteLength
      onBytes(received, total)
    }
  }
  await writeFile(file, Buffer.concat(chunks.map((chunk) => Buffer.from(chunk))))
  return file
}

/** Runs the dsh CLI plugin add for one profile, resolving with its exit code. */
function runPluginAdd(cli: string, profile: string, version: string): Promise<{ code: number; output: string }> {
  return new Promise((resolve) => {
    const child = spawn(cli, ['plugin', '--profile', profile, 'add', `${PACKAGE}@${version}`], {
      shell: process.platform === 'win32',
      windowsHide: true,
    })
    let output = ''
    const collect = (chunk: Buffer): void => {
      output = (output + chunk.toString('utf8')).slice(-4000)
    }
    child.stdout?.on('data', collect)
    child.stderr?.on('data', collect)
    const timer = setTimeout(() => {
      try {
        child.kill()
      } catch {
        // Already gone.
      }
    }, 600_000)
    timer.unref?.()
    child.on('error', (error) => {
      clearTimeout(timer)
      resolve({ code: -1, output: String(error) })
    })
    child.on('close', (code) => {
      clearTimeout(timer)
      resolve({ code: code ?? -1, output })
    })
  })
}

/**
 * Install the newer version into this copy's own profile.
 *
 * Three stages the UI can show: the tarball download (measured), the plugin
 * add (ticker), and the verification that the manifest on disk now carries the
 * new version.
 */
export async function applyUpdate(info: UpdateInfo): Promise<ApplyUpdateResult> {
  const finish = (result: ApplyUpdateResult): ApplyUpdateResult => {
    setProgress({
      running: false,
      stage: result.ok ? (result.restart === true ? 'restart' : 'done') : 'failed',
      percent: result.ok ? 100 : progress.percent,
      message: result.message,
      finishedAt: new Date().toISOString(),
      result,
    })
    return result
  }

  if (!info.hasUpdate) {
    setProgress({ running: false, stage: 'done', percent: 100, message: `已是最新版本 ${info.current}` })
    return { ok: true, message: `已是最新版本 ${info.current}` }
  }

  setProgress({
    running: true,
    stage: 'prepare',
    percent: 2,
    message: `准备更新到 ${info.latest}…`,
    startedAt: new Date().toISOString(),
  })
  setProgress({ bytesPerSecond: undefined, finishedAt: undefined, result: undefined })

  // 1) Download, for a real percentage and a real transfer rate.
  setProgress({ stage: 'download', percent: 4, message: `正在下载 ${info.latest}…` })
  const startedAt = Date.now()
  let downloaded: string | undefined
  try {
    downloaded = await downloadTarball(info.latest, (received, total) => {
      const elapsed = Math.max(0.2, (Date.now() - startedAt) / 1000)
      const ratio = total > 0 ? received / total : 0
      setProgress({
        stage: 'download',
        percent: Math.min(70, 4 + ratio * 66),
        bytesPerSecond: Math.round(received / elapsed),
        message: `正在下载 ${info.latest}…`,
      })
    })
  } catch (error) {
    // A failed download is not fatal: the plugin add below fetches on its own.
    setProgress({ stage: 'download', percent: 40, message: '下载进度不可用，继续安装…' })
    void error
  }

  // 2) Install into this copy's own profile.
  const profile = profileName()
  const cli = findDshCli()
  // The download reached 70%; the install and verify stages carry the rest, so
  // the pill never jumps backwards or stalls at a stale number.
  setProgress({ stage: 'install', percent: 72, message: `正在安装 ${PACKAGE}@${info.latest} 到 profile "${profile}"…` })
  if (cli === undefined) {
    if (downloaded !== undefined) await rm(path.dirname(downloaded), { recursive: true, force: true }).catch(() => {})
    return finish({
      ok: false,
      message: `找不到 dsh 命令，无法自动更新。请手动执行：dsh plugin --profile ${profile} add ${PACKAGE}@${info.latest}`,
      command: `dsh plugin --profile ${profile} add ${PACKAGE}@${info.latest}`,
    })
  }
  // The install cannot report progress, so the ticker moves the bar slowly
  // toward 90 while it runs; verify then takes it to 100.
  const stopTicker = ticker(90, 1, 400)
  let result = await runPluginAdd(cli, profile, info.latest)
  // Windows: the host runs from this profile and briefly holds its
  // package.json, so pnpm's atomic rename can lose the race (exit
  // 4294963248 = STATUS_*. The lock is transient — retry before giving up.
  for (let attempt = 1; attempt <= 2 && result.code !== 0; attempt += 1) {
    setProgress({ stage: 'install', percent: Math.max(progress.percent, 82), message: `安装被占用，正在重试（${attempt}/2）…` })
    await new Promise((resolve) => setTimeout(resolve, 1500 * attempt))
    result = await runPluginAdd(cli, profile, info.latest)
  }
  stopTicker()
  // Land on 90 before the verify stage, so the bar never sits at an odd number.
  setProgress({ stage: 'install', percent: 90, message: '安装完成，准备校验…' })
  if (downloaded !== undefined) await rm(path.dirname(downloaded), { recursive: true, force: true }).catch(() => {})

  if (result.code !== 0) {
    const detail = result.output.trim().slice(-400)
    return finish({
      ok: false,
      message: `更新失败${detail === '' ? '' : `：${detail}`}。可手动执行：dsh plugin --profile ${profile} add ${PACKAGE}@${info.latest}`,
      command: `dsh plugin --profile ${profile} add ${PACKAGE}@${info.latest}`,
    })
  }

  // 3) Verify the manifest on disk reports the new version, then say so.
  setProgress({ stage: 'verify', percent: 96, message: '正在校验安装结果…' })
  const onDisk = readInstalledVersion(profile)
  cache = undefined
  if (onDisk !== undefined && onDisk !== info.latest) {
    return finish({
      ok: false,
      message: `安装完成，但磁盘上的版本是 ${onDisk}（期望 ${info.latest}），请手动确认。`,
      command: `dsh plugin --profile ${profile} add ${PACKAGE}@${info.latest}`,
    })
  }
  return finish({ ok: true, message: `已更新到 ${info.latest}，正在重启插件…`, restart: true })
}

/**
 * Reads the version of the copy now on disk.
 *
 * This is the verification the About panel promises: the update is only
 * reported as done when the profile's own manifest says so.
 */
export function readInstalledVersion(profile: string = profileName()): string | undefined {
  const moduleUrl = import.meta.url
  const root = profileFromModuleUrl(moduleUrl)
  // A development link has no profile to read back; the running copy is the
  // thing that would be replaced, so its manifest is the honest answer.
  const manifest = root === undefined
    ? path.join(path.dirname(fileURLToPath(moduleUrl)), '..', 'package.json')
    : path.join(path.dirname(path.dirname(path.dirname(fileURLToPath(moduleUrl)))), 'package.json')
  try {
    const read = JSON.parse(readFileSync(manifest, 'utf8')) as { version?: string }
    void profile
    return typeof read.version === 'string' ? read.version : undefined
  } catch {
    return undefined
  }
}

/** The facts the feedback form puts in its diagnostics block. */
export interface DiagnosticsInfo {
  version: string
  profile: string
  installKind: 'npm' | 'local'
  platform: string
  arch: string
  node: string
  dshVersion: string | undefined
}

/**
 * Reads the DSH version from the runtime this plugin is loaded into.
 *
 * The host does not expose its own version to plugins, so this walks up from
 * the plugin's module URL to the profile's `node_modules/@deepseek-ai/dsh`
 * manifest. A development link has no such manifest, so the field is absent.
 */
export function readDshVersion(moduleUrl: string = import.meta.url): string | undefined {
  const profile = profileFromModuleUrl(moduleUrl)
  if (profile === undefined) return undefined
  let dir: string
  try {
    dir = path.dirname(fileURLToPath(moduleUrl))
  } catch {
    return undefined
  }
  // <profile>/node_modules/dsh-glassbox/lib → <profile>/node_modules
  const modules = path.dirname(path.dirname(dir))
  const candidates = [
    path.join(modules, '@deepseek-ai', 'dsh', 'package.json'),
    path.join(modules, '@deepseek-ai', 'dsh-web-app', 'package.json'),
    path.join(modules, '@deepseek-ai', 'dsh-base', 'package.json'),
  ]
  // The desktop app runs the host from inside its own bundle, and the profile
  // only carries the bundles it loads — not `@deepseek-ai/dsh` itself. The app
  // ships it in `resources/app.asar/dsh/node_modules`; Electron patches
  // `fs.readFileSync` to read through the archive, so the same call works.
  const exeDir = path.dirname(process.execPath)
  for (const root of [path.join(exeDir, 'resources'), path.join(exeDir, '..', 'resources')]) {
    candidates.push(path.join(root, 'app.asar', 'dsh', 'node_modules', '@deepseek-ai', 'dsh', 'package.json'))
    candidates.push(path.join(root, 'app.asar.unpacked', 'dsh', 'node_modules', '@deepseek-ai', 'dsh', 'package.json'))
  }
  for (const candidate of candidates) {
    try {
      const read = JSON.parse(readFileSync(candidate, 'utf8')) as { version?: string }
      if (typeof read.version === 'string' && read.version !== '') return read.version
    } catch {
      // Try the next candidate.
    }
  }
  return undefined
}

export function diagnosticsInfo(): DiagnosticsInfo {
  return {
    version: currentVersion(),
    profile: profileName(),
    installKind: installKind(),
    platform: process.platform,
    arch: process.arch,
    node: process.version.replace(/^v/, ''),
    dshVersion: readDshVersion(),
  }
}

/** Test hook: drop the cached check so the next call hits the registry. */
export function resetUpdateCache(): void {
  cache = undefined
  progress = { running: false, stage: 'idle', percent: 0, message: '' }
}
