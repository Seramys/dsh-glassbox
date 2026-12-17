/**
 * Adapter from the generated gitleaks rule table to this plugin's `Rule` shape.
 *
 * gitleaks patterns are built for whole-file scanning: many of them embed a
 * context window (`[\w.-]{0,50}?(?:stripe)…`) and capture the secret in a
 * group. Two consequences for a composer draft:
 *
 *  - The capture group is the value worth redacting, so it becomes the hit.
 *  - gitleaks' `keywords` list is a scanning-speed hint: the vendor word is
 *    already inside the pattern's context window, so requiring it up front
 *    never changes the result, only the work done. The engine uses it as a
 *    gate over the lowercased draft.
 *
 * Entropy and allowlist checks are applied to the captured value, matching
 * gitleaks' intent.
 */
import { GITLEAKS_RULES, type GitleaksRule } from './rules.gitleaks.ts'
import { textFingerprint } from './fingerprint.ts'
import type { Rule } from './types.ts'

/** Shannon entropy in bits per character (same measure the engine uses). */
function entropy(value: string): number {
  const counts = new Map<string, number>()
  for (const ch of value) counts.set(ch, (counts.get(ch) ?? 0) + 1)
  let bits = 0
  for (const count of counts.values()) {
    const p = count / value.length
    bits -= p * Math.log2(p)
  }
  return bits
}

const compiled = new Map<string, RegExp>()

/** One compiled RegExp per rule, reused across scans. */
function regexOf(rule: GitleaksRule): RegExp | null {
  const key = rule.id
  const cached = compiled.get(key)
  if (cached !== undefined) return cached
  let regex: RegExp
  try {
    regex = new RegExp(rule.pattern, `${rule.flags}g`)
  } catch {
    compiled.set(key, null as unknown as RegExp)
    return null
  }
  compiled.set(key, regex)
  return regex
}

/**
 * Rules whose only capture group wraps the whole secret (gitleaks' authoring
 * convention) report that group; rules with several groups keep the whole
 * match, since the extra groups are usually fragments of the match, not the
 * secret (e.g. the Microsoft Teams webhook's UUID segments).
 */
function groupOf(rule: GitleaksRule): number | undefined {
  if (rule.group !== undefined) return rule.group
  const captures = countCaptures(rule.pattern)
  return captures === 1 ? 1 : undefined
}

function countCaptures(pattern: string): number {
  let count = 0
  let inClass = false
  for (let i = 0; i < pattern.length; i += 1) {
    const ch = pattern.charAt(i)
    if (ch === '\\') {
      i += 1
      continue
    }
    if (inClass) {
      if (ch === ']') inClass = false
      continue
    }
    if (ch === '[') {
      inClass = true
      continue
    }
    if (ch === '(') {
      const next = pattern.charAt(i + 1)
      // Named groups are not emitted by the generator, but keep the check honest.
      if (next !== '?' || pattern.charAt(i + 2) === '<') count += 1
    }
  }
  return count
}

/** A bare hex digest is a hash, never a credential, whatever a rule may say. */
const HEX_DIGEST = /^[0-9a-f]{32}$|^[0-9a-f]{40}$|^[0-9a-f]{56}$|^[0-9a-f]{64}$/i

/** Generic heuristics that lean on a key-like word alone are medium, not high. */
const GENERIC_RULES = new Set(['gl.generic-api-key'])

const allowCache = new Map<string, { regexes: RegExp[]; hashes: string[] }>()

/**
 * Splits an allowlist into regexes and `hash:` fingerprints.
 *
 * The generated table stores literal example keys as `hash:<fnv>` so neither
 * the source nor the bundle contains a credential-shaped string (GitHub's
 * secret scanning flags those on every push, and the bundler would fold any
 * split literal back together). Comparing a fingerprint keeps the exclusion
 * exact without keeping the key.
 */
function allowsOf(rule: GitleaksRule): { regexes: RegExp[]; hashes: string[] } {
  const cached = allowCache.get(rule.id)
  if (cached !== undefined) return cached
  const regexes: RegExp[] = []
  const hashes: string[] = []
  for (const source of rule.allow) {
    if (source.startsWith('hash:')) {
      hashes.push(source.slice(5))
      continue
    }
    try {
      regexes.push(new RegExp(source))
    } catch {
      // A malformed allowlist entry only loses one exclusion; the rule stays.
    }
  }
  const entry = { regexes, hashes }
  allowCache.set(rule.id, entry)
  return entry
}

/**
 * gitleaks rules as plugin rules. Every one is classified `apikey` (they are
 * credential signatures by construction) with high confidence, because a
 * vendor-prefixed key pattern is far more specific than a generic assignment.
 */
/** `gl.stripe-access-token` → `Stripe access token`. */
function humanLabel(id: string): string {
  const rest = id.replace(/^gl\./, '')
  const words = rest.split('-').filter((part) => part.length > 0)
  const vendor = words[0] ?? rest
  const vendorLabel = vendor.charAt(0).toUpperCase() + vendor.slice(1)
  return words.length === 1 ? vendorLabel : `${vendorLabel} ${words.slice(1).join(' ')}`
}

export const GITLEAKS_AS_RULES: Rule[] = GITLEAKS_RULES.map((rule) => {
  const adapter: Rule = {
    id: rule.id,
    label: humanLabel(rule.id),
    category: 'apikey',
    confidence: GENERIC_RULES.has(rule.id) ? 'medium' : 'high',
    defaultChecked: true,
    trim: true,
    get pattern(): RegExp {
      return regexOf(rule) ?? /$^/g
    },
    exclude: (value: string): boolean => {
      if (HEX_DIGEST.test(value)) return true
      if (rule.entropy !== undefined && entropy(value) < rule.entropy) return true
      const allow = allowsOf(rule)
      if (allow.hashes.length > 0 && allow.hashes.includes(textFingerprint(value))) return true
      return allow.regexes.some((regex) => regex.test(value))
    },
  }
  const group = groupOf(rule)
  if (group !== undefined) adapter.group = group
  if (rule.keywords.length > 0) {
    // gitleaks keywords are lowercase by convention; normalize anyway.
    adapter.keywords = rule.keywords.map((keyword) => keyword.toLowerCase())
  }
  return adapter
})
