/**
 * 金融标识：银行卡、IBAN、加密货币地址。
 *
 * 银行卡靠 Luhn 自证；IBAN 靠 mod-97；加密货币地址靠固定前缀与长度。
 * 三类都是"要么完全匹配、要么完全不匹配"，不需要额外的上下文判断。
 */
import { luhnValid } from '../checksum.ts'
import type { Rule } from '../types.ts'

export const FINANCIAL_RULES: Rule[] = [
  // ---------------------------------------------------------------------
  // 银行卡
  // ---------------------------------------------------------------------
  {
    id: 'bank.cn',
    label: '银行卡',
    category: 'bankcard',
    confidence: 'medium',
    defaultChecked: true,
    // 13–19 位、首位 2–6、Luhn 通过。
    pattern: /(?<![0-9A-Za-z])[2-6]\d{12,18}(?![0-9A-Za-z])/g,
    validate: luhnValid,
  },
  {
    id: 'bank.iban',
    label: 'IBAN',
    category: 'bankcard',
    confidence: 'high',
    defaultChecked: true,
    // IBAN：2 位国家码 + 2 位校验 + 最长 30 位 BBAN；分组写法允许空格。
    pattern: /(?<![0-9A-Za-z])[A-Z]{2}\d{2}(?:[ ]?[A-Z0-9]{4}){2,7}(?:[ ]?[A-Z0-9]{1,4})?(?![0-9A-Za-z])/g,
    validate: ibanChecksumOk,
  },

  // ---------------------------------------------------------------------
  // 加密货币
  // ---------------------------------------------------------------------
  {
    id: 'crypto.btc',
    reason: 'shape',
    label: '比特币地址',
    category: 'crypto',
    confidence: 'medium',
    defaultChecked: false,
    // Base58 的 1…/3… 与 bech32 的 bc1…
    pattern: /(?<![0-9A-Za-z])(?:bc1[a-z0-9]{25,62}|[13][a-km-zA-HJ-NP-Z1-9]{25,34})(?![0-9A-Za-z])/g,
    // Base58 地址带校验位，这里用长度 + 字符集 + 排除全数字近似。
    validate: (value) => !/^\d+$/.test(value),
  },
  {
    id: 'crypto.eth',
    reason: 'shape',
    label: '以太坊地址',
    category: 'crypto',
    confidence: 'medium',
    defaultChecked: false,
    // 0x + 40 位十六进制；全小写或全大写才算（混合大小写是 EIP-55 校验和）。
    pattern: /(?<![0-9A-Za-z])0x[0-9a-fA-F]{40}(?![0-9A-Za-z])/g,
  },
  {
    id: 'crypto.mnemonic',
    reason: 'shape',
    label: '助记词',
    category: 'secret',
    confidence: 'high',
    defaultChecked: true,
    // BIP-39 助记词：带标签的 12/15/18/21/24 个英文单词。
    pattern: /(?:助记词|助记短语|mnemonic|seed phrase|recovery phrase)\s*[:：=]?\s*((?:[a-z]{3,8}[ \t]+){11,23}[a-z]{3,8})/gi,
    group: 1,
  },
]

/**
 * IBAN mod-97 check (ISO 13616): move the first four characters to the end,
 * map letters to 10–35, and the whole number must be ≡ 1 (mod 97).
 * @param value - candidate with optional spaces.
 * @returns whether the check digits are valid.
 */
export function ibanChecksumOk(value: string): boolean {
  const compact = value.replace(/\s/g, '').toUpperCase()
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{10,30}$/.test(compact)) return false
  const rearranged = compact.slice(4) + compact.slice(0, 4)
  let remainder = 0
  for (const ch of rearranged) {
    const chunk = /[A-Z]/.test(ch) ? String(ch.charCodeAt(0) - 55) : ch
    for (const digit of chunk) remainder = (remainder * 10 + Number(digit)) % 97
  }
  return remainder === 1
}
