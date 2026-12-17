<div align="center">

<img src="assets/readme/hero.png" alt="dsh-glassbox — 网关替你藏，玻璃盒让你看见" width="100%" />

# dsh-glassbox

**DSH 的玻璃盒** · 本机检测 · 逐项确认 · 一键占位 · 可撤销 · 只存掩码

[![CI](https://github.com/Seramys/dsh-glassbox/actions/workflows/dshq.yml/badge.svg?branch=main)](https://github.com/Seramys/dsh-glassbox/actions/workflows/dshq.yml)
[![Release](https://github.com/Seramys/dsh-glassbox/actions/workflows/release.yml/badge.svg)](https://github.com/Seramys/dsh-glassbox/actions/workflows/release.yml)
[![npm](https://img.shields.io/npm/v/dsh-glassbox?color=4F46E5&label=npm)](https://www.npmjs.com/package/dsh-glassbox)
[![License: MIT](https://img.shields.io/badge/License-MIT-635BFF?style=flat-square)](LICENSE)
[![DSH](https://img.shields.io/badge/DSH-0.2.x-4F46E5?style=flat-square)](#兼容性)
[![Local only](https://img.shields.io/badge/network-zero-B0740F?style=flat-square)](#隐私承诺)

> 「网关替你藏，玻璃盒让你看见。」

**发送之前，看清你到底要发出去什么。** 手机号、身份证、银行卡、API Key、私钥、连接串在输入框上方被本机识别、逐项列出，由你勾选后换成占位符；撤销随时可用，记录只留掩码。

[看效果](#看效果) · [三步上手](#三步上手) · [检测范围](#检测范围) · [隐私承诺](#隐私承诺) · [与网关插件的关系](#与网关插件的关系) · [开发与测试](#开发与测试) · [English](README.en.md)

</div>

---

## 为什么是 glassbox

DSH 生态里的脱敏插件大多工作在请求层：在 undici、`agent/pre-step`、`tools/pre-execute` 上静默替换，再在展示层还原。它们保证性强，但你看不见发生了什么，只能选择相信。

glassbox 把同一件事往前挪了一步——挪到输入框：

- **你看得见**：命中了什么、掩码长什么样、会被换成什么占位符，全在发送之前列出来。
- **你说了算**：逐项勾选，默认不自动改；不想脱敏的内容可以保留。
- **你随时能反悔**：一次替换一次撤销；撤销后草稿回到原样。
- **它不碰你的剪贴板，也不联网**：检测规则跑在本机，记录里只有掩码。

一句话：**别的插件替你藏，glassbox 让你看见它们怎么藏。**

## 看效果

输入框里出现敏感信息后，卡片会浮在输入框上沿（不影响布局，也不挡 dsh-cost 的鲸鱼与边缘光）。发送键左侧的小盾牌同时显示还有几项没处理：

![检测提示与角标](assets/readme/detect.png)

点「查看」展开逐项。每一行都说明**为什么命中**——悬停规则名显示原因（`phone.cn · 固定格式`、`id.cn18 · 校验位通过`）；行尾的「忽略」把这一项在本会话里永久收起（误报记忆）：

![展开逐项](assets/readme/expanded.png)

点「一键脱敏」后：

![已脱敏](assets/readme/applied.png)

草稿变为 `我的电话 【手机号】，key 【API Key】`，角标随之消失。之后继续编辑草稿，摘要自动清空，检测重新接管。

卡片与输入框严格同宽、贴在输入框上沿；侧边栏或右侧面板开关、窗口缩放、切换会话时，它跟着输入框实时移动：

![跟随输入框](assets/readme/follow.png)

点「回执」看每一项变成了什么——模型收到的就是右列：

![隐私回执](assets/readme/receipt.png)

会话页签里还有一个「隐私」视图，把这个会话的每一次脱敏按时间排开。宿主侧观测到的敏感信息流向画成一张数据流图——每个节点是一步，连线是同一份数据从一步流到下一步，点节点看详情：

![隐私数据流](assets/readme/privacy-flow.png)

## 自定义词典

公司名、项目代号、内部术语不在通用规则里。左侧栏 **DSHG → 词典** 加一条即可；命中的占位符会带上你的备注（`【自定义：项目代号】`），支持 JSON 导入导出。

## 三步上手

1. 粘贴或输入内容；命中后 250ms 内出现提示卡。
2. 点「查看」逐项确认，取消你不想处理的项。
3. 点「一键脱敏」换成占位符；需要时点「撤销」。

## 安装

```bash
dsh plugin --profile <profile> add dsh-glassbox
```

本地 tarball：

```bash
dsh plugin --profile <profile> add ./dsh-glassbox-0.3.13.tgz
```

安装后完全重启 DSH（桌面端需从托盘退出）以加载客户端 bundle。入口在左侧栏的 **DSHG**，与 DSHQ、DSHC 并列；设置弹窗里不再有玻璃盒分节。

## 检测范围

全部本地、确定性规则：**282 条**（61 条手写 + 221 条移植自 gitleaks 的厂商签名）。每条命中带规则 id、可读名称与置信度；规则库结构见 [docs/rules.md](docs/rules.md)。

| 类别 | 规则 | 置信度 |
|---|---|---|
| 手机号 | 大陆 `1[3-9]` 11 位；支持 `+86` 前缀与 `138 0013 8000` / `138-0013-8000` 分隔写法；前后不紧邻字母数字 | 高 |
| 国际号码 | E.164（`+44 20 7946 0958`）、北美 `(415) 555-0132`、英国本地号 | 中 |
| 固话 | 真实区号（3–4 位）+ 7–8 位号码，带分隔；区号白名单过滤订单号 | 中 |
| 身份证 | 18 位 + MOD 11-2 校验 + 合法生日 + 行政区码（不合法降级为中）；15 位旧证校验生日，默认不勾选 | 高 |
| 银行卡 | 13–19 位 + Luhn + 首位 2–6；IBAN mod-97 校验 | 中 / 高 |
| 加密地址 | BTC / ETH 地址、带标签的 BIP-39 助记词 | 中 / 高 |
| 邮箱 | 常规邮箱格式；排除 `example.com`、`noreply@` 等占位 | 高 |
| 网络标识 | 公网 IPv4（私网降为提示）、IPv6、MAC；排除回环与广播 | 中 / 低 |
| 其它证件 | 港澳身份证、台湾身份证、中国护照、港澳台通行证、驾驶证、军官证、外国人永居证、车牌、统一社会信用代码（均带校验位或标签） | 中 / 高 |
| 中文 PII | 带标签的姓名、地址、微信号、QQ 号、学号/工号、病历号、保单号、证券账户 | 中 |
| 海外 PII | 美国 SSN、英国 NINO、日本个人编号、韩国居民号、欧盟 VAT、加拿大 SIN | 中 |
| API Key / 令牌 | 自带规则 + **移植的 gitleaks 221 条厂商签名**（Stripe、Anthropic、阿里云、腾讯云、钉钉、企业微信、飞书等 129 个厂商家族） | 高 |
| 通用密钥赋值 | `api_key=`、`password:`、`token=` 等英文键名（值 ≥6 位），以及 `密码：`、`密钥：`、`口令：`、`卡号：`、`验证码：` 等中文键名；排除占位值 | 中 |
| 私钥 | PEM `BEGIN … PRIVATE KEY` 块（含 RSA / EC / OPENSSH） | 高 |
| 连接串 | `postgres://user:pass@`、`mongodb+srv://…`、URL 内嵌账号密码、URL 查询参数密钥、企业微信/钉钉/飞书/Slack webhook | 高 |
| 高熵疑似 | 32–128 字符、≥3 字符类、Shannon 熵 ≥3.5；默认只提示不勾选 | 低 |

误报防线：边界检查、身份证/护照/信用代码校验位、Luhn、纯十六进制摘要排除（git hash / sha256）、占位值排除、`sha256:` / `md5:` / `integrity=` / `data:image/` 上下文排除，以及超长连续字符（>2048）的扫描视图截断（防正则回溯，实测 512KB 从 9.3s 降到 56ms）；仍误报可以整条忽略。

## 替换与记录

- 占位符：`【手机号】`、`【身份证号】`、`【银行卡号】`、`【邮箱】`、`【网络地址】`、`【证件号】`、`【API Key】`、`【密钥】`、`【私钥】`、`【连接串】`、`【疑似密钥】`；同类多项自动编号（`【手机号1】`）。
- 遮罩样式（设置可切）：手机号 `138****8000`、身份证/证件首 3 后 4、银行卡首 4 后 4、邮箱 `zh***@domain`、IP 前 4 后 2、Key 前 4 + `…`。
- 记录只存类别、时间、规则、掩码摘要和占位符，绝不存原文；每会话最多 200 条、最多 30 个会话，存 `localStorage` 的 `dshgb.records.v1`。
- 草稿里有 `@` 文件引用时，整段替换会丢引用——此时只提供「复制脱敏版」，并且只在剪贴板写入成功后记录。
- 引用消息（quote 芯片）替换后会摊平为纯文本，内容保留。

## 隐私承诺

- **零网络请求**：不发 fetch、WebSocket、遥测；发布前用网络面板核验。
- **不读剪贴板**：只有在用户点击「复制脱敏版」时才写剪贴板。
- **不存原文**：`localStorage` 只有掩码摘要与类目计数；隐私哨兵测试在 CI 里断言原文不出现在 localStorage / console / DOM。
- **零运行时依赖**：React 与 Cordis 由宿主提供，检测与 UI 全部打包进 `lib/client.js`。
- 不使用 `eval` / `new Function` / 动态代码。

## 与网关插件的关系

不是替代，是分层：

| 层 | 谁负责 | 用户看到什么 |
|---|---|---|
| 输入框（发送前） | glassbox | 命中清单、逐项确认、可撤销 |
| 请求 / 工具 / 日志（出网时） | 网关型插件（如 dsh-privacy-gateway、dsh-mask） | 静默替换、展示层还原 |

两者可以同时安装：glassbox 先把草稿处理干净，网关再兜底出网路径。**所见即所发**是 glassbox 的边界，也是它的卖点。

## 兼容性

- DSH `>=0.2.0-rc.1`（不设上限）；在 0.2.2-rc.5 桌面端与 Web 端实测，0.3.0-rc.2 待测。
- 客户端插件只依赖 `slots` 与 `locale`；所有 slot 注册做存在性守卫，卸载无残留（`dshq test:contract` 7 项全过）。
- 纯浏览器半边；宿主入口只注册一个可回收的空 effect，便于 bundle 挂载。

## 更新

插件自己检查 npm 上的新版本，不等插件市场刷新目录。

- 有新版本时，**DSHG 页面右上角**出现「↑ 更新」按钮；点击后直接下载并安装到当前
  profile，进度条实时显示百分比与下载速率，安装完成后提示「已更新，正在重启插件」。
- **设置 → 关于**里可以随时「检查更新」，也能看到当前版本、安装方式与包名。
- 更新成功后按钮立刻消失；已安装的版本会记下来，运行中的旧 bundle 不会再把同一个
  版本报成新版本。

## DSHG 页面

左侧栏 **DSHG** 打开完整页面，五个页签：

- **概览**：保护状态环（已启用类别）、本会话脱敏次数、覆盖类别、留存记录、出网观测、最近记录与快捷入口。
- **记录**：当前会话的掩码记录时间线（无会话时显示全部），可按类别筛选。
- **数据流**：宿主观测到的出网与工具环节，复用隐私数据流图；支持自动刷新。
- **词典**：自定义词条管理，JSON 导入导出。
- **设置**：总开关与 13 个分类开关（手机号 / 身份证 / 银行卡 / 加密地址 / 自定义词条 / 邮箱 / IP 与 MAC / 其它证件 / API Key / 密钥 / PEM 私钥 / 连接串 / 疑似密钥）、替换样式（占位符 / 遮罩）与同类编号、高熵级别（关闭 / 仅提示 / 参与勾选）、记录模式（持久化 / 仅本次会话 / 关闭）与清除记录（两步确认）、Host 观测开关。语言跟随宿主。

## 已知边界

- 编辑器没有公开的内联高亮 API，标注以输入框上方的条目列表呈现。
- 不做语义识别（姓名、地址、公司名）；v1 只承诺上表的规则。
- 不自动替换、不拦截发送；保护生效的前提是你点了按钮。
- 高熵串默认只提示，避免误伤哈希与 Base64。
- 大段草稿（>512KB）不自动扫描，提供手动扫描按钮。

## 开发与测试

```bash
npm ci
npm test          # 163 个测试：检测、替换、组件、隐私哨兵、页面、性能
npm run typecheck
npm run build     # lib/index.js + lib/client.js（window.__ModuleLoader__ 包装）
node D:/dshq/packages/cli/dist/index.js test:contract --plugin .
```

结构：

- `src/client/index.ts`：注册 `conversation.input.dock`（order 20，零高度 seat）、`main` 与 `sidebar.panellist`（DSHG 整页）；注入样式并在卸载时回收。
- `src/client/detector/`：规则表、校验位、熵、重叠裁决、替换构造。
- `src/client/store/`：设置与掩码记录（localStorage）。
- `src/client/ui/`：检测卡、条目行、DSHG 页面（概览 / 记录 / 数据流 / 词典 / 设置）、注入式样式表。
- `src/client/kit.ts`：宿主契约的结构性类型，运行时不 import 任何 `@deepseek-ai/*`。

### 入口必须导出 `name`

```ts
export const name = 'dsh-glassbox'
export const inject = ['webServer', 'sessions']
export function apply(ctx) { /* … */ }
```

Cordis 用入口模块导出的 `name` 给插件 fiber 命名；没有这一行时，`fiber.name`
不是自己的名字，而是**最近一个有名字的祖先**（实测是 `Include`，具体取到谁取决于
加载顺序）。插件功能完全正常，但**按名字观察插件的工具会认错它**：依赖图、
HMR 状态保留、dshq 的体检探针都按 fiber 名匹配——在 dshq 里曾表现为「60 秒内
没有加载」、5 个 DSH 版本全部兼容性失败、总分掉到 30。补上这一行即恢复
（0.2.3 实测 30 → 97）。

> dshq 从 2.0.6 起改用加载器的包名（`entry.options.name`）识别插件，不再依赖这个
> 导出；缺 `name` 只报一条 warn，不再把插件判成 broken。但对依赖图、HMR 等
> 其他按名字工作的工具，这一行仍然是必要的。

## 许可

MIT。Logo 与品牌资源归作者所有。
