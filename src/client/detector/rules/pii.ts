/**
 * 带标签的中文 PII 与海外个人标识。
 *
 * 规则方案的边界在这里最清楚：无标签的"张三今天来公司"认不出来，但
 * `姓名：张三` 这类写法几乎没有歧义。所以这一族全部要求标签，宁可漏报
 * 也不误报——误报会让用户关掉整个插件。
 */
import { luhnValid } from '../checksum.ts'
import type { Rule } from '../types.ts'

/** 中文标签 → 值。标签与值之间允许冒号、等号、空格。 */
function labelled(labels: string, valuePattern: string, flags = ''): RegExp {
  return new RegExp(`(?:${labels})\\s*[:：=]?\\s*(${valuePattern})`, flags)
}

export const PII_RULES: Rule[] = [
  // ---------------------------------------------------------------------
  // 中文 PII
  // ---------------------------------------------------------------------
  {
    id: 'pii.name.cn',
    label: '中文姓名',
    anchored: true,
    category: 'identity',
    confidence: 'medium',
    defaultChecked: true,
    // 姓名标签后紧跟 2–4 个汉字。
    pattern: labelled('姓名|名字|真实姓名|联系人|收件人|客户名|用户名|开户名|持卡人', '[\\u4e00-\\u9fa5]{2,4}(?![\\u4e00-\\u9fa5])', 'g'),
    group: 1,
  },
  {
    id: 'pii.address.cn',
    label: '中文地址',
    anchored: true,
    category: 'identity',
    confidence: 'medium',
    defaultChecked: true,
    // 地址到标点为止，至少 6 个字。
    pattern: labelled('地址|住址|收货地址|家庭住址|寄件地址|办公地址', '[\\u4e00-\\u9fa5A-Za-z0-9#\\-号栋室楼层单元路街道镇乡村区县市省]{6,60}', 'g'),
    group: 1,
  },
  {
    id: 'pii.wechat',
    label: '微信号',
    anchored: true,
    category: 'identity',
    confidence: 'medium',
    defaultChecked: true,
    // wxid_ 固定前缀，或"微信："后跟 6–20 位账号。
    pattern: /(?<![0-9A-Za-z])(?:wxid_[A-Za-z0-9_-]{10,}|(?:微信号|微信)\s*[:：]\s*[A-Za-z][A-Za-z0-9_-]{5,19})(?![0-9A-Za-z])/gi,
  },
  {
    id: 'pii.qq',
    label: 'QQ 号',
    anchored: true,
    category: 'identity',
    confidence: 'medium',
    defaultChecked: true,
    // QQ 号必须带标签：裸 5–11 位数字误报太高。
    pattern: /(?:QQ号?|企鹅号)\s*[:：]?\s*(\d{5,11})(?!\d)/gi,
    group: 1,
  },
  {
    id: 'pii.student-no',
    label: '学号/工号',
    anchored: true,
    category: 'identity',
    confidence: 'medium',
    defaultChecked: false,
    // 学号/工号/员工号/工牌号：带标签的字母数字串。
    pattern: /(?:学号|工号|员工号|工牌号|员工编号|员工工号)\s*[:：]?\s*([A-Za-z0-9-]{4,20})(?![A-Za-z0-9-])/g,
    group: 1,
  },
  {
    id: 'pii.medical',
    label: '病历/医保号',
    anchored: true,
    category: 'identity',
    confidence: 'medium',
    defaultChecked: false,
    // 病历号/医保卡号/就诊卡号。
    pattern: /(?:病历号|医保卡号?|社保卡号?|就诊卡号?|住院号)\s*[:：]?\s*([A-Za-z0-9-]{6,24})(?![A-Za-z0-9-])/g,
    group: 1,
  },
  {
    id: 'pii.insurance',
    label: '保单号',
    anchored: true,
    category: 'identity',
    confidence: 'medium',
    defaultChecked: false,
    // 保单号/保险单号。
    pattern: /(?:保单号|保险单号|投保单号)\s*[:：]?\s*([A-Za-z0-9-]{8,24})(?![A-Za-z0-9-])/g,
    group: 1,
  },
  {
    id: 'pii.securities',
    label: '证券账户',
    anchored: true,
    category: 'identity',
    confidence: 'medium',
    defaultChecked: false,
    // 证券账户/资金账号。
    pattern: /(?:证券账户|资金账号|股东代码|证券账号)\s*[:：]?\s*([A-Za-z0-9]{8,20})(?![A-Za-z0-9])/g,
    group: 1,
  },

  // ---------------------------------------------------------------------
  // 海外个人标识
  // ---------------------------------------------------------------------
  {
    id: 'id.us.ssn',
    label: '美国 SSN',
    anchored: true,
    category: 'identity',
    confidence: 'medium',
    defaultChecked: false,
    // 美国 SSN：AAA-GG-SSSS，排除 000/666/9xx 等无效区段。
    pattern: /(?<![0-9A-Za-z])(\d{3})-(?!00)\d{2}-(?!0000)\d{4}(?![0-9A-Za-z])/g,
    validate: (value) => {
      const area = value.slice(0, 3)
      return area !== '000' && area !== '666' && !area.startsWith('9')
    },
  },
  {
    id: 'id.uk.nino',
    label: '英国 NINO',
    anchored: true,
    category: 'identity',
    confidence: 'medium',
    defaultChecked: false,
    // 英国国民保险号：QQ 12 34 56 A。
    pattern: /(?<![0-9A-Za-z])[A-CEGHJ-PR-TW-Z]{2}\s?\d{2}\s?\d{2}\s?\d{2}\s?[A-D](?![0-9A-Za-z])/gi,
  },
  {
    id: 'id.jp.mynumber',
    label: '日本个人编号',
    anchored: true,
    category: 'identity',
    confidence: 'medium',
    defaultChecked: false,
    // 日本个人编号：带标签的 12 位数字。
    pattern: /(?:マイナンバー|個人番号|个人编号|My Number)\s*[:：]?\s*(\d{4}\s?\d{4}\s?\d{4})(?!\d)/gi,
    group: 1,
  },
  {
    id: 'id.kr.rrn',
    label: '韩国居民号',
    anchored: true,
    category: 'identity',
    confidence: 'medium',
    defaultChecked: false,
    // 韩国居民登录号：6 位生日 + 7 位（首位 1–4 表示世纪与性别）。
    pattern: /(?<![0-9A-Za-z])\d{6}-?[1-4]\d{6}(?![0-9A-Za-z])/g,
    validate: (value) => {
      const digits = value.replace('-', '')
      const month = Number(digits.slice(2, 4))
      const day = Number(digits.slice(4, 6))
      return month >= 1 && month <= 12 && day >= 1 && day <= 31
    },
  },
  {
    id: 'id.eu.vat',
    label: '欧盟 VAT',
    anchored: true,
    category: 'identity',
    confidence: 'medium',
    defaultChecked: false,
    // 欧盟 VAT：国家码 + 8–12 位；只认常见国家的固定前缀。
    pattern: /(?<![0-9A-Za-z])(?:AT|BE|BG|CY|CZ|DE|DK|EE|EL|ES|FI|FR|HR|HU|IE|IT|LT|LU|LV|MT|NL|PL|PT|RO|SE|SI|SK)[0-9A-Z]{8,12}(?![0-9A-Za-z])/g,
  },
  {
    id: 'id.ca.sin',
    label: '加拿大 SIN',
    anchored: true,
    category: 'identity',
    confidence: 'medium',
    defaultChecked: false,
    // 加拿大 SIN：带标签的 9 位数字（Luhn 校验）。
    pattern: /(?:SIN|Social Insurance Number)\s*[:：]?\s*(\d{3}[ -]?\d{3}[ -]?\d{3})(?!\d)/gi,
    group: 1,
    validate: (value) => luhnValid(value.replace(/[ -]/g, '')),
  },
]
