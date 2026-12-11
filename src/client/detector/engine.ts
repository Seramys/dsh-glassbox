import { RULES } from './rules.ts'
import type { Category, Confidence, DetectOptions, Hit, Rule } from './types.ts'

/**
 * Per-category result cap, applied after sorting hits by position.
 *
 * The same bound is also enforced *while collecting* each rule's matches: a
 * single rule emits hits in ascending position order (a global regex scan never
 * overlaps itself), so stopping at the first `MAX_HITS_PER_CATEGORY` keeps the
 * earliest-by-position hits — exactly the ones a single-rule category's final
 * cap would keep. This bounds the raw hit count before `resolveOverlaps`
 * (whose greedy neighbour check is O(hits²)), so a 1MB draft full of phone
 * numbers cannot turn a bounded-50 result into a quadratic-time scan.
 */
export const MAX_HITS_PER_CATEGORY = 50

const CONFIDENCE_RANK: Record<Confidence, number> = { high: 3, medium: 2, low: 1 }

/** Runs one table rule against the text and returns its validated hits. */
function runRule(text: string, rule: Rule): Hit[] {
  const hits: Hit[] = []
  rule.pattern.lastIndex = 0
  let match: RegExpExecArray | null
  while ((match = rule.pattern.exec(text)) !== null) {
    if (match[0].length === 0) {
      // Never let a zero-width match spin forever.
      rule.pattern.lastIndex += 1
      continue
    }
    const captured = rule.group != null ? match[rule.group] : undefined
    const value = captured ?? match[0]
    const start = match.index + match[0].indexOf(value)
    const end = start + value.length
    if (rule.validate && !rule.validate(value)) continue
    if (rule.exclude && rule.exclude(value)) continue
    const confidence = rule.confidenceFor ? rule.confidenceFor(value) : rule.confidence
    hits.push({
      category: rule.category,
      ruleId: rule.id,
      start,
      end,
      value,
      confidence,
      defaultChecked: rule.defaultChecked && confidence !== 'low',
    })
    // A self-overlap-free rule yields ascending positions, so the first
    // MAX_HITS_PER_CATEGORY hits are the ones the final cap would keep.
    if (hits.length >= MAX_HITS_PER_CATEGORY) break
  }
  return hits
}

// ---------------------------------------------------------------------------
// High-entropy heuristic (`suspicious`): not a table rule — design §8 row 13.
// ---------------------------------------------------------------------------

const ENTROPY_TOKEN = /[A-Za-z0-9_\-+/=]{32,128}/g

/** Contexts that make a long token a hash / digest / asset, not a secret. */
const ENTROPY_EXCLUDE_CONTEXTS = ['sha256:', 'md5:', 'integrity=', 'data:image/']

/** How far before the token the context keywords may sit. */
const ENTROPY_CONTEXT_WINDOW = 32

/**
 * A token can swallow a keyword when `=` belongs to its charset (e.g.
 * `integrity=<blob>`); such a token is an attribute value, not a secret.
 */
const ENTROPY_EXCLUDE_TOKEN_PREFIX = /^(?:sha(?:1|224|256|384|512)|md5|integrity)[=:]/i

const ENTROPY_MIN_BITS_PER_CHAR = 3.5
const ENTROPY_MIN_CHAR_CLASSES = 3
const ENTROPY_MAX_HITS = 5

/** Shannon entropy in bits per character. */
function shannonEntropy(value: string): number {
  const counts = new Map<string, number>()
  for (const ch of value) counts.set(ch, (counts.get(ch) ?? 0) + 1)
  let bits = 0
  for (const count of counts.values()) {
    const p = count / value.length
    bits -= p * Math.log2(p)
  }
  return bits
}

/**
 * Character classes counted for the entropy gate: ONLY uppercase, lowercase
 * and digits — separators/symbols don't count, so UUIDs (hex + `-`) and
 * 40-char git hashes (hex only) stay at ≤ 2 classes and are never flagged.
 */
function alphaDigitClasses(value: string): number {
  let upper = false
  let lower = false
  let digit = false
  for (const ch of value) {
    if (ch >= 'A' && ch <= 'Z') upper = true
    else if (ch >= 'a' && ch <= 'z') lower = true
    else if (ch >= '0' && ch <= '9') digit = true
  }
  return Number(upper) + Number(lower) + Number(digit)
}

function precedingContextExcluded(text: string, start: number, value: string): boolean {
  const before = text.slice(Math.max(0, start - ENTROPY_CONTEXT_WINDOW), start).toLowerCase()
  if (ENTROPY_EXCLUDE_CONTEXTS.some((keyword) => before.includes(keyword))) return true
  return ENTROPY_EXCLUDE_TOKEN_PREFIX.test(value)
}

function scanEntropy(text: string, mode: 'hint' | 'check'): Hit[] {
  const hits: Hit[] = []
  ENTROPY_TOKEN.lastIndex = 0
  let match: RegExpExecArray | null
  while ((match = ENTROPY_TOKEN.exec(text)) !== null) {
    if (hits.length >= ENTROPY_MAX_HITS) break
    const value = match[0]!
    if (alphaDigitClasses(value) < ENTROPY_MIN_CHAR_CLASSES) continue
    if (shannonEntropy(value) < ENTROPY_MIN_BITS_PER_CHAR) continue
    if (precedingContextExcluded(text, match.index, value)) continue
    hits.push({
      category: 'suspicious',
      ruleId: 'entropy',
      start: match.index,
      end: match.index + value.length,
      value,
      confidence: 'low',
      defaultChecked: mode === 'check',
    })
  }
  return hits
}

// ---------------------------------------------------------------------------
// Overlap resolution
// ---------------------------------------------------------------------------

/**
 * For overlapping hits keep the winner: higher confidence first, then the
 * longer match; the loser is dropped.
 */
function resolveOverlaps(hits: Hit[]): Hit[] {
  const ranked = [...hits].sort(
    (a, b) =>
      CONFIDENCE_RANK[b.confidence] - CONFIDENCE_RANK[a.confidence] ||
      b.end - b.start - (a.end - a.start) ||
      a.start - b.start,
  )
  const kept: Hit[] = []
  for (const hit of ranked) {
    if (!kept.some((k) => hit.start < k.end && k.start < hit.end)) kept.push(hit)
  }
  return kept
}

/** Scans a draft for sensitive data. Purely local and deterministic. */
export function scanDraft(text: string, options: DetectOptions): Hit[] {
  const hits: Hit[] = []
  for (const rule of RULES) {
    if (!options.categories[rule.category]) continue
    hits.push(...runRule(text, rule))
  }
  // The entropy path is gated by the `suspicious` category switch too.
  if (options.categories.suspicious && options.highEntropy !== 'off') {
    hits.push(...scanEntropy(text, options.highEntropy))
  }
  const resolved = resolveOverlaps(hits)
  resolved.sort((a, b) => a.start - b.start || a.end - b.end)
  const perCategory = new Map<Category, number>()
  const capped: Hit[] = []
  for (const hit of resolved) {
    const count = perCategory.get(hit.category) ?? 0
    if (count >= MAX_HITS_PER_CATEGORY) continue
    perCategory.set(hit.category, count + 1)
    capped.push(hit)
  }
  return capped
}
