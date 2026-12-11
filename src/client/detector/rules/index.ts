/**
 * The hand-written rule library, grouped by what the rule protects.
 *
 * Each module owns one domain and is safe to extend on its own:
 *
 *   personal.ts    人的标识与联系方式（手机、身份证、证件、邮箱）
 *   international.ts 带国际区号的号码（E.164、北美、英国）
 *   financial.ts   钱与资产（银行卡、IBAN、加密货币）
 *   network.ts     基础设施（IP、MAC、连接串、webhook）
 *   credentials.ts 凭据（厂商密钥、赋值、私钥、令牌）
 *   pii.ts         带标签的中文 PII 与海外个人标识
 *
 * A rule's `id` is `<domain>.<subject>` so a log line alone says what fired
 * (`phone.cn`, `bank.iban`, `webhook.dingtalk`). The gitleaks port lives in
 * `../rules.gitleaks.ts` and is merged after these, so a hand-written rule
 * with a readable id wins any overlap.
 */
import { CREDENTIAL_RULES } from './credentials.ts'
import { FINANCIAL_RULES } from './financial.ts'
import { INTERNATIONAL_RULES } from './international.ts'
import { NETWORK_RULES } from './network.ts'
import { PERSONAL_RULES } from './personal.ts'
import { PII_RULES } from './pii.ts'
import type { Rule } from '../types.ts'

export { ibanChecksumOk } from './financial.ts'

/** Every hand-written rule, in the order overlaps are resolved. */
export const LOCAL_RULES: readonly Rule[] = [
  ...PERSONAL_RULES,
  ...INTERNATIONAL_RULES,
  ...FINANCIAL_RULES,
  ...NETWORK_RULES,
  ...CREDENTIAL_RULES,
  ...PII_RULES,
]
