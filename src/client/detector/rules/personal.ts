/**
 * 个人身份与联系方式：手机、固话、身份证、其它证件、邮箱。
 *
 * 这一族的共同点：命中的是**人的标识**，所以边界规则比模式本身更重要——
 * 前后不能紧邻字母数字，否则订单号、哈希、长编号都会误报；能用校验位的
 * 一律用校验位（身份证 MOD 11-2、港澳台、统一社会信用代码）。
 */
import {
  cnIdAreaOk,
  cnIdBirthDateOk,
  cnIdChecksumOk,
  cnOldIdBirthDateOk,
  hkIdChecksumOk,
  twIdChecksumOk,
  usccChecksumOk,
} from '../checksum.ts'
import type { Rule } from '../types.ts'
import {
  CN_AREA_CODES,
  isPlaceholderEmailDomain,
  isPlaceholderEmailLocal,
  isScmAddress,
} from './data.ts'

export const PERSONAL_RULES: Rule[] = [
  // ---------------------------------------------------------------------
  // 手机号与固话
  // ---------------------------------------------------------------------
  {
    id: 'phone.cn',
    reason: 'shape',
    label: '大陆手机号',
    category: 'phone',
    confidence: 'high',
    defaultChecked: true,
    // 连续 11 位，或 3-4-4 / 4-4-3 分隔写法，可选 +86 前缀。
    pattern: /(?<![0-9A-Za-z])(?:\+?86[-\s]?)?1[3-9]\d(?:[-\s]?\d{4}){2}(?![0-9A-Za-z])/g,
  },
  {
    id: 'phone.landline',
    reason: 'shape',
    label: '大陆固话',
    category: 'phone',
    confidence: 'medium',
    defaultChecked: true,
    pattern: /(?<![0-9A-Za-z])0\d{2,3}[-\s]?\d{7,8}(?![0-9A-Za-z])/g,
    // 订单号常以 0 开头且长度吻合；要求区号在真实号段集合里。
    validate: (value) => {
      const digits = value.replace(/[-\s]/g, '')
      return CN_AREA_CODES.has(digits.slice(0, 3)) || CN_AREA_CODES.has(digits.slice(0, 4))
    },
  },

  // ---------------------------------------------------------------------
  // 身份证
  // ---------------------------------------------------------------------
  {
    id: 'id.cn18',
    label: '18 位身份证',
    category: 'idcard',
    confidence: 'high',
    defaultChecked: true,
    pattern: /(?<![0-9A-Za-z])\d{17}[0-9Xx](?![0-9A-Za-z])/g,
    validate: (value) => cnIdChecksumOk(value) && cnIdBirthDateOk(value),
    // 行政区码不在 GB/T 2260 现用集合内：仍报，但降为中置信。
    confidenceFor: (value) => (cnIdAreaOk(value) ? 'high' : 'medium'),
  },
  {
    id: 'id.cn15',
    label: '15 位旧身份证',
    category: 'idcard',
    confidence: 'medium',
    defaultChecked: false,
    pattern: /(?<![0-9A-Za-z])\d{15}(?![0-9A-Za-z])/g,
    validate: (value) => cnOldIdBirthDateOk(value),
  },

  // ---------------------------------------------------------------------
  // 其它证件（都能靠校验位自证，误报极低）
  // ---------------------------------------------------------------------
  {
    id: 'id.hk',
    label: '香港身份证',
    category: 'identity',
    confidence: 'high',
    defaultChecked: true,
    pattern: /(?<![0-9A-Za-z])[A-Z]{1,2}\d{6}\(?[\dA]\)?(?![0-9A-Za-z])/g,
    validate: hkIdChecksumOk,
  },
  {
    id: 'id.tw',
    label: '台湾身份证',
    category: 'identity',
    confidence: 'high',
    defaultChecked: true,
    pattern: /(?<![0-9A-Za-z])[A-Z][12]\d{8}(?![0-9A-Za-z])/g,
    validate: twIdChecksumOk,
  },
  {
    id: 'id.uscc',
    label: '统一社会信用代码',
    category: 'identity',
    confidence: 'medium',
    defaultChecked: false,
    // 统一社会信用代码：GB 32100-2015。
    pattern: /(?<![0-9A-Za-z])[0-9A-HJ-NP-RT-Y]{18}(?![0-9A-Za-z])/gi,
    validate: usccChecksumOk,
  },
  {
    id: 'id.passport.cn',
    reason: 'shape',
    label: '中国护照',
    category: 'identity',
    confidence: 'medium',
    defaultChecked: false,
    // 中国护照：E/G/D/S/P + 8 位数字。
    pattern: /(?<![0-9A-Za-z])[EGDSP]\d{8}(?![0-9A-Za-z])/g,
  },
  {
    id: 'id.permits',
    reason: 'shape',
    label: '港澳台通行证',
    category: 'identity',
    confidence: 'medium',
    defaultChecked: false,
    // 往来港澳通行证：C + 8 位数字。台胞证是 8 位裸数字，误报太高，
    // 只在带标签时由 pii 规则报出。
    pattern: /(?<![0-9A-Za-z])C\d{8}(?![0-9A-Za-z])/g,
  },
  {
    id: 'id.driver.cn',
    label: '驾驶证',
    anchored: true,
    category: 'identity',
    confidence: 'medium',
    defaultChecked: false,
    // 中国驾驶证号即身份证号，但档案编号是 12 位；带标签时才算。
    pattern: /(?:驾驶证|驾照|档案编号)\s*[:：]?\s*(\d{12})(?!\d)/g,
    group: 1,
  },
  {
    id: 'id.military.cn',
    label: '军官证',
    anchored: true,
    category: 'identity',
    confidence: 'medium',
    defaultChecked: false,
    // 军官证/士兵证：带标签的字母数字串。
    pattern: /(?:军官证|士兵证|军人证|警官证)\s*[:：]?\s*([A-Za-z0-9-]{6,20})(?![A-Za-z0-9-])/g,
    group: 1,
  },
  {
    id: 'id.foreign-permanent',
    reason: 'shape',
    label: '外国人永居证',
    category: 'identity',
    confidence: 'medium',
    defaultChecked: false,
    // 外国人永久居留身份证：15 位（3 位国籍 + 12 位）。
    pattern: /(?<![0-9A-Za-z])[A-Z]{3}\d{12}(?![0-9A-Za-z])/g,
  },
  {
    id: 'plate.cn',
    reason: 'shape',
    label: '车牌',
    category: 'identity',
    confidence: 'low',
    defaultChecked: false,
    // 车牌：省份简称 + 发牌机关字母 + 5–6 位。
    pattern: /(?<![0-9A-Za-z一-龥])[京津沪渝冀豫云辽黑湘皖鲁新苏浙赣鄂桂甘晋蒙陕吉闽贵粤青藏川宁琼][A-HJ-NP-Z][A-HJ-NP-Z0-9]{4,5}[A-HJ-NP-Z0-9挂学警港澳]?(?![0-9A-Za-z])/g,
  },

  // ---------------------------------------------------------------------
  // 邮箱
  // ---------------------------------------------------------------------
  {
    id: 'email',
    reason: 'shape',
    label: '邮箱',
    category: 'email',
    confidence: 'high',
    defaultChecked: true,
    // 本地部分至少 2 个字符：`git@github.com` 是 SSH 地址，不是邮箱。
    pattern: /(?<![0-9A-Za-z._%+-])[A-Za-z0-9._%+-]{2,}@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}(?![0-9A-Za-z-])/g,
    exclude: (value) => {
      const at = value.lastIndexOf('@')
      const local = value.slice(0, at)
      const domain = value.slice(at + 1)
      if (isPlaceholderEmailDomain(domain)) return true
      if (isPlaceholderEmailLocal(local)) return true
      if (isScmAddress(local, domain)) return true
      // 格式说明里的 `local@domain.tld`：TLD 位置是这些词。
      return /\.(?:tld|domain|email|host|site|corp)$/i.test(domain)
    },
  },
]
