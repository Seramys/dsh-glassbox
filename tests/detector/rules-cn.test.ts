import { expect, it } from 'vitest'
import { cnOldIdBirthDateOk, hkIdChecksumOk, twIdChecksumOk, usccChecksumOk } from '../../src/client/detector/checksum.ts'
import { RULES, scanDraft } from '../../src/client/detector/engine.ts'
import { ibanChecksumOk } from '../../src/client/detector/rules/financial.ts'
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

const opts: DetectOptions = { categories: ALL, highEntropy: 'hint' }

/** Rule ids that fire for `text`. */
const ids = (text: string): string[] => scanDraft(text, opts).map((hit) => hit.ruleId)

/** Values reported for one rule id. */
const values = (text: string, ruleId: string): string[] =>
  scanDraft(text, opts)
    .filter((hit) => hit.ruleId === ruleId)
    .map((hit) => hit.value)

// ---------------------------------------------------------------------------
// 手机号
// ---------------------------------------------------------------------------

it('finds phone numbers with spaces, dashes and a country prefix', () => {
  expect(values('电话 13800138000', 'phone.cn')).toEqual(['13800138000'])
  expect(values('电话 138 0013 8000', 'phone.cn')).toEqual(['138 0013 8000'])
  expect(values('电话 138-0013-8000', 'phone.cn')).toEqual(['138-0013-8000'])
  expect(values('电话 +86 13800138000', 'phone.cn')).toEqual(['+86 13800138000'])
  expect(values('电话 +8613800138000', 'phone.cn')).toEqual(['+8613800138000'])
  expect(values('电话 8613800138000', 'phone.cn')).toEqual(['8613800138000'])
})

it('does not treat order numbers or timestamps as phones', () => {
  expect(values('订单 2023123456789', 'phone.cn')).toEqual([])
  expect(values('时间 1699999999999', 'phone.cn')).toEqual([])
  expect(values('编号 A13800138000B', 'phone.cn')).toEqual([])
})

it('finds landline numbers but not arbitrary zero-led digit runs', () => {
  expect(values('固话 010-12345678', 'phone.landline')).toEqual(['010-12345678'])
  expect(values('固话 0755-12345678', 'phone.landline')).toEqual(['0755-12345678'])
  expect(values('编号 099999999999', 'phone.landline')).toEqual([])
})

// ---------------------------------------------------------------------------
// 证件
// ---------------------------------------------------------------------------

it('finds 18-digit IDs and rejects a wrong checksum', () => {
  expect(values('身份证 11010519491231002X', 'id.cn18')).toEqual(['11010519491231002X'])
  expect(values('身份证 110105194912310021', 'id.cn18')).toEqual([])
})

it('verifies the 15-digit legacy ID birth date', () => {
  expect(cnOldIdBirthDateOk('110105491231002')).toBe(true)
  expect(cnOldIdBirthDateOk('110105991331002')).toBe(false)
  expect(cnOldIdBirthDateOk('110105')).toBe(false)
})

it('verifies Hong Kong and Taiwan ID checksums', () => {
  // Built from the algorithm itself: one valid, one off-by-one check digit.
  expect(hkIdChecksumOk('A123456A')).toBe(true)
  expect(hkIdChecksumOk('A123456(9)')).toBe(false)
  expect(twIdChecksumOk('A123456789')).toBe(true)
  expect(twIdChecksumOk('A123456788')).toBe(false)
})

it('finds HK, TW and passport identifiers', () => {
  expect(ids('香港身份证 A123456A')).toContain('id.hk')
  expect(ids('台湾身份证 A123456789')).toContain('id.tw')
  expect(ids('护照 E12345678')).toContain('id.passport.cn')
})

it('finds licence plates only when the pattern is unambiguous', () => {
  expect(values('车牌 京A12345', 'plate.cn')).toEqual(['京A12345'])
  expect(values('不是车牌 ABCDEFG', 'plate.cn')).toEqual([])
})

// ---------------------------------------------------------------------------
// 邮箱
// ---------------------------------------------------------------------------

it('finds email addresses and skips placeholder ones', () => {
  expect(values('联系 zhang.san+work@corp.example.cn', 'email')).toEqual(['zhang.san+work@corp.example.cn'])
  expect(values('邮箱 first_last@sub.domain.com', 'email')).toEqual(['first_last@sub.domain.com'])
  expect(values('邮箱 user@example.com', 'email')).toEqual([])
  expect(values('邮箱 noreply@github.com', 'email')).toEqual([])
  expect(values('邮箱 not-an-email@', 'email')).toEqual([])
})

// ---------------------------------------------------------------------------
// 网络
// ---------------------------------------------------------------------------

it('finds public IPv4 and skips loopback and broadcast', () => {
  expect(values('服务器 203.0.113.42', 'net.ipv4')).toEqual(['203.0.113.42'])
  expect(values('本机 127.0.0.1', 'net.ipv4')).toEqual([])
  expect(values('占位 0.0.0.0', 'net.ipv4')).toEqual([])
  expect(values('广播 255.255.255.255', 'net.ipv4')).toEqual([])
  expect(values('越界 999.1.1.1', 'net.ipv4')).toEqual([])
})

it('downgrades private IPv4 to a hint', () => {
  const hit = scanDraft('内网 192.168.1.10', opts).find((h) => h.ruleId === 'net.ipv4')
  expect(hit?.confidence).toBe('low')
  expect(hit?.defaultChecked).toBe(false)
})

it('finds MAC addresses and skips loopback IPv6', () => {
  expect(values('网卡 00:1A:2B:3C:4D:5E', 'net.mac')).toEqual(['00:1A:2B:3C:4D:5E'])
  expect(values('本机 ::1', 'net.ipv6')).toEqual([])
})

// ---------------------------------------------------------------------------
// 密钥与连接串
// ---------------------------------------------------------------------------

it('finds short passwords and Chinese-labelled secrets', () => {
  expect(values('password: abc123', 'assign')).toEqual(['abc123'])
  expect(values('密码：abc123', 'assign.cn')).toEqual(['abc123'])
  expect(values('密钥=sk-live-9f8e7d6c5b4a', 'assign.cn')).toEqual(['sk-live-9f8e7d6c5b4a'])
  expect(values('口令: 123456', 'assign.cn')).toEqual(['123456'])
})

it('skips placeholder assignments', () => {
  expect(values('password: ${DB_PASSWORD}', 'assign')).toEqual([])
  expect(values('password: <your-password>', 'assign')).toEqual([])
  expect(values('password: null', 'assign')).toEqual([])
})

it('accepts any case for bearer tokens', () => {
  const token = 'A'.repeat(30)
  expect(values(`bearer ${token}`, 'bearer')).toEqual([`bearer ${token}`])
  expect(values(`BEARER ${token}`, 'bearer')).toEqual([`BEARER ${token}`])
  expect(values(`Bearer ${token}`, 'bearer')).toEqual([`Bearer ${token}`])
})

it('finds connection strings with or without a password', () => {
  // The rule deliberately stops at the `@`: the host and path are not secret.
  expect(values('postgres://user:pass@db.local/app', 'dsn')).toEqual(['postgres://user:pass@'])
  expect(values('postgres://user@db.local/app', 'dsn')).toEqual(['postgres://user@'])
  expect(values('redis://cache.local:6379', 'dsn')).toEqual([])
})

// ---------------------------------------------------------------------------
// gitleaks 规则集
// ---------------------------------------------------------------------------

it('finds vendor keys through the ported gitleaks rules', () => {
  // Assembled from fragments: a literal Stripe-shaped key trips GitHub's
  // push protection, which cannot tell a fixture from a real credential.
  const stripe = ['sk', 'live', 'a1B2c3D4e5F6g7H8i9J0k1L2'].join('_')
  expect(ids(`stripe_key = "${stripe}"`)).toContain('gl.stripe-access-token')

  const anthropic = 'sk-ant-api03-' + 'a'.repeat(93) + 'AA'
  expect(ids(`anthropic ${anthropic}`)).toContain('gl.anthropic-api-key')

  const openai = 'sk-aB3dE5fG7hJ9kL2mN4pQ6rS8'
  expect(ids(`openai ${openai}`)).toContain('key.openai')

  // GitHub tokens are claimed by the hand-written rule first; it reports the
  // same span with a more readable id than gitleaks' generic one.
  const github = 'ghp_' + 'aB3dE5fG7hJ9kL2mN4pQ6rS8tU0vW1xY2zA4cB6dE8fG'.slice(0, 36)
  expect(ids(`github ${github}`)).toContain('key.github')
})

it('does not fire gitleaks rules on bare hex digests', () => {
  const sha1 = '3f786850e387550fdab836ed7e6dc881de23001b'
  const sha256 = 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'
  expect(scanDraft(`sha1 ${sha1}\nsha256 ${sha256}`, opts)).toHaveLength(0)
})

it('redacts only the captured secret, not the surrounding context', () => {
  const secret = ['sk', 'live', 'a1B2c3D4e5F6g7H8i9J0k1L2'].join('_')
  const text = `stripe_key = "${secret}"`
  const hit = scanDraft(text, opts).find((h) => h.ruleId === 'gl.stripe-access-token')!
  expect(hit).toBeDefined()
  expect(hit.value.startsWith(['sk', 'live', ''].join('_'))).toBe(true)
  expect(hit.value.endsWith('\n')).toBe(false)
  expect(text.slice(hit.start, hit.end)).toBe(hit.value)
})

// ---------------------------------------------------------------------------
// 关掉某类就不该再报
// ---------------------------------------------------------------------------

it('respects the category switches', () => {
  const off = (category: Category): DetectOptions => ({
    categories: { ...ALL, [category]: false },
    highEntropy: 'hint',
  })
  expect(scanDraft('a@b.cn', off('email')).some((h) => h.category === 'email')).toBe(false)
  expect(scanDraft('203.0.113.42', off('network')).some((h) => h.category === 'network')).toBe(false)
  expect(scanDraft('车牌 京A12345', off('identity')).some((h) => h.category === 'identity')).toBe(false)
})

// ---------------------------------------------------------------------------
// 国内云厂商、IM webhook 与带标签 PII
// ---------------------------------------------------------------------------

it('finds Chinese cloud access keys', () => {
  const aliyun = 'LTAI' + 'aB3dE5fG7hJ9kL2mN4pQ'
  expect(values(`accessKeyId = "${aliyun}"`, 'key.aliyun')).toEqual([aliyun])
  const tencent = 'AKID' + 'aB3dE5fG7hJ9kL2mN4pQ6rS8'
  expect(values(`SecretId: ${tencent}`, 'key.tencent')).toEqual([tencent])
})

it('finds IM group-robot webhooks', () => {
  const wecom = 'https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=12345678-1234-1234-1234-123456789012'
  expect(values(`webhook ${wecom}`, 'webhook.wecom')).toHaveLength(1)
  const ding = 'https://oapi.dingtalk.com/robot/send?access_token=' + 'a'.repeat(64)
  expect(values(`webhook ${ding}`, 'webhook.dingtalk')).toHaveLength(1)
  const feishu = 'https://open.feishu.cn/open-apis/bot/v2/hook/12345678-1234-1234-1234-123456789012'
  expect(values(`webhook ${feishu}`, 'webhook.feishu')).toHaveLength(1)
})

it('finds labelled Chinese PII and skips unlabelled prose', () => {
  expect(values('姓名：张三', 'pii.name.cn')).toEqual(['张三'])
  expect(values('联系人: 欧阳娜娜', 'pii.name.cn')).toEqual(['欧阳娜娜'])
  expect(values('地址：北京市朝阳区建国路88号', 'pii.address.cn')).toEqual(['北京市朝阳区建国路88号'])
  expect(values('微信：zhangsan_2024', 'pii.wechat')).toEqual(['微信：zhangsan_2024'])
  expect(values('QQ号：123456789', 'pii.qq')).toEqual(['123456789'])
  expect(values('学号：2021012345', 'pii.student-no')).toEqual(['2021012345'])
  expect(values('今天下午三点开会', 'pii.name.cn')).toEqual([])
})

it('finds credentials embedded in URLs', () => {
  expect(values('https://user:pass@example.com/path', 'web.url.credentials')).toHaveLength(1)
  expect(values('https://example.com/path', 'web.url.credentials')).toEqual([])
})

it('verifies the unified social credit code checksum', () => {
  expect(usccChecksumOk('91350100M000100Y43')).toBe(true)
  expect(usccChecksumOk('91350100M000100Y44')).toBe(false)
  expect(usccChecksumOk('not-a-code')).toBe(false)
})

// ---------------------------------------------------------------------------
// 误报防线（回归语料）
// ---------------------------------------------------------------------------

it('does not fire on documentation, templates and lookalikes', () => {
  const cases = [
    'npm_config_//registry.npmjs.org/:_authToken=${NPM_TOKEN}',
    'docker secret create my_secret ./secret.txt',
    'OPENAI_API_KEY=your-key-here',
    'DB_PASSWORD=<password>',
    'api_key: "your_api_key_here"',
    'How to rotate your API keys safely',
    '// TODO: replace the hardcoded token with an env var',
    'Authorization: Bearer <token>',
    'JWT 由 header.payload.signature 三部分组成',
    'kind: Secret\nmetadata:\n  name: db-creds\ndata:\n  password: ""',
    "const re = /sk-[A-Za-z0-9]{20,}/g",
    "const FAKE_KEY = 'sk-test-0000000000000000000000'",
    'git remote add origin git@github.com:owner/repo.git',
    'ssh -i ~/.ssh/id_ed25519 user@host',
    '2023-12-15 10:00:00 - 2023-12-16 18:30:00',
    '身份证号码第 7-14 位是出生日期，例如 19900101。',
    'IPv4 地址范围是 0.0.0.0 到 255.255.255.255。',
    'https://api.example.com/v1/chat/completions',
    'data:text/plain;base64,SGVsbG8gV29ybGQ=',
    'Error: connect ECONNREFUSED 127.0.0.1:5432',
    'CREATE TABLE users (id SERIAL PRIMARY KEY, email TEXT);',
    '{"dependencies":{"react":"^18.2.0"},"scripts":{"build":"tsup"}}',
  ]
  for (const text of cases) {
    expect(scanDraft(text, opts), text).toHaveLength(0)
  }
})

it('still reports a private IP as an unchecked hint', () => {
  const hits = scanDraft('内网地址 192.168.1.1', opts)
  expect(hits).toHaveLength(1)
  expect(hits[0]!.confidence).toBe('low')
  expect(hits[0]!.defaultChecked).toBe(false)
})

// ---------------------------------------------------------------------------
// 金融：IBAN 与加密货币
// ---------------------------------------------------------------------------

it('verifies IBAN mod-97 and finds valid ones', () => {
  expect(ibanChecksumOk('GB82WEST12345698765432')).toBe(true)
  expect(ibanChecksumOk('GB82WEST12345698765433')).toBe(false)
  expect(ibanChecksumOk('DE89370400440532013000')).toBe(true)
  expect(values('IBAN GB82WEST12345698765432', 'bank.iban')).toEqual(['GB82WEST12345698765432'])
})

it('finds crypto addresses only when they are not plain digits', () => {
  expect(values('btc 1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa', 'crypto.btc')).toHaveLength(1)
  expect(values('eth 0x742d35Cc6634C0532925a3b844Bc454e4438f44e', 'crypto.eth')).toHaveLength(1)
  expect(values('order 123456789012345678901234567890', 'crypto.btc')).toEqual([])
})

it('finds a labelled BIP-39 mnemonic', () => {
  const phrase = 'abandon ability able about above absent absorb abstract absurd abuse access accident'
  expect(values(`mnemonic: ${phrase}`, 'crypto.mnemonic')).toEqual([phrase])
})

// ---------------------------------------------------------------------------
// 国际号码
// ---------------------------------------------------------------------------

it('finds international numbers with an explicit country code', () => {
  expect(values('call +44 20 7946 0958', 'phone.e164')).toEqual(['+44 20 7946 0958'])
  // A `+1` number is E.164; the local-format rule does not also claim it.
  expect(values('call +1 415 555 0132', 'phone.us')).toEqual([])
  expect(values('phone (415) 555-0132', 'phone.us')).toEqual(['(415) 555-0132'])
  expect(values('phone 020 7946 0958', 'phone.uk')).toEqual(['020 7946 0958'])
  // +86 由中国规则接管，E.164 不重复报
  expect(values('phone +86 13800138000', 'phone.e164')).toEqual([])
})

// ---------------------------------------------------------------------------
// 海外个人标识与更多 PII
// ---------------------------------------------------------------------------

it('finds overseas identifiers', () => {
  expect(values('SSN 123-45-6789', 'id.us.ssn')).toHaveLength(1)
  expect(values('SSN 000-45-6789', 'id.us.ssn')).toEqual([])
  expect(values('NINO AB123456C', 'id.uk.nino')).toHaveLength(1)
  expect(values('주민번호 901231-1234567', 'id.kr.rrn')).toHaveLength(1)
  expect(values('VAT DE123456789', 'id.eu.vat')).toHaveLength(1)
})

it('finds labelled medical, insurance and securities numbers', () => {
  expect(values('病历号：A12345678', 'pii.medical')).toEqual(['A12345678'])
  expect(values('保单号：P123456789', 'pii.insurance')).toEqual(['P123456789'])
  expect(values('证券账户：A123456789', 'pii.securities')).toEqual(['A123456789'])
})

it('prefers a labelled rule over a bare shape on the same span', () => {
  // `A123456789` also looks like a Taiwan ID; the labelled rule must win.
  const hits = scanDraft('证券账户：A123456789', opts)
  expect(hits).toHaveLength(1)
  expect(hits[0]!.ruleId).toBe('pii.securities')
})

// ---------------------------------------------------------------------------
// URL 查询参数与更多 webhook
// ---------------------------------------------------------------------------

it('finds secrets in URL query strings', () => {
  expect(values('https://api.x.com/v1?token=abcdef1234567890', 'web.url.query-secret')).toEqual(['abcdef1234567890'])
  expect(values('https://api.x.com/v1?q=hello', 'web.url.query-secret')).toEqual([])
})

it('finds Slack incoming webhooks', () => {
  // Built from parts: a literal webhook URL trips GitHub's push protection.
  const url = ['https://hooks.slack.com/services', 'T00000000', 'B00000000', 'X'.repeat(24)].join('/')
  expect(values(`hook ${url}`, 'webhook.slack')).toHaveLength(1)
})

// ---------------------------------------------------------------------------
// 更多厂商密钥
// ---------------------------------------------------------------------------

it('finds Azure, DigitalOcean and npm tokens', () => {
  const azure = 'AccountKey=' + 'A'.repeat(60) + '=='
  expect(values(azure, 'key.azure-storage')).toHaveLength(1)
  expect(values('dop_v1_' + 'a'.repeat(64), 'key.digitalocean')).toHaveLength(1)
  expect(values('npm_' + 'aB3dE5fG7hJ9kL2mN4pQ6rS8tU0vW1xY2zA4cB6dE8fG'.slice(0, 36), 'key.npm')).toHaveLength(1)
})

// ---------------------------------------------------------------------------
// 规则库结构不变量
// ---------------------------------------------------------------------------

it('keeps the library at full label coverage', () => {
  const unlabelled = RULES.filter((rule) => rule.label === undefined).map((rule) => rule.id)
  expect(unlabelled).toEqual([])
})

it('has no rule whose validate always rejects its own pattern', () => {
  // A pattern whose every match is discarded by `validate` is dead weight and
  // usually a sign the pattern and the check disagree.
  const samples: Record<string, string> = {
    'id.permits': 'C12345678',
    'id.ca.sin': 'SIN 046 454 286',
    'phone.us': '(415) 555-0132',
    'phone.e164': '+44 20 7946 0958',
  }
  for (const [id, text] of Object.entries(samples)) {
    const rule = RULES.find((candidate) => candidate.id === id)
    expect(rule, id).toBeDefined()
    expect(scanDraft(text, opts).some((hit) => hit.ruleId === id), `${id} is dead`).toBe(true)
  }
})

// ---------------------------------------------------------------------------
// 熵门：形状像密钥但内容无信息
// ---------------------------------------------------------------------------

it('rejects repeated or sequential key bodies', () => {
  expect(values('sk-' + 'a'.repeat(30), 'key.openai')).toEqual([])
  expect(values('ghp_' + '0'.repeat(36), 'key.github')).toEqual([])
  expect(values('sk-0123456789012345678901234567890', 'key.openai')).toEqual([])
})

it('still accepts a key body with real variety', () => {
  const body = 'aB3dE5fG7hJ9kL2mN4pQ6rS8tU0vW1xY2zA4cB6dE8fG'
  expect(values(`sk-${body}`, 'key.openai')).toEqual([`sk-${body}`])
})

it('does not attribute a plain password field to a vendor file rule', () => {
  // gitleaks scopes hashicorp-tf-password to *.tf; a draft has no filename,
  // so that rule is not ported at all and the generic rule reports instead.
  const text = 'data:\n  password: "cGFzc3dvcmQ="'
  const hits = scanDraft(text, opts)
  expect(hits.every((hit) => !hit.ruleId.startsWith('gl.hashicorp'))).toBe(true)
  expect(hits.some((hit) => hit.ruleId === 'assign')).toBe(true)
})
