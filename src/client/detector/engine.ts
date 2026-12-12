import { dictionaryRules as buildDictionaryRules } from './rules/dictionary.ts'
import { GITLEAKS_AS_RULES } from './gitleaks.ts'
import { LOCAL_RULES } from './rules/index.ts'
import type { Category, Confidence, DetectOptions, Hit, HitReason, Rule } from './types.ts'

/** Every rule the detector runs: hand-written local rules plus gitleaks. */
export const RULES: readonly Rule[] = [...LOCAL_RULES, ...GITLEAKS_AS_RULES]

/**
 * The reason a rule fires, when the rule does not state one. A rule that
 * validates is explaining a checksum; a labelled rule is explaining its label;
 * everything else is a fixed shape or a vendor prefix, which the id's domain
 * already says.
 */
function inferReason(rule: Rule): HitReason {
  if (rule.reason !== undefined) return rule.reason
  if (rule.anchored === true) return 'label'
  if (rule.validate !== undefined) return 'checksum'
  const domain = rule.id.split('.')[0]
  if (domain === 'key') return 'prefix'
  if (domain === 'assign' || domain === 'bearer') return 'context'
  return 'shape'
}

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
    let value = captured ?? match[0]
    let start = match.index + match[0].indexOf(value)
    if (rule.trim === true) {
      const lead = value.length - value.trimStart().length
      value = value.trim()
      start += lead
    }
    const end = start + value.length
    if (value.length === 0) continue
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
      ...(rule.anchored === true ? { anchored: true } : {}),
      ...(rule.label !== undefined ? { label: rule.label } : {}),
      reason: inferReason(rule),
      ...(rule.dictionaryNote !== undefined ? { dictionaryNote: rule.dictionaryNote } : {}),
      ...(rule.fromDictionary === true ? { fromDictionary: true } : {}),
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
      reason: 'entropy',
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
      // A rule that matched on an explicit label outranks a bare shape.
      Number(b.anchored === true) - Number(a.anchored === true) ||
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

/**
 * Keyword gate: a rule with keywords only runs when the lowercased draft
 * contains at least one of them. Computed lazily so drafts that match nothing
 * still pay for a single lowercase pass, not one per keyword rule.
 */
function keywordGate(text: string): (rule: Rule) => boolean {
  let lower: string | null = null
  return (rule) => {
    if (rule.keywords === undefined || rule.keywords.length === 0) return true
    if (lower === null) lower = text.toLowerCase()
    return rule.keywords.some((keyword) => lower!.includes(keyword))
  }
}

/**
 * Longest unbroken non-whitespace run a rule is allowed to look at. Real
 * credentials are far shorter; a longer run is a pasted blob (minified code,
 * a base64 body, a wall of `x`). Several gitleaks patterns backtrack
 * quadratically across such a run — a 512KB blob took nine seconds — so the
 * scan view blanks them to spaces.
 *
 * Blanking keeps the length identical, so every offset a rule reports still
 * indexes the real draft; nothing downstream needs to remap.
 */
const MAX_TOKEN_RUN = 2048

/** The draft as rules see it: over-long runs replaced by equal-length spaces. */
function scanView(text: string): string {
  if (text.length < MAX_TOKEN_RUN) return text
  let out: string | null = null
  let runStart = -1
  const blank = (from: number, to: number): void => {
    if (to - from <= MAX_TOKEN_RUN) return
    if (out === null) out = text
    out = out.slice(0, from) + ' '.repeat(to - from) + out.slice(to)
  }
  for (let i = 0; i < text.length; i += 1) {
    const code = text.charCodeAt(i)
    const isSpace = code === 32 || code === 9 || code === 10 || code === 13 || code === 0x3000
    if (isSpace) {
      if (runStart >= 0) {
        blank(runStart, i)
        runStart = -1
      }
    } else if (runStart < 0) {
      runStart = i
    }
  }
  if (runStart >= 0) blank(runStart, text.length)
  return out ?? text
}

/** Scans a draft for sensitive data. Purely local and deterministic. */
export function scanDraft(text: string, options: DetectOptions): Hit[] {
  const hits: Hit[] = []
  const view = scanView(text)
  const gate = keywordGate(view)
  const dictionaryRules =
    options.dictionary !== undefined && options.dictionary.length > 0
      ? buildDictionaryRules(options.dictionary)
      : []
  for (const rule of [...RULES, ...dictionaryRules]) {
    if (!options.categories[rule.category as Category]) continue
    if (!gate(rule)) continue
    hits.push(...runRule(view, rule))
  }
  // The entropy path is gated by the `suspicious` category switch too.
  if (options.categories.suspicious && options.highEntropy !== 'off') {
    hits.push(...scanEntropy(view, options.highEntropy))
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
