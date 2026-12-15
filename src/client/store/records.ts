import type { Category } from '../detector/types.ts'

/** One redacted value group as persisted in a record: masked preview only, never the raw value. */
export interface RedactionItemRecord {
  category: Category
  ruleId: string
  count: number
  previews: string[]
  placeholder: string
}

/** A masked-redaction record: what was replaced/copied in one draft action. */
export interface RedactionRecord {
  id: string
  at: number
  session: string
  items: RedactionItemRecord[]
  via: 'replace' | 'copy'
  undone?: boolean
  /**
   * Fingerprint of the redacted draft this action produced, when known.
   *
   * The host fingerprints the text it sees at a seam; a record carrying the
   * same value is the redaction that produced that text. Only a hash — the
   * record's own discipline (masked values only) is unchanged.
   */
  fingerprint?: string
}

/** localStorage key the records array lives under. */
export const RECORDS_KEY = 'dshgb.records.v1'

/** Per-session cap on kept records; older ones are evicted on append. */
const MAX_RECORDS_PER_SESSION = 200
/** Cap on distinct sessions kept, evicting by the oldest most-recent record. */
const MAX_SESSIONS = 30

/** Shape of the storage the store degrades gracefully around. */
type RecordStorage = Pick<Storage, 'getItem' | 'setItem'>

export type RecordStore = ReturnType<typeof createRecordStore>

/** A record paired with its append index, which breaks timestamp ties. */
interface Slot {
  rec: RedactionRecord
  index: number
}

/**
 * djb2 (initial 5381) over UTF-16 code units, unsigned, base36. Hashes a
 * session id so raw session identifiers never reach localStorage.
 */
export function hashSessionId(id: string): string {
  let h = 5381
  for (let i = 0; i < id.length; i++) {
    h = (h * 33 + id.charCodeAt(i)) >>> 0
  }
  return h.toString(36)
}

/** Orders by `at` descending, most recently appended first on ties. */
function compareSlotsNewestFirst(a: Slot, b: Slot): number {
  if (a.rec.at !== b.rec.at) return b.rec.at - a.rec.at
  return b.index - a.index
}

/** Copies an item with exactly the five schema fields, dropping anything else. */
function normalizeItem(item: RedactionItemRecord): RedactionItemRecord {
  return {
    category: item.category,
    ruleId: item.ruleId,
    count: item.count,
    previews: [...item.previews],
    placeholder: item.placeholder,
  }
}

/** Deep-enough copy so callers can never mutate stored records. */
function cloneRecord(rec: RedactionRecord): RedactionRecord {
  const copy: RedactionRecord = {
    id: rec.id,
    at: rec.at,
    session: rec.session,
    items: rec.items.map(normalizeItem),
    via: rec.via,
  }
  if (rec.undone === true) copy.undone = true
  if (rec.fingerprint !== undefined) copy.fingerprint = rec.fingerprint
  return copy
}

/** Stable session id when the platform lacks crypto.randomUUID. */
function defaultId(): string {
  const randomUUID = globalThis.crypto?.randomUUID
  if (typeof randomUUID === 'function') return randomUUID.call(globalThis.crypto)
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`
}

/** Parses the stored array, skipping anything malformed; failures yield []. */
function loadRecords(storage: RecordStorage | null): RedactionRecord[] {
  if (storage === null) return []
  let raw: string | null
  try {
    raw = storage.getItem(RECORDS_KEY)
  } catch {
    return []
  }
  if (raw === null) return []
  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    return []
  }
  if (!Array.isArray(parsed)) return []
  const records: RedactionRecord[] = []
  for (const entry of parsed) {
    if (entry === null || typeof entry !== 'object') continue
    const r = entry as Record<string, unknown>
    if (typeof r.id !== 'string' || typeof r.at !== 'number' || typeof r.session !== 'string' || !Array.isArray(r.items)) continue
    if (r.via !== 'replace' && r.via !== 'copy') continue
    const items: RedactionItemRecord[] = []
    for (const rawItem of r.items) {
      if (rawItem === null || typeof rawItem !== 'object') continue
      const item = rawItem as Record<string, unknown>
      if (typeof item.category !== 'string' || typeof item.ruleId !== 'string' || typeof item.count !== 'number' || typeof item.placeholder !== 'string') continue
      if (!Array.isArray(item.previews)) continue
      const previews = item.previews.filter((p): p is string => typeof p === 'string')
      items.push({ category: item.category as Category, ruleId: item.ruleId, count: item.count, previews, placeholder: item.placeholder })
    }
    const rec: RedactionRecord = { id: r.id, at: r.at, session: r.session, items, via: r.via }
    if (r.undone === true) rec.undone = true
    records.push(rec)
  }
  return records
}

/** Writes the plain records array; write failures degrade to in-memory records. */
function persistRecords(storage: RecordStorage | null, records: RedactionRecord[]): void {
  if (storage === null) return
  try {
    storage.setItem(RECORDS_KEY, JSON.stringify(records))
  } catch {
    // Ignore: records keep working in memory.
  }
}

/**
 * Keeps the latest MAX_RECORDS_PER_SESSION records per session and at most
 * MAX_SESSIONS sessions, ranked by each session's most recent record.
 * Append order (array order) is preserved in the result.
 */
function pruneRecords(records: RedactionRecord[]): RedactionRecord[] {
  if (records.length === 0) return records
  const bySession = new Map<string, Slot[]>()
  records.forEach((rec, index) => {
    const slot: Slot = { rec, index }
    const list = bySession.get(rec.session)
    if (list === undefined) bySession.set(rec.session, [slot])
    else list.push(slot)
  })
  const sessions = [...bySession.values()].map((list) => ({
    list,
    newest: list.reduce((a, b) => (compareSlotsNewestFirst(b, a) < 0 ? b : a)),
  }))
  sessions.sort((a, b) => compareSlotsNewestFirst(a.newest, b.newest))
  const kept: Slot[] = []
  for (const session of sessions.slice(0, MAX_SESSIONS)) {
    const newestFirst = [...session.list].sort(compareSlotsNewestFirst)
    kept.push(...newestFirst.slice(0, MAX_RECORDS_PER_SESSION))
  }
  if (kept.length === records.length) return records
  kept.sort((a, b) => a.index - b.index)
  return kept.map((slot) => slot.rec)
}

/**
 * localStorage-backed masked-redaction record store. Storage is optional and
 * every access is failure-tolerant: null storage or a throwing getItem/setItem
 * degrades to in-memory behavior without throwing. Items are normalized to
 * exactly the schema fields on append, so raw values are never persisted, and
 * only RECORDS_KEY is ever written.
 */
export function createRecordStore(
  storage: Pick<Storage, 'getItem' | 'setItem'> | null,
  options?: { now?: () => number; id?: () => string },
): {
  append(record: Omit<RedactionRecord, 'id' | 'at'>): RedactionRecord
  list(session: string): RedactionRecord[]
  /** Every kept record, newest first. Callers filter `undone`. */
  listAll(): RedactionRecord[]
  markUndone(id: string): void
  clear(): void
  /** Number of records currently kept (after load and per-session pruning). */
  count(): number
} {
  const now = options?.now ?? (() => Date.now())
  const newId = options?.id ?? defaultId
  let records = loadRecords(storage)

  return {
    append(record): RedactionRecord {
      const full: RedactionRecord = {
        id: newId(),
        at: now(),
        session: record.session,
        items: record.items.map(normalizeItem),
        via: record.via,
        ...(record.fingerprint !== undefined ? { fingerprint: record.fingerprint } : {}),
      }
      records = pruneRecords([...records, full])
      persistRecords(storage, records)
      return cloneRecord(full)
    },
    list(session): RedactionRecord[] {
      return records
        .map((rec, index) => ({ rec, index }))
        .filter((slot) => slot.rec.session === session)
        .sort(compareSlotsNewestFirst)
        .map((slot) => cloneRecord(slot.rec))
    },
    listAll(): RedactionRecord[] {
      return records
        .map((rec, index) => ({ rec, index }))
        .sort(compareSlotsNewestFirst)
        .map((slot) => cloneRecord(slot.rec))
    },
    markUndone(id): void {
      let changed = false
      const next = records.map((rec) => {
        if (rec.id !== id || rec.undone === true) return rec
        changed = true
        return { ...rec, undone: true }
      })
      if (!changed) return
      records = next
      persistRecords(storage, records)
    },
    clear(): void {
      records = []
      if (storage === null) return
      try {
        const removeItem = (storage as unknown as { removeItem?: (key: string) => void }).removeItem
        if (typeof removeItem === 'function') removeItem.call(storage, RECORDS_KEY)
        else storage.setItem(RECORDS_KEY, '[]')
      } catch {
        // Ignore: the store stays empty in memory.
      }
    },
    count(): number {
      return records.length
    },
  }
}
