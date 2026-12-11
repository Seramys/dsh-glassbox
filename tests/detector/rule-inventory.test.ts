import { expect, it } from 'vitest'
import { RULES } from '../../src/client/detector/engine.ts'
import { CATEGORY_ORDER } from '../../src/client/detector/types.ts'
import { LOCAL_RULES } from '../../src/client/detector/rules/index.ts'

/**
 * Structural checks on the rule library itself.
 *
 * These are the invariants that make the library maintainable: unique ids, a
 * known category, a compilable pattern, and a human label wherever a user will
 * read the rule name. They catch the mistakes that are easy to make while
 * adding a rule and invisible in a behaviour test.
 */

it('every rule id is unique', () => {
  const seen = new Map<string, number>()
  for (const rule of RULES) seen.set(rule.id, (seen.get(rule.id) ?? 0) + 1)
  const duplicates = [...seen.entries()].filter(([, count]) => count > 1).map(([id]) => id)
  expect(duplicates).toEqual([])
})

it('every rule declares a known category and a valid confidence', () => {
  for (const rule of RULES) {
    expect(CATEGORY_ORDER, rule.id).toContain(rule.category)
    expect(['high', 'medium', 'low'], rule.id).toContain(rule.confidence)
  }
})

it('every rule pattern compiles and carries the global flag', () => {
  for (const rule of RULES) {
    expect(rule.pattern.global, `${rule.id} must be global`).toBe(true)
    expect(() => new RegExp(rule.pattern.source, rule.pattern.flags), rule.id).not.toThrow()
  }
})

it('low-confidence rules are never pre-checked', () => {
  for (const rule of RULES) {
    if (rule.confidence === 'low') {
      expect(rule.defaultChecked, `${rule.id} is low but pre-checked`).toBe(false)
    }
  }
})

it('every hand-written rule has a human label', () => {
  const unlabelled = LOCAL_RULES.filter((rule) => rule.label === undefined).map((rule) => rule.id)
  expect(unlabelled).toEqual([])
})

it('hand-written ids follow the <domain>.<subject> convention', () => {
  const domains = new Set([
    'phone', 'id', 'bank', 'crypto', 'net', 'web', 'webhook',
    'key', 'jwt', 'bearer', 'pem', 'assign', 'pii', 'email', 'dsn', 'plate',
  ])
  const offenders = LOCAL_RULES
    .filter((rule) => !domains.has(rule.id.split('.')[0]!))
    .map((rule) => rule.id)
  expect(offenders).toEqual([])
})

it('gitleaks rules keep their vendor prefix', () => {
  const gitleaks = RULES.filter((rule) => rule.id.startsWith('gl.'))
  expect(gitleaks.length).toBeGreaterThan(200)
  for (const rule of gitleaks) expect(rule.id.length).toBeGreaterThan(3)
})
