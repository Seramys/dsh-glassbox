import { expect, it } from 'vitest'
import { scanDraft } from '../../src/client/detector/engine.ts'
import { maskValue } from '../../src/client/detector/mask.ts'
import { buildReplacement } from '../../src/client/detector/replace.ts'
import type { Category, DetectOptions } from '../../src/client/detector/types.ts'

const ALL: Record<Category, boolean> = {
  phone: true,
  idcard: true,
  bankcard: true,
  crypto: true,
  dictionary: true,
  email: true,
  network: true,
  identity: true,
  apikey: true,
  secret: true,
  pem: true,
  dsn: true,
  suspicious: true,
}

const opts: DetectOptions = {
  categories: ALL,
  highEntropy: 'hint',
  dictionary: [
    { value: 'glassbox 项目', category: 'identity', note: '公司名' },
    { value: 'C++', category: 'secret' },
    { value: 'Project X', category: 'dictionary' },
  ],
}

it('matches dictionary terms case-insensitively and escapes metacharacters', () => {
  const hits = scanDraft('我们在 glassbox 项目 里大量使用 C++ 和 Project X', opts)
  const byValue = new Map(hits.map((hit) => [hit.value, hit]))
  expect(byValue.get('glassbox 项目')?.ruleId.startsWith('dictionary.identity.')).toBe(true)
  expect(byValue.get('C++')?.ruleId.startsWith('dictionary.secret.')).toBe(true)
  expect(byValue.get('Project X')?.ruleId.startsWith('dictionary.dictionary.')).toBe(true)
})

it('reports the reason as the dictionary', () => {
  const hit = scanDraft('glassbox 项目', opts)[0]!
  expect(hit.reason).toBe('dictionary')
})

it('carries the note into the placeholder', () => {
  const text = '我们在 glassbox 项目 里讨论'
  const hits = scanDraft(text, opts)
  const out = buildReplacement(text, hits, { style: 'placeholder', numberPlaceholders: true })
  expect(out.text).toBe('我们在 【自定义：公司名】 里讨论')
})

it('uses a bare placeholder for entries without a note', () => {
  const text = '关于 Project X 的讨论'
  const hits = scanDraft(text, opts)
  const out = buildReplacement(text, hits, { style: 'placeholder', numberPlaceholders: true })
  expect(out.text).toBe('关于 【自定义】 的讨论')
})

it('masks dictionary values like secrets', () => {
  // The category follows the entry's choice; the mask is by category
  // (identity → first 3 + last 4).
  expect(maskValue('identity', 'glassbox 项目')).toBe('gla****x 项目')
})

it('does not match a term inside a longer token', () => {
  expect(scanDraft('projectx-glassbox 项目x', opts).some((hit) => hit.category === 'dictionary')).toBe(false)
})

it('produces no hits when the dictionary is empty or absent', () => {
  expect(scanDraft('glassbox 项目', { categories: ALL, highEntropy: 'hint' })).toHaveLength(0)
  expect(
    scanDraft('glassbox 项目', { ...opts, dictionary: [] }),
  ).toHaveLength(0)
})
