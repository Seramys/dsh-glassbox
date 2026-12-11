import type { Translator } from '../kit.ts'
import zh from './zh.ts'
import en from './en.ts'

/** Locale namespace this plugin registers with the host. */
export const NS = 'glassbox'

/**
 * Build a translator over `dict`, falling back to the zh dictionary and then
 * to the key itself (a missing key must never render as "undefined").
 */
export function makeT(dict: Record<string, string>): Translator {
  const fallback: Record<string, string> = zh
  return (key) => dict[key] ?? fallback[key] ?? key
}

export { zh, en }
