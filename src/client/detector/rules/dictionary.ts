import type { DictionaryEntry } from '../../store/dictionary.ts'
import type { Rule } from '../types.ts'

/**
 * User-declared terms as rules. Each entry becomes one case-insensitive rule
 * with a word-boundary-ish edge: a term that sits inside a longer alphanumeric
 * token (an id, a domain name) is almost never what the user meant.
 *
 * Escaping discipline: the entry is a **literal** — every regex metacharacter
 * in it is escaped, so `C++` matches `C++` and not "C followed by anything".
 */
function escapeLiteral(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/**
 * Rules built from the dictionary. One per entry; the id embeds a sanitized
 * fragment of the term so the UI can tell two entries apart without showing
 * the raw value (which would defeat the masking discipline if a log printed it).
 */
export function dictionaryRules(entries: readonly DictionaryEntry[]): Rule[] {
  return entries.map((entry) => {
    const rule: Rule = {
      id: `dictionary.${entry.category}.${hashTerm(entry.value)}`,
      label: entry.note !== undefined ? `自定义：${entry.note}` : '自定义词条',
      category: entry.category as Rule['category'],
      confidence: 'high',
      defaultChecked: true,
      reason: 'dictionary',
      fromDictionary: true,
      pattern: new RegExp(
        `(?<![0-9A-Za-z])(?:${escapeLiteral(entry.value)})(?![0-9A-Za-z])`,
        'gi',
      ),
    }
    if (entry.note !== undefined) rule.dictionaryNote = entry.note
    return rule
  })
}

/** djb2 over the term; short, deterministic, non-reversible (it is the value's hash, not the value). */
function hashTerm(value: string): string {
  let hash = 5381
  for (let i = 0; i < value.length; i += 1) {
    hash = ((hash << 5) + hash + value.charCodeAt(i)) | 0
  }
  return (hash >>> 0).toString(36)
}
