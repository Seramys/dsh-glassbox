import { maskValue } from './mask.ts'
import type { Hit, HitGroup } from './types.ts'

/**
 * Merges hits that share the same category + rule + value into one display
 * row (with `count` and a masked preview), preserving first-seen order.
 */
export function groupHits(hits: readonly Hit[]): HitGroup[] {
  const groups = new Map<string, HitGroup>()
  for (const hit of hits) {
    const key = `${hit.category}\u0000${hit.ruleId}\u0000${hit.value}`
    const existing = groups.get(key)
    if (existing) {
      existing.count += 1
      existing.hits.push(hit)
      continue
    }
    groups.set(key, {
      category: hit.category,
      ruleId: hit.ruleId,
      value: hit.value,
      preview: maskValue(hit.category, hit.value),
      count: 1,
      hits: [hit],
      confidence: hit.confidence,
      defaultChecked: hit.defaultChecked,
      ...(hit.label !== undefined ? { label: hit.label } : {}),
      ...(hit.reason !== undefined ? { reason: hit.reason } : {}),
      ...(hit.dictionaryNote !== undefined ? { dictionaryNote: hit.dictionaryNote } : {}),
    })
  }
  return [...groups.values()]
}
