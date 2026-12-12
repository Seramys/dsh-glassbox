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
 * Summaries live in memory only, capped per session, and hold no text. A host
 * restart forgets them; the client's privacy view merges what is still there.
 */

import { scanDraft } from '../client/detector/engine.ts'
import type { Category, DetectOptions } from '../client/detector/types.ts'

/** Which seam an observation came from. */
export type Seam = 'llm' | 'tool' | 'user'

/** One observed event: when, which seam, and how many items per category. */
export interface SeamObservation {
  readonly at: number
  readonly seam: Seam
  readonly counts: Partial<Record<Category, number>>
  /** Total items in this observation. */
  readonly total: number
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
export function observeEvent(
  eventType: string,
  data: unknown,
  options: DetectOptions,
): Omit<SeamObservation, 'at'> | null {
  const seam = seamOf(eventType)
  if (seam === undefined) return null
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
  return total === 0 ? null : { seam, counts, total }
}

/** Bounded, in-memory seam log keyed by an opaque session id. */
export function createSeamLog() {
  const bySession = new Map<string, SeamObservation[]>()
  return {
    record(sessionId: string, observation: SeamObservation): void {
      const list = bySession.get(sessionId) ?? []
      list.push(observation)
      if (list.length > SEAMS_MAX) list.splice(0, list.length - SEAMS_MAX)
      bySession.set(sessionId, list)
    },
    list(sessionId: string): readonly SeamObservation[] {
      return bySession.get(sessionId) ?? []
    },
    clear(sessionId: string): void {
      bySession.delete(sessionId)
    },
    /** Every session the log knows about, for the RPC's meta route. */
    sessions(): string[] {
      return [...bySession.keys()]
    },
  }
}

export type SeamLog = ReturnType<typeof createSeamLog>
