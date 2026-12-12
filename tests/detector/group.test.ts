import { expect, it } from 'vitest'
import { scanDraft } from '../../src/client/detector/engine.ts'
import { groupHits } from '../../src/client/detector/group.ts'
import type { DetectOptions } from '../../src/client/detector/types.ts'

const ALL: DetectOptions['categories'] = { phone: true, idcard: true, bankcard: true, crypto: true, dictionary: true, email: true, network: true, identity: true, apikey: true, secret: true, pem: true, dsn: true, suspicious: true }
const opts = { categories: ALL, highEntropy: 'hint' as const }

it('merges same value with count and first preview', () => {
  const hits = scanDraft('13800138000 和 13800138000', opts)
  const groups = groupHits(hits)
  expect(groups).toHaveLength(1)
  expect(groups[0]).toMatchObject({ category: 'phone', count: 2, preview: '138****8000', defaultChecked: true })
})
