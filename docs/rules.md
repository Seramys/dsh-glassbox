# 规则库

检测引擎跑 **282 条规则**：61 条手写规则 + 221 条移植自 gitleaks 的厂商签名。

```bash
npm run rules:stats     # 打印按模块/类别的规则数与标注率
npm run rules:build     # 从 .cache/gitleaks.toml 重新生成 gitleaks 规则
```

## 结构

```
src/client/detector/
  types.ts             Rule / Hit / Category 类型
  engine.ts            扫描、重叠裁决、关键字门控、长串防护
  checksum.ts          校验位算法（Luhn、MOD 11-2、IBAN、港澳台、信用代码）
  gitleaks.ts          gitleaks 规则 → Rule 的适配层
  rules.gitleaks.ts    ← 生成文件，勿手改
  rules/
    index.ts           汇总与排序
    data.ts            区号、域名白名单、占位值判定
    personal.ts        手机、固话、身份证、证件、邮箱
    international.ts   E.164、北美、英国号码
    financial.ts       银行卡、IBAN、加密货币
    network.ts         IP、MAC、连接串、URL 凭据、webhook
    credentials.ts     厂商密钥、赋值、私钥、令牌
    pii.ts             带标签的中文 PII、海外个人标识
```

## 命名约定

规则 id 是 `<域>.<对象>`，单看日志就知道命中了什么：

| 前缀 | 含义 | 例 |
|---|---|---|
| `phone.` | 电话号码 | `phone.cn`、`phone.e164` |
| `id.` | 证件 | `id.cn18`、`id.uscc`、`id.hk` |
| `bank.` | 银行卡 | `bank.cn`、`bank.iban` |
| `crypto.` | 加密货币 | `crypto.btc`、`crypto.mnemonic` |
| `net.` | 网络地址 | `net.ipv4`、`net.mac` |
| `web.` / `webhook.` | URL 与 webhook | `web.url.query-secret` |
| `key.` | 厂商密钥 | `key.openai`、`key.aliyun` |
| `assign` | 键值赋值 | `assign`、`assign.cn` |
| `pii.` | 个人可识别信息 | `pii.name.cn`、`pii.medical` |
| `gl.` | gitleaks 移植 | `gl.stripe-access-token` |

## 添加一条规则

在对应模块的数组里加一个对象：

```ts
{
  id: 'phone.sg',            // 域名.对象，全局唯一
  category: 'phone',         // 见 types.ts 的 Category
  confidence: 'medium',      // high / medium / low
  defaultChecked: false,     // low 一律 false
  pattern: /.../g,           // 必须带 g
  validate: (v) => true,     // 可选：校验位 / 范围
  exclude: (v) => false,     // 可选：占位值 / 已知误报
  anchored: true,            // 可选：靠标签匹配时设为 true
}
```

写规则时守三条：

1. **边界**：`(?<![0-9A-Za-z])` / `(?![0-9A-Za-z])` 包住，否则会命中长编号的内部。
2. **能校验就校验**：校验位把误报降到接近零，比调正则可靠。
3. **低置信默认不勾选**：用户看到的是"提示"，不是"已经帮你改了"。

## 重叠与优先级

两条规则命中同一段文本时，按以下顺序择优：

1. `anchored`（靠标签匹配的规则）
2. 置信度（high > medium > low）
3. 匹配长度（长的优先）
4. 出现位置（靠前的优先）

所以手写规则排在 gitleaks 之前：同一段 `ghp_…` 由 `key.github` 报出，
规则名比 `gl.github-pat` 更容易理解。

## 性能约束

- **关键字门控**：gitleaks 规则带 `keywords`，草稿不含关键词就跳过。
  这把 1MB 扫描从 750ms 降到 100ms。
- **长串防护**：超过 2048 字符的连续非空白串在扫描视图里被替换成等长空格
  （偏移不变）。这挡住了 gitleaks 模式在超长串上的二次回溯——
  512KB 的 `xxxx` 从 9.3 秒降到 23ms。

## 误报语料

`tests/detector/rules-cn.test.ts` 里有一个 22 条的误报回归语料
（文档示例、模板变量、哈希、时钟时间、SSH 地址、格式说明）。加规则时
先跑它——新规则如果让其中任何一条命中，先改规则，不要改语料。

## gitleaks 移植

```bash
curl -sSL https://raw.githubusercontent.com/gitleaks/gitleaks/master/config/gitleaks.toml \
  -o .cache/gitleaks.toml
node scripts/build-gitleaks-rules.mjs
```

生成脚本把 Go/RE2 语法转成 V8 可用的形式（`(?i)` → `i` 标志、
`\z` → `$`、`(?P<x>` → `(?<x>`），并逐个编译验证；编译失败的规则会被
跳过并打印原因。产物 `rules.gitleaks.ts` 已提交，构建不联网。
