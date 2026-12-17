/**
 * Host-side seam observation.
 *
 * ## What this is, and what it is not
 *
 * The composer half sees exactly one path: the draft. A message can still
 * carry sensitive data that never sat in the draft — a tool result, a file the
 * agent read, an earlier turn. This module watches the session event stream
 * and records **how many** sensitive items crossed each seam, never what they
 * were.
 *
 * It does not modify anything. Rewriting requests or tool results is what the
 * gateway plugins do (dsh-privacy-gateway, dsh-mask); glassbox's contribution
 * is visibility, so this layer is read-only by design. Nothing here can break
 * a session.
 *
 * ## Why a structural walk
 *
 * The event map is merge-extensible: `llm/stream` and `tools/result` payload
 * shapes belong to other packages and change between host versions. Rather
 * than pattern-match on field names, the scanner walks the payload and scans
 * every string leaf. That finds the text wherever the host put it, and a new
 * event shape needs no change here.
 *
 * ## Retention
 *
 * Summaries are capped per session and hold no text. When the host passes a
 * file path they are persisted there, so the data-flow view survives a restart;
 * without one the log is memory-only.
 */

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { textFingerprint } from '../client/detector/fingerprint.ts'
import { scanDraft } from '../client/detector/engine.ts'
import type { Category, DetectOptions } from '../client/detector/types.ts'

/**
 * What kind of step an observation is.
 *
 * `seam` is the coarse bucket the old view used; `kind` is what the workflow
 * timeline renders. The host names are preserved rather than mapped onto a
 * generic vocabulary, so a new event type is one line here.
 */
export type Seam = 'llm' | 'tool' | 'user'

/** The step kind a workflow row shows. */
export type StepKind =
  | 'user'
  | 'tool-call'
  | 'tool-result'
  | 'assistant'
  | 'context'
  | 'system'

/** One observed event: when, which seam, and how many items per category. */
export interface SeamObservation {
  readonly at: number
  readonly seam: Seam
  /** The workflow row's kind. */
  readonly kind: StepKind
  /** Tool name for `tool-call` / `tool-result` rows. */
  readonly tool?: string
  /** Whether the tool call failed (a `tool/result` that reports an error). */
  readonly error?: boolean
  readonly counts: Partial<Record<Category, number>>
  /** Total items in this observation. */
  readonly total: number
  /**
   * The turn this observation belongs to, counted by the host.
   *
   * The host sees `turn/start` even when that event carries no text, so it can
   * number turns exactly. The client falls back to its own heuristic only when
   * this is absent (an older host, or a replay from before the counter).
   */
  readonly turn?: number
  /**
   * A short hash of the scanned text (see {@link textFingerprint}).
   *
   * The client uses it to bind an observation to the message it came from: a
   * receipt records the fingerprint of the redacted draft it produced, so the
   * privacy view can say "this message was redacted, and here is what crossed
   * the wire around it". A hash is not the text — it cannot be reversed into
   * the value, and it is only ever compared, never displayed.
   */
  readonly fingerprint?: string
}

/** Upper bound of retained observations per session. */
export const SEAMS_MAX = 200

/** Longest string leaf worth scanning; longer payloads are blobs. */
const MAX_LEAF_CHARS = 256 * 1024

/** Deepest object nesting walked before giving up (cycles included). */
const MAX_DEPTH = 8

/** Every string leaf inside `value`, bounded in count, length and depth. */
export function stringLeaves(value: unknown, limit = 64): string[] {
  const out: string[] = []
  const seen = new Set<object>()
  const walk = (node: unknown, depth: number): void => {
    if (out.length >= limit || depth > MAX_DEPTH) return
    if (typeof node === 'string') {
      if (node.length > 0 && node.length <= MAX_LEAF_CHARS) out.push(node)
      return
    }
    if (Array.isArray(node)) {
      for (const item of node) walk(item, depth + 1)
      return
    }
    if (node === null || typeof node !== 'object') return
    if (seen.has(node)) return
    seen.add(node)
    for (const item of Object.values(node as Record<string, unknown>)) walk(item, depth + 1)
  }
  walk(value, 0)
  return out
}

/** The step kind for an event, or `undefined` when it carries no user text. */
export function kindOf(eventType: string): StepKind | undefined {
  switch (eventType) {
    case 'user/message':
      return 'user'
    case 'tool/call':
      return 'tool-call'
    case 'tool/result':
      return 'tool-result'
    case 'assistant/message':
    case 'assistant/chunk':
    case 'assistant/attempt':
      return 'assistant'
    case 'system/message':
      return 'system'
    case 'request/context':
    case 'request/header':
      return 'context'
    default:
      return undefined
  }
}

/**
 * How a session event maps onto a seam; `undefined` means "not a text seam".
 *
 * The names are the host's, taken from a real session log: assistant turns
 * emit `assistant/message` (the final text) and `assistant/chunk` (streaming
 * deltas), tool calls emit `tool/call` (the arguments, which can carry a
 * secret the model just read) and `tool/result` (the output). Anything else —
 * `step/*`, `turn/*`, `compaction/*` — is bookkeeping with no user text.
 */
export function seamOf(eventType: string): Seam | undefined {
  if (eventType === 'assistant/message' || eventType === 'assistant/chunk') return 'llm'
  if (eventType === 'assistant/attempt') return 'llm'
  if (eventType === 'tool/call' || eventType === 'tool/result') return 'tool'
  // The user's own turn is the seam the composer already guards; counting it
  // here too lets the view show "输入框漏了" when a send bypassed the bar.
  if (eventType === 'user/message') return 'user'
  return undefined
}

/**
 * Counts sensitive items in one event payload. Returns `null` when the event
 * is not a text seam or carries nothing sensitive — the caller then stores
 * nothing, which keeps the retained list small.
 */
/** Tool name from a tool event's payload, when the host included one. */
function toolNameOf(data: unknown): string | undefined {
  if (data === null || typeof data !== 'object') return undefined
  const record = data as Record<string, unknown>
  for (const key of ['tool', 'toolName', 'name']) {
    const value = record[key]
    if (typeof value === 'string' && value.length > 0 && value.length <= 80) return value
  }
  const call = record.call
  if (call !== null && typeof call === 'object') {
    const nested = (call as Record<string, unknown>).name
    if (typeof nested === 'string' && nested.length > 0 && nested.length <= 80) return nested
  }
  return undefined
}

/** Whether a tool result reports a failure. */
function errorOf(data: unknown): boolean {
  if (data === null || typeof data !== 'object') return false
  const record = data as Record<string, unknown>
  if (record.error !== undefined && record.error !== null && record.error !== false) return true
  if (record.ok === false || record.success === false) return true
  const status = record.status
  return typeof status === 'string' && /error|fail/i.test(status)
}

export function observeEvent(
  eventType: string,
  data: unknown,
  options: DetectOptions,
): Omit<SeamObservation, 'at'> | null {
  const seam = seamOf(eventType)
  if (seam === undefined) return null
  const kind = kindOf(eventType)
  if (kind === undefined) return null
  const leaves = stringLeaves(data)
  if (leaves.length === 0) return null
  const counts: Partial<Record<Category, number>> = {}
  let total = 0
  for (const leaf of leaves) {
    for (const hit of scanDraft(leaf, options)) {
      counts[hit.category] = (counts[hit.category] ?? 0) + 1
      total += 1
    }
  }
  if (total === 0) return null
  const tool = toolNameOf(data)
  return {
    seam,
    kind,
    ...(tool !== undefined ? { tool } : {}),
    ...(kind === 'tool-result' && errorOf(data) ? { error: true } : {}),
    counts,
    total,
    fingerprint: textFingerprint(leaves.join('\n')),
  }
}

/** The JSON file shape: one observation list per session id, plus titles. */
type PersistedSeams = Record<string, SeamObservation[]>

/** The persisted file also carries the session titles the host observed. */
interface PersistedFile {
  observations?: PersistedSeams
  titles?: Record<string, string>
}

/** Reads a persisted log, keeping only entries that look like observations. */
function loadPersisted(file: string): { observations: Map<string, SeamObservation[]>; titles: Map<string, string> } {
  const out = new Map<string, SeamObservation[]>()
  const titles = new Map<string, string>()
  try {
    const parsed = JSON.parse(readFileSync(file, 'utf8')) as unknown
    if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) return { observations: out, titles }
    const file_ = parsed as PersistedFile & Record<string, unknown>
    // v1 wrote the map directly; v2 wraps it with titles.
    const body = file_.observations !== undefined ? file_.observations : (parsed as PersistedSeams)
    for (const [sessionId, title] of Object.entries(file_.titles ?? {})) {
      if (typeof title === 'string' && title !== '') titles.set(sessionId, title)
    }
    for (const [sessionId, raw] of Object.entries(body as Record<string, unknown>)) {
      if (!Array.isArray(raw)) continue
      const list = raw.filter(
        (item): item is SeamObservation =>
          item !== null &&
          typeof item === 'object' &&
          typeof (item as SeamObservation).at === 'number' &&
          typeof (item as SeamObservation).seam === 'string' &&
          typeof (item as SeamObservation).total === 'number' &&
          (item as SeamObservation).counts !== null &&
          typeof (item as SeamObservation).counts === 'object',
      )
      if (list.length > 0) out.set(sessionId, list.slice(-SEAMS_MAX))
    }
  } catch {
    // Missing or corrupt file: start empty.
  }
  return { observations: out, titles }
}

/**
 * Bounded seam log keyed by an opaque session id.
 *
 * Observations hold counts, category names and a one-way fingerprint hash —
 * never text — so persisting them to disk is safe and lets the data flow
 * survive a host restart. Without `file` the log is memory-only (tests).
 */
export function createSeamLog(options: { file?: string } = {}) {
  const file = options.file
  const loaded = file === undefined
    ? { observations: new Map<string, SeamObservation[]>(), titles: new Map<string, string>() }
    : loadPersisted(file)
  const bySession = loaded.observations
  const titles = loaded.titles
  let saveTimer: ReturnType<typeof setTimeout> | undefined

  const save = (): void => {
    if (file === undefined) return
    try {
      const observations: PersistedSeams = {}
      for (const [sessionId, list] of bySession) observations[sessionId] = list
      const persisted: PersistedFile = { observations, titles: Object.fromEntries(titles) }
      mkdirSync(dirname(file), { recursive: true })
      writeFileSync(file, JSON.stringify(persisted))
    } catch {
      // A failed save must never break live observation.
    }
  }
  const scheduleSave = (): void => {
    if (file === undefined) return
    if (saveTimer !== undefined) clearTimeout(saveTimer)
    saveTimer = setTimeout(() => {
      saveTimer = undefined
      save()
    }, 250)
    saveTimer.unref?.()
  }

  return {
    record(sessionId: string, observation: SeamObservation): void {
      const list = bySession.get(sessionId) ?? []
      list.push(observation)
      if (list.length > SEAMS_MAX) list.splice(0, list.length - SEAMS_MAX)
      bySession.set(sessionId, list)
      scheduleSave()
    },
    list(sessionId: string): readonly SeamObservation[] {
      return bySession.get(sessionId) ?? []
    },
    clear(sessionId: string): void {
      bySession.delete(sessionId)
      scheduleSave()
    },
    /** Every session the log knows about, for the RPC's meta route. */
    sessions(): string[] {
      return [...bySession.keys()]
    },
    /** Remembers the host's summarised title for a session. */
    setTitle(sessionId: string, title: string): void {
      if (title === '' || titles.get(sessionId) === title) return
      titles.set(sessionId, title)
      scheduleSave()
    },
    title(sessionId: string): string | undefined {
      return titles.get(sessionId)
    },
    /** Session ids with their observation count, newest timestamp and title. */
    summary(): Array<{ session: string; count: number; lastAt: number; title?: string }> {
      return [...bySession.entries()]
        .map(([session, list]) => {
          const title = titles.get(session)
          return {
            session,
            count: list.length,
            lastAt: list.reduce((max, item) => (item.at > max ? item.at : max), 0),
            ...(title !== undefined ? { title } : {}),
          }
        })
        .sort((a, b) => b.lastAt - a.lastAt)
    },
  }
}

export type SeamLog = ReturnType<typeof createSeamLog>
