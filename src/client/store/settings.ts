import type { ReplaceStyle } from '../detector/replace.ts'
import type { Category } from '../detector/types.ts'

/** Persisted, user-editable settings for the redaction client. */
export interface Settings {
  enabled: boolean
  categories: Record<Category, boolean>
  style: ReplaceStyle
  numberPlaceholders: boolean
  highEntropy: 'off' | 'hint' | 'check'
  records: 'persist' | 'session' | 'off'
  /** Ask the host half for seam counts (tool/model traffic); counts only. */
  hostObserve: boolean
}

/** localStorage key the settings snapshot lives under. */
export const SETTINGS_KEY = 'dshgb.settings.v1'

/** Everything on, placeholder style, persist records. */
export const DEFAULT_SETTINGS: Settings = {
  enabled: true,
  /** Host-half seam observation (counts only, never text). */
  hostObserve: true,
  categories: {
    phone: true,
    idcard: true,
    bankcard: true,
    crypto: true,
    dictionary: true,
    email: true,
    network: true,
    identity: true,
    apikey: true,
    secret: true,
    pem: true,
    dsn: true,
    suspicious: true,
  },
  style: 'placeholder',
  numberPlaceholders: true,
  highEntropy: 'hint',
  records: 'persist',
}

/** Shape of the storage the store degrades gracefully around. */
export type SettingsStorage = Pick<Storage, 'getItem' | 'setItem'>

export type SettingsStore = ReturnType<typeof createSettingsStore>

/** Fresh copy of the defaults (categories included). */
function defaultsSnapshot(): Settings {
  return { ...DEFAULT_SETTINGS, categories: { ...DEFAULT_SETTINGS.categories } }
}

/**
 * Shallow-merges `patch` over `base`, skipping undefined values, and
 * deep-merges `categories` over the base categories so partial or older
 * stored payloads stay valid without deeper validation.
 */
function mergeSettings(base: Settings, patch: Partial<Settings>): Settings {
  const merged: Settings = { ...base }
  const writable = merged as Record<keyof Settings, unknown>
  for (const key of Object.keys(patch) as (keyof Settings)[]) {
    if (key === 'categories') continue
    const value = patch[key]
    if (value !== undefined) writable[key] = value
  }
  const patchCategories = patch.categories
  merged.categories =
    patchCategories !== undefined && typeof patchCategories === 'object'
      ? { ...merged.categories, ...patchCategories }
      : { ...base.categories }
  return merged
}

/** Reads and merges the stored snapshot; any failure yields the defaults. */
function loadSettings(storage: SettingsStorage | null): Settings {
  const base = defaultsSnapshot()
  if (storage === null) return base
  let raw: string | null
  try {
    raw = storage.getItem(SETTINGS_KEY)
  } catch {
    return base
  }
  if (raw === null) return base
  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    return base
  }
  if (parsed === null || typeof parsed !== 'object') return base
  return mergeSettings(base, parsed as Partial<Settings>)
}

/** Writes the full snapshot; write failures degrade to in-memory settings. */
function persistSettings(storage: SettingsStorage | null, settings: Settings): void {
  if (storage === null) return
  try {
    storage.setItem(SETTINGS_KEY, JSON.stringify(settings))
  } catch {
    // Ignore: settings keep working in memory.
  }
}

/**
 * localStorage-backed settings store. Storage is optional and every access
 * is failure-tolerant: a null storage or a throwing getItem/setItem degrades
 * to in-memory behavior without throwing. Only SETTINGS_KEY is ever written.
 */
export function createSettingsStore(storage: SettingsStorage | null) {
  let settings = loadSettings(storage)
  const subscribers = new Set<(s: Settings) => void>()

  return {
    get(): Settings {
      return settings
    },
    set(patch: Partial<Settings>): void {
      settings = mergeSettings(settings, patch)
      persistSettings(storage, settings)
      for (const fn of subscribers) fn(settings)
    },
    subscribe(fn: (s: Settings) => void): () => void {
      subscribers.add(fn)
      return () => {
        subscribers.delete(fn)
      }
    },
  }
}
