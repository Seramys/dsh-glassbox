/**
 * The update affordance, shared by the page header and the About tab.
 *
 * One hook owns the whole lifecycle — the periodic check, the manual check,
 * the install run and its live progress — so the header button and the About
 * panel can never disagree about whether an update is available or running.
 *
 * ## Details that matter (learned from DSHQ's rough edges)
 *
 * 1. **The progress must not flash.** Once an install starts the pill stays in
 *    its progress form until the page reloads; it never drops back to "更新"
 *    between the install finishing and the reload starting.
 * 2. **Progress survives the plugin being replaced.** `dsh plugin add` rewrites
 *    this plugin's own files, which remounts the client half; in-memory state
 *    would vanish mid-run and the pill would blink away. The run state is
 *    mirrored into localStorage and restored on mount.
 * 3. **The pill must not come back after an update.** The running bundle is
 *    still the old version until the reload, so the periodic check would keep
 *    answering `hasUpdate: true`. `updatedTo` (also persisted) suppresses
 *    exactly that version until a newer one appears.
 * 4. **The button only exists when there is something to install.** It is
 *    derived from `info`, which is cleared the moment an install succeeds.
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import type { Translator } from '../kit.ts'
import {
  checkUpdate,
  runUpdateWithProgress,
  UPDATE_POLL_MS,
  type UpdateInfo,
  type UpdateProgress,
} from '../store/update.ts'

/** Where the run stands, as the header and the About panel render it. */
export type UpdatePhase = 'idle' | 'checking' | 'running' | 'restarting'

export interface UpdateController {
  /** The newer version, when one exists and nothing is running. */
  readonly info: UpdateInfo | null
  /** Live install state; kept after success so 100% and the restart copy show. */
  readonly progress: UpdateProgress | null
  readonly phase: UpdatePhase
  /** True while a manual check is in flight. */
  readonly checking: boolean
  /** True from the first click until the page reloads. */
  readonly updating: boolean
  /** The last one-line outcome (check failure or install result). */
  readonly message: string | null
  check(): Promise<void>
  run(): Promise<void>
  readonly current: string | null
  readonly installKind: 'npm' | 'local' | null
}

/** How long the "restarting" pill stays up before the page reloads. */
const RESTART_MS = 4000
/** A run older than this is stale (the user closed the page mid-install). */
const RUN_TTL_MS = 10 * 60 * 1000

const UPDATED_KEY = 'dshgb.updatedTo.v1'
const RUN_KEY = 'dshgb.updateRun.v1'

interface StoredRun {
  latest: string
  phase: 'running' | 'restarting'
  stage: string
  percent: number
  message: string
  bytesPerSecond?: number
  at: number
}

function readStorage(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

function writeStorage(key: string, value: string | null): void {
  try {
    if (value === null) localStorage.removeItem(key)
    else localStorage.setItem(key, value)
  } catch {
    // Private mode: the in-memory state still covers this page's lifetime.
  }
}

function readRun(): StoredRun | null {
  const raw = readStorage(RUN_KEY)
  if (raw === null) return null
  try {
    const parsed = JSON.parse(raw) as Partial<StoredRun>
    if (typeof parsed.latest !== 'string' || typeof parsed.percent !== 'number') return null
    if (typeof parsed.at !== 'number' || Date.now() - parsed.at > RUN_TTL_MS) return null
    if (parsed.phase !== 'running' && parsed.phase !== 'restarting') return null
    return {
      latest: parsed.latest,
      phase: parsed.phase,
      stage: typeof parsed.stage === 'string' ? parsed.stage : 'install',
      percent: parsed.percent,
      message: typeof parsed.message === 'string' ? parsed.message : '',
      ...(typeof parsed.bytesPerSecond === 'number' ? { bytesPerSecond: parsed.bytesPerSecond } : {}),
      at: parsed.at,
    }
  } catch {
    return null
  }
}

function writeRun(run: StoredRun | null): void {
  writeStorage(RUN_KEY, run === null ? null : JSON.stringify(run))
}

export function useUpdateController(t: Translator): UpdateController {
  const [info, setInfo] = useState<UpdateInfo | null>(null)
  const [progress, setProgress] = useState<UpdateProgress | null>(() => {
    const run = readRun()
    if (run === null) return null
    return { running: true, stage: run.stage, percent: run.percent, message: run.message, ...(run.bytesPerSecond !== undefined ? { bytesPerSecond: run.bytesPerSecond } : {}) }
  })
  const [phase, setPhase] = useState<UpdatePhase>(() => {
    const run = readRun()
    return run === null ? 'idle' : run.phase
  })
  const [message, setMessage] = useState<string | null>(() => {
    // A run that finished restarting before the reload: say so once.
    const run = readRun()
    if (run !== null && run.phase === 'restarting' && readStorage(UPDATED_KEY) === run.latest) {
      return t('update.done').replace('{latest}', run.latest)
    }
    return null
  })
  const [current, setCurrent] = useState<string | null>(null)
  const [installKind, setInstallKind] = useState<'npm' | 'local' | null>(null)
  const updatedTo = useRef<string | null>(readStorage(UPDATED_KEY))
  const running = useRef(false)

  // A restored run that had already reached "restarting" is finished: drop the
  // stored marker so a later failure cannot resurrect it.
  useEffect(() => {
    const run = readRun()
    if (run !== null && run.phase === 'restarting' && updatedTo.current === run.latest) writeRun(null)
  }, [])

  useEffect(() => {
    let cancelled = false
    let retry: number | undefined
    const check = async (): Promise<void> => {
      if (document.visibilityState === 'hidden') return
      const result = await checkUpdate()
      if (cancelled) return
      if (result.info !== null) {
        setCurrent(result.info.current)
        setInstallKind(result.info.installKind)
        const suppressed = updatedTo.current !== null && result.info.latest === updatedTo.current
        setInfo(result.info.hasUpdate && !suppressed ? result.info : null)
      }
      if (result.info?.pending === true) retry = window.setTimeout(() => void check(), 3000)
    }
    void check()
    const timer = window.setInterval(() => void check(), UPDATE_POLL_MS)
    const onVisible = (): void => {
      if (document.visibilityState === 'visible') void check()
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      cancelled = true
      if (retry !== undefined) window.clearTimeout(retry)
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [])

  const check = useCallback(async (): Promise<void> => {
    setPhase('checking')
    setMessage(null)
    const result = await checkUpdate(true)
    setPhase('idle')
    if (result.info !== null) {
      setCurrent(result.info.current)
      setInstallKind(result.info.installKind)
      const suppressed = updatedTo.current !== null && result.info.latest === updatedTo.current
      setInfo(result.info.hasUpdate && !suppressed ? result.info : null)
    }
    if (result.info === null) {
      setMessage(`${t('update.failed')}${result.failure?.message ?? ''}`)
      return
    }
    if (result.info.reason !== undefined) {
      setMessage(`${t('update.failed')}${result.info.reason}`)
      return
    }
    if (result.info.hasUpdate && updatedTo.current !== result.info.latest) {
      setMessage(t('update.available').replace('{latest}', result.info.latest).replace('{current}', result.info.current))
      return
    }
    // The version on disk may be the one just installed; report that, not the
    // running bundle's number.
    const shown = updatedTo.current ?? result.info.current
    setMessage(t('update.current').replace('{current}', shown))
  }, [t])

  const run = useCallback(async (): Promise<void> => {
    if (running.current) return
    running.current = true
    setPhase('running')
    setMessage(null)
    const latest = info?.latest ?? ''
    // 2% so the pill switches to its progress form on the very first frame.
    const start: UpdateProgress = { running: true, stage: 'prepare', percent: 2, message: t('update.preparing') }
    setProgress(start)
    writeRun({ latest, phase: 'running', stage: start.stage, percent: start.percent, message: start.message, at: Date.now() })

    const result = await runUpdateWithProgress((next) => {
      setProgress(next)
      // Mirror every tick so a remount mid-run resumes where it was.
      writeRun({
        latest,
        phase: next.stage === 'restart' ? 'restarting' : 'running',
        stage: next.stage,
        percent: next.percent,
        message: next.message,
        ...(next.bytesPerSecond !== undefined ? { bytesPerSecond: next.bytesPerSecond } : {}),
        at: Date.now(),
      })
    })

    if (result.ok) {
      if (latest !== '') {
        updatedTo.current = latest
        writeStorage(UPDATED_KEY, latest)
      }
      // The button is gone the moment the install succeeds: there is nothing
      // left to install, and the running bundle's version is stale by design.
      setInfo(null)
      setCurrent(updatedTo.current ?? current)
      setPhase('restarting')
      // Hold 100% and the restart copy on screen; the reload replaces the page.
      const done: UpdateProgress = { running: true, stage: 'restart', percent: 100, message: t('update.restarting') }
      setProgress(done)
      writeRun({ latest, phase: 'restarting', stage: 'restart', percent: 100, message: done.message, at: Date.now() })
      setMessage(t('update.done').replace('{latest}', latest))
      window.setTimeout(() => window.location.reload(), RESTART_MS)
      return
    }

    // A failed run must leave the button in place for a retry.
    writeRun(null)
    setMessage(result.message)
    setPhase('idle')
    setProgress(null)
    running.current = false
  }, [current, info, t])

  return {
    info,
    progress,
    phase,
    checking: phase === 'checking',
    updating: phase === 'running' || phase === 'restarting',
    message,
    check,
    run,
    current,
    installKind,
  }
}
