#!/usr/bin/env node
/**
 * Generates `src/client/detector/rules.gitleaks.ts` from the upstream gitleaks
 * configuration (MIT, https://github.com/gitleaks/gitleaks).
 *
 * gitleaks patterns are RE2-flavoured Go regexes; JavaScript lacks inline
 * modifier groups, `\z`, `\A` and `(?P<name>...)`. The transform below rewrites
 * those into equivalents that V8 accepts:
 *
 *   (?i)        -> stripped; the whole pattern is compiled with the `i` flag
 *   (?-i: ... ) -> (?: ... )   (the case-sensitive restore is dropped)
 *   (?s: ... )  -> (?: ... )   with the `s` flag on the compiled pattern
 *   \z          -> $           \A -> ^        (?P<x> -> (?<x>
 *
 * The transformation is mechanical, so a handful of rules end up slightly
 * broader (case-insensitivity where the original restored it). That errs toward
 * reporting, never toward silence, which is the safe direction for this plugin.
 *
 * Usage: node scripts/build-gitleaks-rules.mjs [path-to-gitleaks.toml]
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const here = dirname(fileURLToPath(import.meta.url))
const root = join(here, '..')

const source = process.argv[2] ?? join(root, '.cache', 'gitleaks.toml')

/** Whether an array literal's `[` and `]` are balanced (quotes respected). */
function hasBalancedBrackets(text) {
  let depth = 0
  let quote = null
  for (let i = 0; i < text.length; i += 1) {
    const ch = text.charAt(i)
    if (quote !== null) {
      if (ch === '\\') i += 1
      else if (ch === quote) quote = null
      continue
    }
    if (ch === '"' || ch === "'") quote = ch
    else if (ch === '[') depth += 1
    else if (ch === ']') depth -= 1
  }
  return depth <= 0
}

/** Minimal TOML reader for the subset gitleaks uses. */
function parseToml(text) {
  const rules = []
  let current = null
  let allowlist = null
  let inAllowlist = false

  const unquote = (raw) => {
    const value = raw.trim()
    if (value.startsWith("'''") && value.endsWith("'''")) return value.slice(3, -3)
    if (value.startsWith('"""') && value.endsWith('"""')) return value.slice(3, -3)
    if (value.startsWith("'") && value.endsWith("'")) return value.slice(1, -1)
    if (value.startsWith('"') && value.endsWith('"')) return JSON.parse(value)
    return value
  }

  const readMultiline = (lines, startIndex, opener) => {
    const close = opener.repeat(3)
    let buffer = lines[startIndex]
    let index = startIndex
    if (buffer.includes(close, buffer.indexOf(close) + 3)) return { value: buffer, next: index }
    while (index + 1 < lines.length) {
      index += 1
      buffer += '\n' + lines[index]
      if (lines[index].includes(close)) break
    }
    return { value: buffer, next: index }
  }

  const lines = text.split(/\r?\n/)
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i]
    const trimmed = line.trim()
    if (trimmed.startsWith('#') || trimmed === '') continue

    if (trimmed === '[[rules]]') {
      current = { allowlists: [] }
      rules.push(current)
      inAllowlist = false
      allowlist = null
      continue
    }
    if (trimmed === '[[rules.allowlists]]') {
      allowlist = {}
      if (current) current.allowlists.push(allowlist)
      inAllowlist = true
      continue
    }
    if (trimmed.startsWith('[') && !trimmed.startsWith('[[')) {
      inAllowlist = false
      allowlist = null
      continue
    }

    const eq = trimmed.indexOf('=')
    if (eq < 0) continue
    const key = trimmed.slice(0, eq).trim()
    let rest = trimmed.slice(eq + 1).trim()

    // Multi-line basic/literal strings.
    if (/^(?:'''|""")/.test(rest) && !/^(?:'''|""")(?:.|\n)*(?:'''|""")\s*$/.test(rest)) {
      const opener = rest.slice(0, 3)
      const read = readMultiline(lines, i, opener)
      rest = read.value.slice(rest.indexOf(opener))
      i = read.next
      if (opener === "'''") rest = rest.slice(3, -3)
      else rest = rest.slice(3, -3)
    }

    const target = inAllowlist ? allowlist : current
    if (!target) continue

    if (rest.startsWith('[')) {
      // Arrays may span lines (`keywords = [` / entries / `]`); accumulate
      // until the brackets balance, otherwise every multi-line list reads as
      // empty and the keyword gate silently stops applying to that rule.
      if (!hasBalancedBrackets(rest)) {
        while (i + 1 < lines.length && !hasBalancedBrackets(rest)) {
          i += 1
          rest += '\n' + lines[i]
        }
      }
      const body = rest.replace(/^\[|\]$/g, '')
      const items = []
      const itemRe = /(?:'''([\s\S]*?)'''|'([^']*)'|"((?:[^"\\]|\\.)*)"|([^,\s][^,]*))/g
      let m
      while ((m = itemRe.exec(body)) !== null) {
        const raw = m[1] ?? m[2] ?? (m[3] !== undefined ? JSON.parse('"' + m[3] + '"') : m[4])
        if (raw === undefined) continue
        const value = String(raw).trim()
        if (value !== '') items.push(value)
      }
      target[key] = items
    } else {
      target[key] = unquote(rest)
    }
  }
  return rules
}

/** Rewrites Go/RE2 constructs into V8-compatible ones. */
function toJsPattern(pattern) {
  let out = pattern
  let flags = ''
  // `(?i)` and the scoped `(?i:...)` both become the global `i` flag: V8 has
  // no inline modifiers, and widening case-insensitivity only ever reports
  // more, never less.
  if (out.includes('(?i)') || out.includes('(?i:')) {
    flags += 'i'
    out = out.split('(?i)').join('').split('(?i:').join('(?:')
  }
  if (out.includes('(?s:') || out.includes('(?s)')) {
    flags += 's'
    out = out.split('(?s:').join('(?:').split('(?s)').join('')
  }
  out = out.split('(?-i:').join('(?:')
  out = out.split('\\z').join('$').split('\\A').join('^')
  out = out.split('(?P<').join('(?<')
  return { pattern: out, flags }
}

const rules = parseToml(readFileSync(source, 'utf8'))
const emitted = []
const skipped = []

for (const rule of rules) {
  const raw = rule.regex
  if (!raw) {
    skipped.push(`${rule.id}: no regex`)
    continue
  }
  const { pattern, flags } = toJsPattern(raw)
  try {
    // Compile once here so a broken transform fails the build, not the browser.
    new RegExp(pattern, flags + 'g')
  } catch (error) {
    skipped.push(`${rule.id}: ${error.message}`)
    continue
  }
  const allow = []
  for (const list of rule.allowlists ?? []) {
    for (const raw of list.regexes ?? []) {
      // Allowlist regexes need the same Go-to-V8 rewrite as the patterns.
      const { pattern: js, flags: jsFlags } = toJsPattern(raw)
      try {
        new RegExp(js, jsFlags)
        allow.push(jsFlags === '' ? js : `(?${jsFlags}:${js})`)
      } catch {
        skipped.push(`${rule.id}: allowlist ${raw.slice(0, 60)}`)
      }
    }
  }
  // gitleaks scopes a handful of rules to a file type (`path = '\.tf$'`).
  // A composer draft has no filename, so such a rule can never be sure it is
  // in the right context; dropping it is the honest choice — a Terraform
  // password field pasted into chat is still caught by the generic `assign`
  // rule, with a name that does not claim to know the file.
  if (rule.path !== undefined) {
    skipped.push(`${rule.id}: path-scoped (${rule.path})`)
    continue
  }

  // `description` is deliberately dropped: it is 26KB of prose that nothing
  // reads at runtime (the UI shows a label derived from the id, and the
  // tooltip explains the *reason*, not the vendor blurb). Keeping it would
  // make both bundles — client and host — pay for text no user ever sees.
  emitted.push({
    id: `gl.${rule.id}`,
    pattern,
    flags,
    group: rule.secretGroup !== undefined ? Number(rule.secretGroup) : undefined,
    entropy: rule.entropy !== undefined ? Number(rule.entropy) : undefined,
    keywords: rule.keywords ?? [],
    allow,
  })
}

const banner = `/**
 * GENERATED FILE — do not edit.
 *
 * Source: gitleaks default configuration (MIT License,
 * https://github.com/gitleaks/gitleaks), ${emitted.length} rules.
 * Regenerate with: node scripts/build-gitleaks-rules.mjs <gitleaks.toml>
 *
 * Patterns were transformed for V8 (see the generator for the exact rules).
 */

export interface GitleaksRule {
  readonly id: string
  /** Pattern source, without flags. */
  readonly pattern: string
  /** Extra RegExp flags besides g. */
  readonly flags: string
  /** Capture group holding the secret, when the match spans a context window. */
  readonly group?: number
  /** Minimum Shannon entropy (bits per character) for the captured value. */
  readonly entropy?: number
  /** Case-insensitive substrings; when present, a rule only runs if one occurs. */
  readonly keywords: readonly string[]
  /** Whole-match patterns that mean "this is a placeholder, not a secret". */
  readonly allow: readonly string[]
}

export const GITLEAKS_RULES: readonly GitleaksRule[] = [
`

/**
 * Turns a literal allowlist secret into a fingerprint reference.
 *
 * gitleaks' allowlists carry vendors' own published example keys. Written out
 * verbatim they match the vendor pattern exactly like a real credential, so
 * GitHub's secret scanning raises a permanent false alarm on every push — and
 * splitting the literal does not help: the bundler folds the pieces back into
 * one string, and `lib/` is committed.
 *
 * Emitting `hash:<fnv>` keeps the exclusion working (the adapter fingerprints
 * the matched value and compares) while neither the source nor the bundle
 * contains anything shaped like a credential. Short entries stay literal: they
 * are fragments such as `example`, not keys.
 */
function obfuscateLiteral(value) {
  if (value.length < 20) return JSON.stringify(value)
  return JSON.stringify(`hash:${fingerprint(value)}`)
}

/** Same FNV-1a pair the client uses at runtime (see detector/fingerprint.ts). */
function fingerprint(text) {
  let a = 0x811c9dc5
  let b = 0x01000193
  for (let i = 0; i < text.length; i += 1) {
    const code = text.charCodeAt(i)
    a ^= code
    a = Math.imul(a, 0x01000193)
    b ^= code + i
    b = Math.imul(b, 0x811c9dc5)
  }
  return (a >>> 0).toString(16).padStart(8, '0') + (b >>> 0).toString(16).padStart(8, '0')
}

const body = emitted
  .map((rule) => {
    const parts = [
      `    id: ${JSON.stringify(rule.id)},`,
      `    pattern: ${JSON.stringify(rule.pattern)},`,
      `    flags: ${JSON.stringify(rule.flags)},`,
    ]
    if (rule.group !== undefined) parts.push(`    group: ${rule.group},`)
    if (rule.entropy !== undefined) parts.push(`    entropy: ${rule.entropy},`)
    parts.push(`    keywords: ${JSON.stringify(rule.keywords)},`)
    parts.push(`    allow: [${rule.allow.map(obfuscateLiteral).join(', ')}],`)
    return `  {\n${parts.join('\n')}\n  },`
  })
  .join('\n')

writeFileSync(
  join(root, 'src', 'client', 'detector', 'rules.gitleaks.ts'),
  banner + body + '\n]\n',
)

console.log(`emitted ${emitted.length} rules, skipped ${skipped.length}`)
for (const line of skipped) console.log('  skip:', line)
