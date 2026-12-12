import { expect, it } from 'vitest'
import { scanDraft } from '../../src/client/detector/engine.ts'
import { cnIdChecksumChar } from '../../src/client/detector/checksum.ts'
import type { DetectOptions } from '../../src/client/detector/types.ts'
const ALL: DetectOptions['categories'] = { phone: true, idcard: true, bankcard: true, crypto: true, dictionary: true, email: true, network: true, identity: true, apikey: true, secret: true, pem: true, dsn: true, suspicious: true }
const opts = { categories: ALL, highEntropy: 'hint' as const }

it('flags each category', () => {
  const text = [
    '电话 13800138000', '身份证 11010519491231002X', '卡 4111111111111111',
    'key sk-aB3dE5fG7hJ9kL2mN4pQ6rS8', 'ghp_' + 'aB3dE5fG7hJ9kL2mN4pQ6rS8tU0vW1xY2zA4cB6dE8fG'.slice(0, 36),
    '-----BEGIN RSA PRIVATE KEY-----\nMIIE\n-----END RSA PRIVATE KEY-----',
    'postgres://user:pass@db.local/app', 'api_key = "abcd1234efgh5678"',
  ].join('\n')
  const ids = scanDraft(text, opts).map(h => h.ruleId)
  expect(ids).toEqual(expect.arrayContaining(['phone.cn','id.cn18','bank.cn','key.openai','key.github','pem','dsn','assign']))
})
it('does not flag common false positives', () => {
  const text = ['订单 2023123456789', 'ts 1699999999999', 'id 550e8400-e29b-41d4-a716-446655440000', 'sha 3f786850e387550fdab836ed7e6dc881de23001b', 'sk-xxxxxxxxxxxxxxxxxxxx', 'your_api_key_here_please_change', 'sha256:abcdef0123456789abcdef0123456789'].join('\n')
  expect(scanDraft(text, opts)).toHaveLength(0)
})
it('groups same value and prefers the most specific rule for overlaps', () => {
  const hits = scanDraft('13800138000 / 13800138000', opts)
  expect(hits).toHaveLength(2)
  const gh = 'ghp_' + 'aB3dE5fG7hJ9kL2mN4pQ6rS8tU0vW1xY2zA4cB6dE8fG'.slice(0, 36)
  expect(scanDraft(gh, opts)).toHaveLength(1)
  expect(scanDraft(gh, opts)[0]!.ruleId).toBe('key.github')
})
it('respects disabled categories and the per-category cap', () => {
  expect(scanDraft('13800138000', { categories: { ...ALL, phone: false }, highEntropy: 'hint' })).toHaveLength(0)
  const many = Array.from({ length: 60 }, (_, i) => `1380013${String(i).padStart(4, '0')}`).join(' ')
  expect(scanDraft(many, opts).length).toBeLessThanOrEqual(50)
})
it('excludes hashes and embedded assets from entropy hints', () => {
  const token = 'Ab3dE5fG7hJ9kL2mN4pQ6rS8tV0wX1yZA2bC3dE4fG5hJ7kL9mN2pQ4rS6tV8wX0yZ'
  const suspicious = (text: string) => scanDraft(text, opts).filter(h => h.category === 'suspicious')
  expect(suspicious(token)).toHaveLength(1)
  expect(suspicious(`integrity=${token}`)).toHaveLength(0)
  expect(suspicious(`sha256:${token}`)).toHaveLength(0)
  expect(suspicious(`data:image/png;base64,${token}`)).toHaveLength(0)
})
it('downgrades an unlikely area code to medium and honors highEntropy=off', () => {
  const base = '99010519491231002'
  const id = base + cnIdChecksumChar(base)
  expect(scanDraft(id, opts).find(h => h.ruleId === 'id.cn18')?.confidence).toBe('medium')
  const token = 'A'.repeat(32) + 'b3dE5fG7hJ9kL2mN4pQ6rS8tV0wX1yZ'
  expect(scanDraft(token, { ...opts, highEntropy: 'off' }).filter(h => h.category === 'suspicious')).toHaveLength(0)
})
