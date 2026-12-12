import type { Category } from '../detector/types.ts'

/** One user-declared sensitive term. */
export interface DictionaryEntry {
  /** The literal text to match; compared case-insensitively. */
  readonly value: string
  /** Which category the hit reports as. */
  readonly category: Category | 'dictionary'
  /** Optional note shown in the tooltip (`【自定义：note】`). */
  readonly note?: string
}

/** localStorage key the dictionary lives under. */
export const DICTIONARY_KEY = 'dshgb.dictionary.v1'

/** Hard cap: a dictionary is a short list of team-specific terms. */
export const DICTIONARY_MAX = 500

export type DictionaryStorage = Pick<Storage, 'getItem' | 'setItem'>

/** Minimal structural shape a persisted entry must have. */
const CATEGORIES = new Set([
  'phone', 'idcard', 'bankcard', 'crypto', 'email', 'network',
  'identity', 'apikey', 'secret', 'pem', 'dsn', 'suspicious', 'dictionary',
])

/** Whether a parsed value is a usable entry. */
function isValidEntry(value: unknown): value is DictionaryEntry {
  if (value === null || typeof value !== 'object') return false
  const candidate = value as Partial<DictionaryEntry>
  if (typeof candidate.value !== 'string' || candidate.value.length === 0) return false
  if (candidate.value.length > 200) return false
  if (typeof candidate.category !== 'string' || !CATEGORIES.has(candidate.category)) return false
  if (candidate.note !== undefined && typeof candidate.note !== 'string') return false
  return true
}

/** Deep-copies valid entries out of an unknown payload, capping the count. */
function sanitize(parsed: unknown): DictionaryEntry[] {
  if (!Array.isArray(parsed)) return []
  const seen = new Set<string>()
  const entries: DictionaryEntry[] = []
  for (const raw of parsed) {
    if (!isValidEntry(raw)) continue
    const key = raw.value.toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    entries.push({
      value: raw.value,
      category: raw.category,
      ...(raw.note !== undefined && raw.note !== '' ? { note: raw.note } : {}),
    })
    if (entries.length >= DICTIONARY_MAX) break
  }
  return entries
}

/**
 * localStorage-backed dictionary store. Storage is optional and every access
 * is failure-tolerant, matching the settings store's discipline.
 */
export function createDictionaryStore(storage: DictionaryStorage | null) {
  let entries: DictionaryEntry[] = load(storage)
  const subscribers = new Set<(list: readonly DictionaryEntry[]) => void>()

  function persist(): void {
    if (storage === null) return
    try {
      storage.setItem(DICTIONARY_KEY, JSON.stringify(entries))
    } catch {
      // Ignore: the dictionary keeps working in memory.
    }
  }

  function load(storage: DictionaryStorage | null): DictionaryEntry[] {
    if (storage === null) return []
    try {
      const raw = storage.getItem(DICTIONARY_KEY)
      if (raw === null) return []
      return sanitize(JSON.parse(raw))
    } catch {
      return []
    }
  }

  return {
    get(): readonly DictionaryEntry[] {
      return entries
    },
    add(entry: Omit<DictionaryEntry, 'note'> & { note?: string }): boolean {
      const value = entry.value.trim()
      if (value.length === 0 || value.length > 200) return false
      if (entries.some((candidate) => candidate.value.toLowerCase() === value.toLowerCase())) return false
      const next: DictionaryEntry = {
        value,
        category: CATEGORIES.has(entry.category) ? entry.category : 'dictionary',
        ...(entry.note !== undefined && entry.note !== '' ? { note: entry.note } : {}),
      }
      entries = [...entries, next].slice(-DICTIONARY_MAX)
      persist()
      for (const fn of subscribers) fn(entries)
      return true
    },
    remove(value: string): void {
      entries = entries.filter((candidate) => candidate.value !== value)
      persist()
      for (const fn of subscribers) fn(entries)
    },
    clear(): void {
      entries = []
      persist()
      for (const fn of subscribers) fn(entries)
    },
    /** Replaces the whole dictionary from an imported payload. */
    import(parsed: unknown): number {
      const incoming = sanitize(parsed)
      if (incoming.length === 0) return 0
      entries = incoming
      persist()
      for (const fn of subscribers) fn(entries)
      return incoming.length
    },
    subscribe(fn: (list: readonly DictionaryEntry[]) => void): () => void {
      subscribers.add(fn)
      return () => {
        subscribers.delete(fn)
      }
    },
  }
}

export type DictionaryStore = ReturnType<typeof createDictionaryStore>
