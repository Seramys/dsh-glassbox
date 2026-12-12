import { expect, it } from 'vitest'
import { scanDraft } from '../../src/client/detector/engine.ts'
import { buildReplacement } from '../../src/client/detector/replace.ts'
import type { DetectOptions } from '../../src/client/detector/types.ts'
const ALL: DetectOptions['categories'] = { phone: true, idcard: true, bankcard: true, crypto: true, dictionary: true, email: true, network: true, identity: true, apikey: true, secret: true, pem: true, dsn: true, suspicious: true }
const opts = { categories: ALL, highEntropy: 'hint' as const }

it('replaces in reverse order and numbers duplicates', () => {
  const text = 'A 13800138000 B 13900139000 C'
  const hits = scanDraft(text, opts)
  const out = buildReplacement(text, hits, { style: 'placeholder', numberPlaceholders: true })
  expect(out.text).toBe('A 【手机号1】 B 【手机号2】 C')
  expect(out.replacements.map(r => r.placeholder)).toEqual(['【手机号1】', '【手机号2】'])
})
it('mask style uses maskValue previews and no numbering when off', () => {
  const text = '13800138000 13800138000'
  const out = buildReplacement(text, scanDraft(text, opts), { style: 'mask', numberPlaceholders: false })
  expect(out.text).toBe('138****8000 138****8000')
  expect(out.replacements[0]!.preview).toBe('138****8000')
})
