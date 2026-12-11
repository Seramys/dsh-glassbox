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

输入框里出现敏感信息后，卡片会浮在输入框上沿（零高度 seat，不影响布局，也不挡 dsh-cost 的鲸鱼与边缘光）：

![检测提示](assets/readme/detect.png)

点「查看」展开逐项：

![展开逐项](assets/readme/expanded.png)

点「一键脱敏」后：

![已脱敏](assets/readme/applied.png)

草稿变为 `我的电话 【手机号】，key 【API Key】`。之后继续编辑草稿，摘要自动清空，检测重新接管。

卡片与输入框严格同宽、贴在输入框上沿；侧边栏或右侧面板开关、窗口缩放、切换会话时，它跟着输入框实时移动：

![跟随输入框](assets/readme/follow.png)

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
dsh plugin --profile <profile> add ./dsh-glassbox-0.1.3.tgz
```

安装后完全重启 DSH（桌面端需从托盘退出）以加载客户端 bundle。设置入口在「账号菜单 → 设置 → 玻璃盒」。

## 检测范围

全部本地、确定性规则；每条命中带规则 id 与置信度。

| 类别 | 规则 | 置信度 |
|---|---|---|
| 手机号 | 大陆 `1[3-9]` 11 位，支持 `+86` 前缀；前后不紧邻字母数字 | 高 |
| 身份证 | 18 位 + MOD 11-2 校验 + 合法生日 + 行政区码（不合法降级为中） | 高 |
| 银行卡 | 13–19 位 + Luhn + 首位 2–6 | 中 |
| API Key / 令牌 | `sk-`、`ghp_`/`github_pat_`、`AKIA`、Slack、Google、JWT、Bearer | 高 |
| 通用密钥赋值 | `api_key=`、`password:`、`token=` 等赋值式，排除占位值 | 中 |
| 私钥 | PEM `BEGIN … PRIVATE KEY` 块 | 高 |
| 连接串 | `postgres://user:pass@`、`mongodb+srv://…` 等 | 高 |
| 高熵疑似 | 32–128 字符、≥3 字符类、Shannon 熵 ≥3.5；默认只提示不勾选 | 低 |

误报防线：边界检查、身份证校验位与生日、Luhn、占位值排除、`sha256:` / `md5:` / `integrity=` / `data:image/` 上下文排除；仍误报可以整条忽略。

## 替换与记录

- 占位符：`【手机号】`、`【身份证号】`、`【银行卡号】`、`【API Key】`、`【密钥】`、`【私钥】`、`【连接串】`、`【疑似密钥】`；同类多项自动编号（`【手机号1】`）。
- 遮罩样式（设置可切）：手机号 `138****8000`、身份证首 3 后 4、银行卡首 4 后 4、Key 前 4 + `…`。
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

- DSH `>=0.2.2-rc.3 <0.3.0`；在 0.2.2-rc.5 桌面端与 Web 端实测。
- 客户端插件只依赖 `slots` 与 `locale`；所有 slot 注册做存在性守卫，卸载无残留（`dshq test:contract` 7 项全过）。
- 纯浏览器半边；宿主入口只注册一个可回收的空 effect，便于 bundle 挂载。

## 设置

设置 → 玻璃盒：

- 总开关与 8 个分类开关（手机号 / 身份证 / 银行卡 / API Key 与令牌 / 通用密钥 / 私钥 / 连接串 / 高熵疑似）。
- 替换样式（占位符 / 遮罩）与同类编号。
- 高熵级别（关闭 / 仅提示 / 参与勾选）。
- 记录模式（持久化 / 仅本次会话 / 关闭）与清除记录（两步确认）。
- 语言跟随宿主。

## 已知边界

- 编辑器没有公开的内联高亮 API，标注以输入框上方的条目列表呈现。
- 不做语义识别（姓名、地址、公司名）；v1 只承诺上表的规则。
- 不自动替换、不拦截发送；保护生效的前提是你点了按钮。
- 高熵串默认只提示，避免误伤哈希与 Base64。
- 大段草稿（>512KB）不自动扫描，提供手动扫描按钮。

## 开发与测试

```bash
npm ci
npm test          # 50 个测试：检测、替换、组件、隐私哨兵、性能
npm run typecheck
npm run build     # lib/index.js + lib/client.js（window.__ModuleLoader__ 包装）
node D:/dshq/packages/cli/dist/index.js test:contract --plugin .
```

结构：

- `src/client/index.ts`：注册 `conversation.input.dock`（order 20，零高度 seat）与 `settings.section`；注入样式并在卸载时回收。
- `src/client/detector/`：规则表、校验位、熵、重叠裁决、替换构造。
- `src/client/store/`：设置与掩码记录（localStorage）。
- `src/client/ui/`：检测卡、条目行、设置页、注入式样式表。
- `src/client/kit.ts`：宿主契约的结构性类型，运行时不 import 任何 `@deepseek-ai/*`。

## 路线图

- **v1.1**：可解释命中（规则名 / 校验结果）、逐项本会话忽略、自定义词典、发送按钮旁的未处理角标。
- **v1.2**：隐私回执（每条消息的脱敏 diff）、会话隐私视图。
- **v2**：host 侧接缝（请求 / 工具 / 日志）与完整数据流可视化。

## 许可

MIT。Logo 与品牌资源归作者所有。
