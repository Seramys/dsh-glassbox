#!/usr/bin/env node
/**
 * Prints the rule library inventory: counts per module and per category, the
 * labelled/unlabelled split, and the gitleaks vendor count.
 *
 * Run: node --experimental-strip-types scripts/rule-stats.mjs
 */
import { RULES } from '../src/client/detector/engine.ts'
import { LOCAL_RULES } from '../src/client/detector/rules/index.ts'

const byCategory = new Map()
const byModule = new Map()
let labelled = 0

for (const rule of RULES) {
  byCategory.set(rule.category, (byCategory.get(rule.category) ?? 0) + 1)
  const module = rule.id.startsWith('gl.') ? 'gitleaks (generated)' : rule.id.split('.')[0]
  byModule.set(module, (byModule.get(module) ?? 0) + 1)
  if (rule.label !== undefined) labelled += 1
}

const pad = (value, width) => String(value).padEnd(width)

console.log(`total rules: ${RULES.length}`)
console.log(`  hand-written: ${LOCAL_RULES.length}`)
console.log(`  gitleaks:     ${RULES.length - LOCAL_RULES.length}`)
console.log(`  labelled:     ${labelled}/${RULES.length}`)
console.log('\nby module:')
for (const [name, count] of [...byModule].sort((a, b) => b[1] - a[1])) {
  console.log(`  ${pad(name, 22)} ${count}`)
}
console.log('\nby category:')
for (const [name, count] of [...byCategory].sort((a, b) => b[1] - a[1])) {
  console.log(`  ${pad(name, 22)} ${count}`)
}
