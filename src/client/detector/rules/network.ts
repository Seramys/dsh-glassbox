/**
 * 网络与基础设施：IP、MAC、连接串、URL 内嵌凭据、IM webhook。
 *
 * 共同点：命中值是"能不能连到某处"的信息，而不是"能不能冒充某人"。
 * 因此私网地址只作提示（low，默认不勾选），公网地址才按泄露对待。
 */
import type { Rule } from '../types.ts'
import { isPrivateIPv4 } from './data.ts'

export const NETWORK_RULES: Rule[] = [
  {
    id: 'net.ipv4',
    label: 'IPv4 地址',
    reason: 'shape',
    category: 'network',
    confidence: 'medium',
    defaultChecked: true,
    pattern: /(?<![0-9A-Za-z.])(?:\d{1,3}\.){3}\d{1,3}(?![0-9A-Za-z.])/g,
    validate: (value) => value.split('.').every((part) => Number(part) <= 255 && !/^0\d/.test(part)),
    // 本机/占位/链路本地地址不算泄露。
    exclude: (value) => /^(?:0\.0\.0\.0|127\.|255\.255\.255\.255|169\.254\.)/.test(value),
    confidenceFor: (value) => (isPrivateIPv4(value) ? 'low' : 'medium'),
  },
  {
    id: 'net.mac',
    label: 'MAC 地址',
    reason: 'shape',
    category: 'network',
    confidence: 'low',
    defaultChecked: false,
    pattern: /(?<![0-9A-Za-z])(?:[0-9A-Fa-f]{2}[:-]){5}[0-9A-Fa-f]{2}(?![0-9A-Za-z])/g,
  },
  {
    id: 'net.ipv6',
    label: 'IPv6 地址',
    reason: 'shape',
    category: 'network',
    confidence: 'low',
    defaultChecked: false,
    pattern: /(?<![0-9A-Za-z:])(?:[0-9A-Fa-f]{1,4}:){2,7}[0-9A-Fa-f]{0,4}(?![0-9A-Za-z:])/g,
    validate: (value) => {
      if (value.replace(/[^:]/g, '').length < 2) return false
      // `10:00:00` / `18:30:00` 是时刻：全两位数字且不含十六进制字母。
      if (/^(?:\d{1,2}:){2,3}\d{2}$/.test(value) && !/[A-Fa-f]/.test(value)) return false
      return true
    },
    exclude: (value) => /^(?:::1|::|fe80:)/i.test(value),
  },

  // ---------------------------------------------------------------------
  // 连接串与 URL 凭据
  // ---------------------------------------------------------------------
  {
    id: 'dsn',
    label: '数据库连接串',
    reason: 'context',
    category: 'dsn',
    confidence: 'high',
    defaultChecked: true,
    // 带用户名即可：未带密码的服务同样暴露内网地址与账号。
    pattern: /(?:mongodb(?:\+srv)?|postgres(?:ql)?|mysql|redis|rediss|amqp|amqps|mssql|clickhouse|kafka|cassandra|elasticsearch|memcached|neo4j|influxdb):\/\/[^\s:@/]+(?::[^\s@/]*)?@/gi,
  },
  {
    id: 'web.url.credentials',
    label: 'URL 内嵌密码',
    reason: 'context',
    category: 'dsn',
    confidence: 'high',
    defaultChecked: true,
    // URL 里内嵌账号密码（http/ftp/smtp/...）。
    pattern: /(?:https?|ftp|ftps|sftp|smtp|smtps|ldap|ldaps|git|svn):\/\/[^\s:@/]+:[^\s@/]+@[^\s]+/gi,
  },
  {
    id: 'web.url.query-secret',
    label: 'URL 查询参数密钥',
    reason: 'context',
    category: 'dsn',
    confidence: 'high',
    defaultChecked: true,
    // `?token=` / `&key=` / `&access_token=` 这类查询参数。
    pattern: /[?&](?:access[_-]?token|token|api[_-]?key|apikey|key|secret|signature|sig|password|passwd|pwd|auth|code)=([^&\s#]{8,})/gi,
    group: 1,
  },

  // ---------------------------------------------------------------------
  // IM 群机器人 webhook
  // ---------------------------------------------------------------------
  {
    id: 'webhook.wecom',
    reason: 'prefix',
    label: '企业微信 webhook',
    category: 'dsn',
    confidence: 'high',
    defaultChecked: true,
    pattern: /https:\/\/qyapi\.weixin\.qq\.com\/cgi-bin\/webhook\/send\?key=[0-9A-Za-z-]{10,}/gi,
  },
  {
    id: 'webhook.dingtalk',
    reason: 'prefix',
    label: '钉钉 webhook',
    category: 'dsn',
    confidence: 'high',
    defaultChecked: true,
    pattern: /https:\/\/oapi\.dingtalk\.com\/robot\/send\?access_token=[0-9A-Za-z]{20,}(?:&[^\s]*)?/gi,
  },
  {
    id: 'webhook.feishu',
    reason: 'prefix',
    label: '飞书 webhook',
    category: 'dsn',
    confidence: 'high',
    defaultChecked: true,
    pattern: /https:\/\/open\.(?:feishu\.cn|larksuite\.com)\/open-apis\/bot\/v2\/hook\/[0-9A-Za-z-]{10,}/gi,
  },
  {
    id: 'webhook.slack',
    reason: 'prefix',
    label: 'Slack webhook',
    category: 'dsn',
    confidence: 'high',
    defaultChecked: true,
    pattern: /https:\/\/hooks\.slack\.com\/services\/[A-Z0-9]{8,}\/[A-Z0-9]{8,}\/[A-Za-z0-9]{20,}/g,
  },
]
