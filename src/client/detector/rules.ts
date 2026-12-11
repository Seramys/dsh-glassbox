import { cnIdAreaOk, cnIdBirthDateOk, cnIdChecksumOk, luhnValid } from './checksum.ts'
import type { Rule } from './types.ts'

/**
 * The 12 table rules from design §8. High-entropy detection (`suspicious`)
 * is not a table rule — it lives in engine.ts.
 *
 * phone / id / bank use the `(?<![0-9A-Za-z])` / `(?![0-9A-Za-z])` edge
 * lookarounds so a match can never sit inside a longer alphanumeric token
 * (order numbers, timestamps, UUIDs, hex hashes).
 */
export const RULES: Rule[] = [
  {
    id: 'phone.cn',
    category: 'phone',
    confidence: 'high',
    defaultChecked: true,
    // v1: contiguous 11 digits, optional `+86` / `86` prefix (3-4-4 spacing is v1.1).
    pattern: /(?<![0-9A-Za-z])(?:\+?86)?1[3-9]\d{9}(?![0-9A-Za-z])/g,
  },
  {
    id: 'id.cn18',
    category: 'idcard',
    confidence: 'high',
    defaultChecked: true,
    pattern: /(?<![0-9A-Za-z])\d{17}[0-9Xx](?![0-9A-Za-z])/g,
    validate: (value) => cnIdChecksumOk(value) && cnIdBirthDateOk(value),
    // GB/T 2260 area code outside the current set: still reported, downgraded to medium.
    confidenceFor: (value) => (cnIdAreaOk(value) ? 'high' : 'medium'),
  },
  {
    id: 'bank.cn',
    category: 'bankcard',
    confidence: 'medium',
    defaultChecked: true,
    // 13–19 contiguous digits whose first digit is 2–6, Luhn-checked.
    pattern: /(?<![0-9A-Za-z])[2-6]\d{12,18}(?![0-9A-Za-z])/g,
    validate: (value) => luhnValid(value) && value.charAt(0) >= '2' && value.charAt(0) <= '6',
  },
  {
    id: 'key.openai',
    category: 'apikey',
    confidence: 'high',
    defaultChecked: true,
    pattern: /(?<![0-9A-Za-z])sk-[A-Za-z0-9_-]{20,}/g,
    exclude: (value) => /^sk-(x{4,}|test|your|example)/i.test(value),
  },
  {
    id: 'key.github',
    category: 'apikey',
    confidence: 'high',
    defaultChecked: true,
    pattern: /(?<![0-9A-Za-z])(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{40,})/g,
  },
  {
    id: 'key.aws',
    category: 'apikey',
    confidence: 'high',
    defaultChecked: true,
    // AKIA access-key id, or an `aws_secret_access_key` assignment — group 1
    // keeps only the assigned secret value; for AKIA the group does not
    // participate, and the engine falls back to the whole match.
    pattern: /(?<![0-9A-Za-z])(?:AKIA[0-9A-Z]{16}|aws_secret_access_key[ \t]*[:=][ \t]*['"]?([A-Za-z0-9/+=]{16,}))/g,
    group: 1,
    exclude: (value) => /^x{4,}$|^(?:test|your|example)/i.test(value),
  },
  {
    id: 'key.slackgoogle',
    category: 'apikey',
    confidence: 'high',
    defaultChecked: true,
    // One combined rule for Slack `xox…` and Google `AIza…` (design §8 row 6).
    pattern: /(?<![0-9A-Za-z])(?:xox[abprs]-[A-Za-z0-9-]{10,}|AIza[0-9A-Za-z_-]{35})/g,
  },
  {
    id: 'jwt',
    category: 'apikey',
    confidence: 'high',
    defaultChecked: true,
    pattern: /eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}/g,
  },
  {
    id: 'pem',
    category: 'pem',
    confidence: 'high',
    defaultChecked: true,
    pattern: /-----BEGIN [A-Z0-9 ]*PRIVATE KEY-----[\s\S]*?-----END [A-Z0-9 ]*PRIVATE KEY-----/g,
  },
  {
    id: 'dsn',
    category: 'dsn',
    confidence: 'high',
    defaultChecked: true,
    pattern: /(?:mongodb(?:\+srv)?|postgres(?:ql)?|mysql|redis|amqp|mssql):\/\/[^\s:@/]+:[^\s@/]+@/g,
  },
  {
    id: 'assign',
    category: 'secret',
    confidence: 'medium',
    defaultChecked: true,
    // Group 1 covers only the assigned value, never the `name =` part.
    pattern: /(?:api[_-]?key|apikey|secret|token|password|passwd|pwd|access[_-]?key)\s*[:=]\s*['"]?([A-Za-z0-9_\-./+=]{12,})/g,
    group: 1,
    exclude: (value) => /\$\{|^<|^your_|x{4,}|\*{3,}|^\d+$/i.test(value),
  },
  {
    id: 'bearer',
    category: 'apikey',
    confidence: 'medium',
    defaultChecked: true,
    pattern: /Bearer\s+[A-Za-z0-9._~+/-]{20,}={0,2}/g,
  },
]
