/**
 * 国际号码：E.164 手机号、北美号码、国际银行卡。
 *
 * 中国号码在 personal.ts 里单独处理（有区号与号段知识）；这里只做
 * "带国际区号的号码"——`+44 20 7946 0958` 这类。不带 `+` 的本地号码
 * 一律不认，因为裸数字串在任何语言里都可能是订单号。
 */
import type { Rule } from '../types.ts'

export const INTERNATIONAL_RULES: Rule[] = [
  {
    id: 'phone.e164',
    reason: 'shape',
    label: '国际号码',
    category: 'phone',
    confidence: 'medium',
    defaultChecked: false,
    // `+` 国家码（1–3 位）+ 6–14 位号码，允许空格、短横、括号分组。
    // 中国号码由 phone.cn 先报，这里排除 +86 避免重复。
    pattern: /(?<![0-9A-Za-z+])\+(?!86\b)(\d{1,3}(?:[-\s]?\(?\d{1,4}\)?){2,5})(?![0-9A-Za-z])/g,
    validate: (value) => {
      const digits = value.replace(/[^\d]/g, '')
      // E.164 总长 7–15 位（不含 +）。
      return digits.length >= 7 && digits.length <= 15
    },
  },
  {
    id: 'phone.us',
    reason: 'shape',
    label: '北美号码',
    category: 'phone',
    confidence: 'medium',
    defaultChecked: false,
    // 北美号码 `(415) 555-0132` / `415-555-0132`：区号与交换码首位不能是 0/1。
    pattern: /(?<![0-9A-Za-z])\(?([2-9]\d{2})\)?[-\s]?([2-9]\d{2})[-\s]?(\d{4})(?![0-9A-Za-z])/g,
    // 中国客服号 `400-800-8888` / `800-810-8888` 形状与北美号码一致；
    // 前者是 400/800 开头，后者是 800 开头，都不可能是北美区号。
    exclude: (value) => /^\(?(?:400|800|888|999)/.test(value),
  },
  {
    id: 'phone.uk',
    reason: 'shape',
    label: '英国号码',
    category: 'phone',
    confidence: 'medium',
    defaultChecked: false,
    // 英国号码：+44 已由 e164 覆盖，这里认 `020 7946 0958` 这种本地写法
    // （区号后固定 8 位，常见 4-4 或 3-4-4 分组）。
    pattern: /(?<![0-9A-Za-z])0(?:1\d{3}|2\d|3\d{2}|7\d{3}|8\d{3})[-\s]?\d{3,4}[-\s]?\d{4}(?![0-9A-Za-z])/g,
  },
]
