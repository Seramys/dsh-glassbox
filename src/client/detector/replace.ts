import { maskValue } from './mask.ts'
import type { Category, Hit } from './types.ts'

export type ReplaceStyle = 'placeholder' | 'mask'

export interface ReplaceOptions {
  style: ReplaceStyle
  numberPlaceholders: boolean
}

export interface Replacement {
  /** The original hit object, never a copy. */
  hit: Hit
  placeholder: string
  preview: string
}

/** Placeholder label per category (Global Constraints). */
const PLACEHOLDER_LABEL: Record<Category, string> = {
  phone: '手机号',
  idcard: '身份证号',
  bankcard: '银行卡号',
  crypto: '加密地址',
  email: '邮箱',
  network: '网络地址',
  identity: '证件号',
  apikey: 'API Key',
  secret: '密钥',
  pem: '私钥',
  dsn: '连接串',
  suspicious: '疑似密钥',
}

/**
 * Builds the redacted draft: every hit span is replaced by its preview text
 * (the placeholder, or the masked value in mask style). Numbering applies
 * only to placeholder style, only to categories with more than one hit, and
 * counts in ascending text order within the category. Pure: the input hits
 * and text are never mutated.
 */
export function buildReplacement(
  text: string,
  hits: readonly Hit[],
  options: ReplaceOptions,
): { text: string; replacements: Replacement[] } {
  const byStart = [...hits].sort((a, b) => a.start - b.start || a.end - b.end)

  // Hits per category decide whether the category gets numbered at all.
  const counts = new Map<Category, number>()
  for (const hit of byStart) counts.set(hit.category, (counts.get(hit.category) ?? 0) + 1)

  const numbers = new Map<Hit, number>()
  if (options.style === 'placeholder' && options.numberPlaceholders) {
    const next = new Map<Category, number>()
    for (const hit of byStart) {
      if ((counts.get(hit.category) ?? 0) > 1) {
        const n = (next.get(hit.category) ?? 0) + 1
        next.set(hit.category, n)
        numbers.set(hit, n)
      }
    }
  }

  const placeholderOf = (hit: Hit): string => {
    const n = numbers.get(hit)
    return n === undefined
      ? `【${PLACEHOLDER_LABEL[hit.category]}】`
      : `【${PLACEHOLDER_LABEL[hit.category]}${n}】`
  }

  const replacements: Replacement[] = []
  const byHit = new Map<Hit, Replacement>()
  for (const hit of byStart) {
    const replacement: Replacement = {
      hit,
      placeholder: placeholderOf(hit),
      preview: options.style === 'mask' ? maskValue(hit.category, hit.value) : placeholderOf(hit),
    }
    replacements.push(replacement)
    byHit.set(hit, replacement)
  }

  // Apply the text edits in descending hit.end order so earlier offsets stay valid.
  let redacted = text
  for (const hit of [...byStart].sort((a, b) => b.end - a.end)) {
    const replacement = byHit.get(hit)
    if (!replacement) continue
    redacted = redacted.slice(0, hit.start) + replacement.preview + redacted.slice(hit.end)
  }

  return { text: redacted, replacements }
}
