/**
 * 凭据：厂商前缀密钥、通用赋值、私钥块、Bearer / JWT。
 *
 * gitleaks 的 221 条厂商签名覆盖了绝大多数 SaaS；这里保留的手写规则是
 * **更可读的兜底**——同一段 `ghp_…` 由 `key.github` 报出，规则名比
 * `gl.github-pat` 更容易让用户理解。引擎的重叠裁决会让先出现的手写规则
 * 胜出，两者不会重复计数。
 */
import type { Rule } from '../types.ts'
import { isPlaceholderSecret, looksLikeCredentialBody } from './data.ts'

export const CREDENTIAL_RULES: Rule[] = [
  // ---------------------------------------------------------------------
  // 主流厂商前缀
  // ---------------------------------------------------------------------
  {
    id: 'key.openai',
    reason: 'prefix',
    label: 'OpenAI 密钥',
    category: 'apikey',
    confidence: 'high',
    defaultChecked: true,
    pattern: /(?<![0-9A-Za-z])sk-[A-Za-z0-9_-]{20,}/g,
    // 厂商专属的 `sk-` 家族（Anthropic / OpenRouter / 项目密钥）由各自的
    // 规则报出，这条只兜住通用的 `sk-`。
    exclude: (value) =>
      /^sk-(?:x{4,}|test|your|example|ant-|or-|proj-|svcacct-|admin-)/i.test(value) ||
      !looksLikeCredentialBody(value),
  },
  {
    id: 'key.github',
    reason: 'prefix',
    label: 'GitHub 令牌',
    category: 'apikey',
    confidence: 'high',
    defaultChecked: true,
    pattern: /(?<![0-9A-Za-z])(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{40,})/g,
    exclude: (value) => !looksLikeCredentialBody(value),
  },
  {
    id: 'key.aws',
    reason: 'prefix',
    label: 'AWS 密钥',
    category: 'apikey',
    confidence: 'high',
    defaultChecked: true,
    // AKIA 访问密钥 ID，或 `aws_secret_access_key` 赋值（组 1 只取值）。
    pattern: /(?<![0-9A-Za-z])(?:AKIA[0-9A-Z]{16}|aws_secret_access_key[ \t]*[:=][ \t]*['"]?([A-Za-z0-9/+=]{16,}))/g,
    group: 1,
    exclude: isPlaceholderSecret,
  },
  {
    id: 'key.slackgoogle',
    reason: 'prefix',
    label: 'Slack/Google 密钥',
    category: 'apikey',
    confidence: 'high',
    defaultChecked: true,
    pattern: /(?<![0-9A-Za-z])(?:xox[abprs]-[A-Za-z0-9-]{10,}|AIza[0-9A-Za-z_-]{35})/g,
  },
  {
    id: 'key.aliyun',
    reason: 'prefix',
    label: '阿里云 AccessKey',
    category: 'apikey',
    confidence: 'high',
    defaultChecked: true,
    // 阿里云 AccessKey ID；Secret 由 assign 兜底。
    pattern: /(?<![0-9A-Za-z])LTAI[A-Za-z0-9]{12,20}(?![0-9A-Za-z])/g,
  },
  {
    id: 'key.tencent',
    reason: 'prefix',
    label: '腾讯云 SecretId',
    category: 'apikey',
    confidence: 'high',
    defaultChecked: true,
    // 腾讯云 SecretId。
    pattern: /(?<![0-9A-Za-z])AKID[A-Za-z0-9]{13,32}(?![0-9A-Za-z])/g,
  },
  {
    id: 'key.huawei',
    reason: 'prefix',
    label: '华为云密钥',
    category: 'apikey',
    confidence: 'medium',
    defaultChecked: true,
    // 华为云 AK 形态本身不唯一，靠同文出现厂商名确认。
    pattern: /(?<![0-9A-Za-z])[A-Z0-9]{20}(?![0-9A-Za-z])(?=.*(?:huawei|hwclouds|华为云))/gi,
  },
  {
    id: 'key.azure-storage',
    reason: 'prefix',
    label: 'Azure 存储密钥',
    category: 'apikey',
    confidence: 'high',
    defaultChecked: true,
    // Azure Storage 连接串里的 AccountKey（base64，常以 = 结尾）。
    pattern: /AccountKey=([A-Za-z0-9+/]{40,}={0,2})/g,
    group: 1,
  },
  {
    id: 'key.digitalocean',
    reason: 'prefix',
    label: 'DigitalOcean 令牌',
    category: 'apikey',
    confidence: 'high',
    defaultChecked: true,
    pattern: /(?<![0-9A-Za-z])dop_v1_[a-f0-9]{64}(?![0-9A-Za-z])/g,
  },
  {
    id: 'key.npm',
    reason: 'prefix',
    label: 'npm 令牌',
    category: 'apikey',
    confidence: 'high',
    defaultChecked: true,
    pattern: /(?<![0-9A-Za-z])npm_[A-Za-z0-9]{36}(?![0-9A-Za-z])/g,
  },

  // ---------------------------------------------------------------------
  // 令牌与私钥
  // ---------------------------------------------------------------------
  {
    id: 'jwt',
    reason: 'prefix',
    label: 'JWT 令牌',
    category: 'apikey',
    confidence: 'high',
    defaultChecked: true,
    pattern: /eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}/g,
  },
  {
    id: 'bearer',
    label: 'Bearer 令牌',
    category: 'apikey',
    confidence: 'medium',
    defaultChecked: true,
    // 大小写不敏感：`bearer` / `Bearer` / `BEARER` 都算。
    pattern: /bearer\s+[A-Za-z0-9._~+/-]{20,}={0,2}/gi,
  },
  {
    id: 'pem',
    reason: 'shape',
    label: '私钥文件',
    category: 'pem',
    confidence: 'high',
    defaultChecked: true,
    pattern: /-----BEGIN [A-Z0-9 ]*PRIVATE KEY-----[\s\S]*?-----END [A-Z0-9 ]*PRIVATE KEY-----/g,
  },

  // ---------------------------------------------------------------------
  // 通用赋值：英文键名与中文键名
  // ---------------------------------------------------------------------
  {
    id: 'assign',
    label: '密钥赋值',
    category: 'secret',
    confidence: 'medium',
    defaultChecked: true,
    // 值门槛 6 位（短密码是最常见的弱口令），排除占位形态。
    pattern: /(?:api[_-]?key|apikey|secret|token|password|passwd|pwd|access[_-]?key|client[_-]?secret|private[_-]?key|auth[_-]?token|session[_-]?key)\s*[:=]\s*['"]?([^\s'"`]{6,})/gi,
    group: 1,
    exclude: isPlaceholderSecret,
  },
  {
    id: 'assign.cn',
    label: '中文密钥赋值',
    category: 'secret',
    confidence: 'medium',
    defaultChecked: true,
    // 中文键名：密码 / 口令 / 密钥 / 令牌 / 账号 / 卡号 / 验证码。
    pattern: /(?:密码|口令|密钥|秘钥|令牌|私钥|访问密钥|账号|帐号|卡号|验证码|身份证号?)\s*[:：=]\s*['"]?([^\s'"`，。；,;]{4,})/g,
    group: 1,
    exclude: (value) => /^[*x]{3,}$|^<|^\$\{/.test(value),
  },
]
