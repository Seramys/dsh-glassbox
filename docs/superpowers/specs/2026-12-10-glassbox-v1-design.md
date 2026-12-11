# dsh-glassbox · v1 设计（玻璃盒：看得见的脱敏）

- 日期：2026-12-10
- 状态：待审阅（builder-check 进行中，尚未开始实现）
- 插件名（暂定）：`dsh-glassbox`，中文名「玻璃盒」
- 查重：npm registry 无此包（404）；DSH 市场目录无同名/近似插件（2026-12-10 快照）。备选名：`dsh-daylight`、`dsh-lumen`、`dsh-clearsight`（均未被占用）。
- 一句话定位：**隐私处理不是黑盒，是玻璃盒**——DSH 输入框里的敏感信息，检测得到、看得见、由你决定怎么换。

---

## 1. 意图与为什么

用户在 DSH 输入框里粘贴/输入的内容经常包含手机号、身份证号、银行卡号、API Key、令牌、私钥等敏感信息，一旦发送就离开本机进入模型服务。DSH 市场里的同类插件（见 §3）主要工作在**请求层**：在 undici dispatcher、`agent/pre-step`、`tools/pre-execute` 等接缝上静默替换、再在展示层还原。它们保证性强，但用户看不见发生了什么。

本插件从**输入框这一层**做起：实时监听草稿，命中后在输入框上方给出可见提示，列出每一项（类别、遮罩预览、命中规则），用户勾选后一键替换为占位符，可撤销。后续版本把"每一次脱敏"沉淀成按会话的信息流：隐私回执、会话隐私视图，最终接上 host 侧接缝形成完整的数据流可视化。

选择这一层的原因：
- DSH 客户端插件契约公开了草稿读取（`useInput(s => s.draft)`）与整段改写（`inputActions.setDraft`），不需要碰编辑器内部，也不需要宿主改动。
- 失败模式温和：误报最多让用户不点按钮；不会静默改坏输入。
- "看得见"本身就是差异点（见 §3 的市场空白）。

## 2. 目标 / 非目标 / 反目标

**目标（v1）**
1. 在任意会话的输入框上方，对草稿中的高风险敏感信息做本地规则检测，延迟目标 ≤ 400ms（防抖 250ms + 扫描 < 150ms）。
2. 命中项可见、可逐项勾选、可一键替换为占位符、可撤销。
3. 每次替换生成一条本地记录（类别/时间/遮罩摘要，绝不存原文），为 v1.2 的回执与隐私视图准备数据。
4. 零网络、零剪贴板读取、零原文持久化；纯本地。

**非目标（v1 明确不做）**
- 不拦截/修改发往模型的 HTTP 请求（网关层留给 v2）。
- 不做语义识别（姓名、地址、公司名）——需要本地模型，另行评估。
- 不读取剪贴板；不做"粘贴前"拦截（见 §5 方案取舍）。
- 不自动替换、不静默修改用户内容。
- 不做跨设备同步、云备份、遥测上报。
- 不做内联高亮（在编辑器里给文字上色）；v1 的"标注"是输入框上方的条目列表（见 §6.1 技术边界）。

**反目标（即使功能"能用"也算失败）**
- 误报高到用户直接关掉插件；或提示出现得太频繁造成噪音。
- 用户不点按钮 = 什么都保护不了，却被宣传成"已保护"。
- 记录/日志/控制台里出现原文。
- 拖慢输入，或在草稿很大（大段粘贴）时卡住界面。

## 3. 市场依据（2026-12-10 市场目录快照）

- 市场总插件 15,274 个；`security` 分类 381 个；描述含"脱敏"119 个、"密钥"275 个、"凭据"310 个。
- 同时含隐私/脱敏 + 审计/面板/可视化关键词的 41 个。有量的直接相关者：
  - `dsh-code-security`（★2，9.3k 下载）：代码安全工作台 + 报告。
  - `dsh-privacy-gateway`（★5，6.2k 下载）：undici 层拦截所有模型请求，占位符 + 响应还原，mask/warn/block，按天统计卡。
  - `dsh-mask`（★21，4.9k 下载）：请求前匿名化姓名/电话/邮箱/证件/密钥，展示层还原。
  - `dsh-sensitive-guard`（★1，4.9k 下载）：密钥粘贴自动打码，221 条 gitleaks 规则。
  - `dsh-defend`（★33，4.5k 下载）：pre-step / tools 三接缝检测，审计事件 + 报告。
  - `dsh-composer-plus`（★10，17.5k 下载）：大杂烩，隐私护盾只是默认关闭的一个开关。
- **空白**：没有一个插件做"逐条消息 / 逐次工具调用"的信息流可视化；"输入框内可见、逐项确认、一键替换"也没有专门插件占位。
- 结论：需求被验证，网关层已卷；本插件不与网关正面竞争，卖"看得见、可确认"的粒度，并用 v1.2/v2 的流视图建立差异。

## 4. 约束

- DSH 插件契约（0.2.2-rc.x）：客户端插件通过 `ctx.slots` 注册界面；session 级插槽组件拿到标准 props：`useConversation`、`useInput`（`InputState`：`draft`、`draftRev`、`occurrences`、`phase` 等）、`inputActions`（`setDraft`、`captureInsertion`、`insertText`、`submit` 等）。
- 输入框是 Lexical 编辑器；公开 API 不支持给草稿文字加高亮/装饰；`setDraft(text)` 会清除草稿中的 @ 文件引用 chips（降级为纯文本）。
- 粘贴不是公开钩子（宿主在 `keymap.ts` 的 `PASTE_COMMAND` 内消费）；剪贴板读取需要权限/手势，且对隐私插件是信任负担。
- DSH 仍为 developer preview，插件 API 可能变化：所有 slot 注册都要做存在性守卫，卸载必须无残留（Cordis effect/disposer）。
- 纯前端包：无原生模块、无第三方运行时时依赖（React 走宿主）；目标 Windows 桌面优先，兼容 web/macOS/Linux。
- 市场发布要求：npm 包 + `dsh` manifest + `cordis.patch.yml` + icon + 中英 README + locale；建议过 dshq 的 doctor/contract/certify。

## 5. 方案取舍

| 方案 | 做法 | 评价 |
|---|---|---|
| A. 纯客户端插槽（选中） | 监听 `input.draft`；`conversation.input.dock` 渲染提示条；`inputActions.setDraft` 整段替换 | 零权限、零网络、失败模式温和；与"看得见"定位一致。缺点：用户不点不生效、无出网保证（v2 补） |
| B. host 侧网关 | undici/pre-step/tools 接缝静默替换 | 保证强，但用户不可见；正面竞争成熟插件（6.2k 下载）；需 network/fs 权限，信任成本高。留作 v2 的第二层 |
| C. 粘贴前拦截 | DOM capture 监听 + `preventDefault` + 自行插入；或 `navigator.clipboard` | 非公开路径、与宿主抢事件、DSH 升级即碎；浏览器权限提示吓人；体验增益很小（草稿监听已能做到"粘贴即出现"） |
| D. Composer 接管 | 注册 `conversation.composer` chain，自定义整个输入框 | 可内联高亮，但等于维护一个编辑器，成本与兼容风险不成比例 |

**决定**：v1 走 A；B 作为 v2 的第二层（同一插件内，不是替代）；C、D 拒绝。

## 6. v1 产品设计

### 6.1 交互

**技术边界（先说清）**：Lexical 编辑器内部私有，公开 API 不支持内联高亮。v1 的"标注"= 输入框上方的条目列表，不是把草稿里的号码涂色。

状态与流程：

1. **idle**：无命中，不渲染任何东西（不占高度）。
2. **detected**：输入框上方（`conversation.input.dock`）出现一条窄栏：
   `🛡 检测到 3 项：手机号 ×1、身份证号 ×1、API Key ×1   [查看] [一键脱敏] [忽略]`
   - 同类重复值合并为一项并显示 `×n`。
   - 整条栏 `aria-live="polite"`，键盘可达。
3. **expanded**：点"查看"展开条目列表（仍在同一插件的一条 flex 项内）：
   - 每行：`☑ 手机号 138****8000 · 规则：大陆手机号` / `☑ API Key sk-ab… · 规则：sk- 前缀` / `☐ 疑似密钥 Ab3d…（高熵串，默认不勾选）`
   - 按钮：`[脱敏所选]`；每项有"本会话忽略此项"（v1 可先只做整条忽略，逐项忽略放 v1.1）。
4. **applied / applied+remaining**：替换后同一条栏内并存两段：`✅ 已脱敏 2 项`，以及（若有未勾选或低置信命中）`仍有 1 项未处理 · 疑似密钥 [查看]`；最右侧 `[撤销]`。
   - 撤销：仅当当前草稿严格等于替换结果时可用；点按恢复替换前草稿。草稿已被后续编辑改动 → 撤销不可用，显示"草稿已变化，无法撤销"，已应用摘要清空、检测重新接管（记录保留，不回滚）。
   - 剩余命中永远不被"已脱敏"摘要遮住：只要还有未处理项，栏里必须同时显示剩余数。
5. **chips / quotes 情况**：
   - @ 文件引用（`input.occurrences.length > 0`）：禁用"一键脱敏"，只提供"复制脱敏版"（写剪贴板是显式点击，可接受），并提示"草稿含文件引用，整段替换会丢失引用"。
   - 引用消息（quote 芯片）不在 `InputState` 公开字段里；`setDraft` 会把 quote 芯片摊平为其剪贴板投影（Markdown 引用文本）——**内容保留、芯片 UI 丢失**。v1 接受并注明"引用会转为纯文本"；quote 内文本同样参与检测。v1 不做 DOM 探测、不扩展宿主契约。
6. **忽略**：隐藏本轮的栏，直到草稿再次变化（`draftRev` 变化）后重新检测。
7. **失败回退**：`inputActions` 缺失（宿主版本过旧）时，只读展示检测结果，不提供替换按钮。

### 6.2 替换

- 默认占位符：`【手机号】`、`【身份证号】`、`【银行卡号】`、`【API Key】`、`【密钥】`、`【疑似密钥】`。同类多项时编号：`【手机号1】`、`【手机号2】`（设置可关）。
- 可选遮罩样式（设置）：手机号 `138****8000`；身份证保留前 3 后 4；银行卡保留前 4 后 4；Key 保留前 4 + `…`。
- 替换在草稿字符串上一次完成：按命中区间从后往前替换，避免偏移错乱；重叠取最长；每类最多处理 50 项。
- 替换前校验：点击时读取最新 `draftRev`，与扫描时不一致就重新扫描并提示"草稿刚变化，已重新检测"，不静默覆盖。

### 6.3 本地记录（v1 的数据种子）

每次替换（含撤销）写一条：

```ts
interface RedactionRecord {
  id: string          // 本次操作 id（random，非敏感）；v1.2 回执按它分组
  at: number          // epoch ms
  session: string     // sessionId 的短哈希（djb2），不存原始 id
  items: Array<{
    category: 'phone' | 'idcard' | 'bankcard' | 'apikey' | 'secret' | 'pem' | 'dsn' | 'suspicious'
    ruleId: string
    count: number
    previews: string[]  // 遮罩摘要，最多 3 条；绝不存原文
    placeholder: string // 如 【手机号1】
  }>
  via: 'replace' | 'copy'
  undone?: boolean
}
```

- 粒度：**一次操作一条记录**（一次"脱敏所选"或一次"复制脱敏版"），不是每类别一条；撤销把该记录标记 `undone: true`，v1.2 的回执按记录 id 聚合。
- 存储：`localStorage`，key `dshgb.records.v1`，按会话哈希分组，每会话上限 200 条，最多保留 30 个会话，超出按时间淘汰。
- 设置：`dshgb.settings.v1`（见 §6.4）。
- 任何日志（console/错误上报）只打印类目计数，不打印命中内容与草稿片段。

### 6.4 设置页（`settings.section`）

- 总开关。
- 分类开关（8 个）：手机号 / 身份证 / 银行卡 / API Key 与令牌（sk-/gh-/AKIA/Slack/Google/JWT/Bearer）/ 通用密钥赋值 / 私钥（PEM）/ 连接串（含密码）/ 高熵疑似。每个开关与 §8 规则一一对应，没有"无主"规则。
- 替换样式：占位符 / 遮罩；是否编号。
- 疑似提示级别：关闭 / 仅提示（默认）/ 参与勾选。
- 记录：保留 / 仅本次会话 / 关闭。
- 语言：跟随宿主。
- v1 不提供自定义词典入口（见路线图 v1.1），数据结构留位。

## 7. v1 技术设计

### 7.1 包形态

```
dsh-glassbox/
  package.json          name dsh-glassbox; main lib/index.js; exports "." 与 "./client"
  cordis.patch.yml      insert: [{ id: dsh-glassbox, name: 'dsh-glassbox' }]
  icon.png
  README.md / README.zh.md
  src/
    index.ts            宿主入口：export function apply() {}（浏览器侧 only，沿用 @dsh-preset/market 先例）
    client/
      index.ts           inject = ['slots','locale']; 注册 dock 与 settings.section；ctx.effect 包裹 disposer
      detector/
        engine.ts        scanDraft(text, options): Hit[]
        rules.ts         规则定义（§8）
        checksum.ts      MOD 11-2、Luhn、日期校验
        entropy.ts       Shannon 熵与字符类
        mask.ts          遮罩摘要生成
        replace.ts       区间替换、去重、编号
      ui/
        RedactBar.tsx    dock 条目（折叠/展开/已应用/撤销）
        ItemRow.tsx
        ShieldBadge.tsx  v1.1 发送角标（先留组件位）
      store/
        records.ts
        settings.ts
      locale/
        zh.ts / en.ts
  tests/
```

- `dsh` manifest：`bundle.patch` + `client.platform: 'web'`；`client.inject` 至少 `@deepseek-ai/dsh-client-ui-slots`、`@deepseek-ai/dsh-client-ui-conversation`、`@deepseek-ai/dsh-client-ui-settings`、`@deepseek-ai/dsh-client-locale`。
- peerDependencies：`@deepseek-ai/cordis`、`react`、`react-dom`（版本对齐 dsh-cost）；`engines.dsh: >=0.2.2-rc.3 <0.3.0`。
- 构建：沿用 dsh-cost 的 tsdown 包装（`window.__ModuleLoader__.load` 的 CJS factory），零运行时时依赖。
- 注册模式：`slots.inject('conversation.input.dock', () => slots.register({ name, id, order }, Component))`；`settings.section` 同理；所有注册由 `ctx.effect` 回收。

### 7.2 组件数据流

- `RedactBar` 挂载在 `conversation.input.dock`（session scope），获得 `useInput` 与 `inputActions`（标准 kit）。
- `const draft = useInput(s => s.draft)`、`const rev = useInput(s => s.draftRev)`、`const occurrences = useInput(s => s.occurrences)`。
- 效果：`draft` 变化 → 250ms 防抖 → `scanDraft(draft)` → `setHits`（若 `phase !== 'plain'` 跳过）。
- 渲染条件：`hits.length > 0` **或** 当前草稿仍是上次替换结果（可撤销）。只有两者都无时才返回 null——否则"已脱敏 + 撤销"会被误隐藏。
- 状态机：`detected`（有命中）→ `applied`（替换完成，可能有剩余命中）→ 草稿被编辑则回 `detected` 并清空可撤销态。撤销只在 `draft === after && draftRev === rev` 时可用。
- 命中集合按草稿内容缓存：同一内容不重复扫描（LRU 1 条即可）。
- 点击替换：从 `useInput.getState?`（或最近一次渲染的 draft）取最新值；校验 `draftRev`；`inputActions.setDraft(next)`；保存 `{ before, after, rev }` 用于撤销；写记录。

### 7.3 兼容与卸载

- 宿主未声明 `conversation.input.dock` 时 `slots.inject` 不触发，插件静默不激活（不报错、不占位）。
- 卸载：所有监听/计时器/注册都由 `ctx.effect`（或组件的 effect 清理）回收；localStorage 数据保留（用户可手动清，设置页给"清除记录"按钮）。
- 与网关型插件共存：它们作用于请求层，本插件作用于草稿层，可同时安装；若同时启用，网关看到的是已替换后的文本，不冲突。
- DSH 版本矩阵：rc.5 直测；rc.3 起声明兼容；CI 跑 dshq contract/doctor。

### 7.4 性能

- 防抖 250ms；扫描单次 O(文本长度 × 规则数)，规则预编译。
- 文本 > 512KB：不自动扫描，栏内给"内容较长，点击扫描"按钮。
- 目标：100KB 文本 < 50ms（桌面 Chromium）；1MB 手动扫描 < 400ms。
- 扫描运行在防抖回调里，不在渲染路径；结果小于 200 项时正常渲染，超出只显示前 50 项 + "还有 n 项"。

### 7.5 隐私要求（硬性）

- 无任何网络请求（不 fetch、不 WebSocket、不上报）；发布前用 DevTools 网络面板验证 + dshq 扫描。
- 不读剪贴板；写剪贴板仅发生在用户点击"复制脱敏版"。
- 原文不落盘：localStorage 只有遮罩摘要与类目计数；console 不打印命中内容。
- 不使用 `eval`/`new Function`/动态代码；无第三方运行时时依赖。
- 市场能力声明尽量为空（`capabilities: []`）。

## 8. v1 检测规则

> 全部本地、确定性；每条规则带 `ruleId` 与置信度。命中的默认勾选状态：高=勾选，中=勾选，低（疑似）=不勾选仅提示。

| ID | 类别 | 规则 | 置信度 |
|---|---|---|---|
| phone.cn | 手机号 | 可选 `+86`/`86` 前缀 + `1[3-9]` + 9 位数字；前后不能紧邻字母/数字；允许空格/短横分隔的 3-4-4（v1 只做连续 11 位 + +86 前缀，分隔格式留 v1.1） | 高 |
| id.cn18 | 身份证 | 17 位数字 + `[0-9Xx]`；MOD 11-2 校验通过；出生日期合法（1900-01-01..今天）；前两位行政区码在 GB/T 2260 现用集合内（不过则降为中置信） | 高 |
| bank.cn | 银行卡 | 13–19 位连续数字；Luhn 通过；首位 2–6 | 中 |
| key.openai | API Key | `sk-[A-Za-z0-9_-]{20,}`（含 `sk-proj-`）；排除 `sk-xxxx…`、`sk-test…` 之类占位 | 高 |
| key.github | API Key | `gh[pousr]_[A-Za-z0-9]{30,}`、`github_pat_[A-Za-z0-9_]{40,}` | 高 |
| key.aws | API Key | `AKIA[0-9A-Z]{16}`；`aws_secret_access_key` 赋值 | 高 |
| key.slack/google | API Key | `xox[abprs]-[A-Za-z0-9-]{10,}`；`AIza[0-9A-Za-z_-]{35}` | 高 |
| jwt | 令牌 | `eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}` | 高 |
| pem | 私钥 | `-----BEGIN [A-Z0-9 ]*PRIVATE KEY-----` 至对应 `-----END …-----`（含换行） | 高 |
| dsn | 连接串 | `(mongodb(\+srv)?|postgres(ql)?|mysql|redis|amqp|mssql)://[^\s:@/]+:[^\s@/]+@` | 高 |
| assign | 通用密钥 | `(api[_-]?key|apikey|secret|token|password|passwd|pwd|access[_-]?key)\s*[:=]\s*['\"]?[A-Za-z0-9_\-\.+/=]{12,}`；排除 `${…}`、`<…>`、`your_…`、`xxxx`、`***`、纯数字 | 中 |
| bearer | 令牌 | `Bearer\s+[A-Za-z0-9._~+/-]{20,}={0,2}` | 中 |
| entropy | 疑似密钥 | token 长度 32–128、≥3 个字符类、Shannon 熵 ≥ 3.5 bits/char；排除 `sha256:`/`md5:`/`integrity=`/`data:image/` 上下文；每份草稿最多提示 5 条 | 低（仅提示） |

- 重叠处理：同一区间多条规则命中取最长/最高置信度。
- 去重：同值合并为一项，记录 `×n`。
- 误报防线：边界检查（前后不得紧邻字母数字）、身份证校验位、Luhn、占位值排除；仍误报的走"忽略"。
- 漏报认知：v1 明确只覆盖上表；姓名/地址/内部代号不承诺。

## 9. 路线图（用户已确认的阶梯）

### v1（本文件）
检测栏 + 逐项勾选 + 一键替换 + 撤销 + 本地记录（仅遮罩摘要）。

**验收**：
- 粘贴含手机号 + 身份证 + `sk-` key 的文本 → ≤400ms 出现栏，类别正确；一键脱敏后草稿为占位符；撤销恢复；localStorage 无原文；无网络请求。
- 30 条正反例单测通过（订单号、时间戳、UUID、哈希、占位 key 不误报）。
- DSH 0.2.2-rc.5 桌面与 web 实测通过；卸载无残留（dshq contract）。

### v1.1
可解释命中（规则名/校验结果/遮罩预览）、逐项"本会话忽略"、自定义词典（纯词条 + 正则，导入/导出）、发送角标（`conversation.input.right` 显示未处理风险数）。

> 备注：公开 API 无法拦截 Enter/发送按钮，所以"发送前提醒"落成**发送按钮旁的角标**，不假装能拦截。

### v1.2
隐私回执（每条消息旁"已脱敏 n 项 · 查看"，展示遮罩前后的 diff）+ 会话隐私视图（会话页签或侧栏面板，先只接输入层数据，按时序：草稿 → 消息）。需要先核实 conversation view 注册 API；不可用则回退 `sidebar.panellist` + `main`。

### v2
host 侧接缝：undici dispatcher（请求）、`agent/pre-step`、`tools/pre-execute` / `tools/post-execute`、会话日志/遥测写入前。事件推送到前端，形成完整数据流 + 漏网告警。此版本会引入 network/fs/env 权限，需重新做信任设计与能力声明。

## 10. 测试策略

- **检测引擎**：规则正例（每类 ≥3）、反例（订单号、时间戳、UUID、git hash、base64、占位值）、校验位边界（身份证 X/大小写、Luhn）、重叠与去重、超大文本。
- **替换**：偏移正确性（从后往前）、编号、遮罩样式、chips 降级、撤销守卫（draftRev）。
- **组件**：用 mock 的 slots kit（模仿 dsh-cost 的测试做法）测状态机：idle → detected → expanded → applied → applied+remaining → 草稿编辑 → 重新检测；undo 守卫（draftRev）；键盘与 aria。
- **引用/芯片**：构造含 quote 芯片的草稿（内容含手机号），断言替换后引用文本仍在（摊平为纯文本）且命中被正确处理；含 @ 引用时只给"复制脱敏版"。
- **记录**：一次多类别替换只写一条记录、`items` 完整；撤销标记 `undone`；localStorage 中无哨兵原文。
- **隐私回归**：构造含唯一哨兵字符串的草稿，跑完整流程后断言 localStorage / console / DOM 文本中无哨兵原文（DOM 里只在遮罩预览中出现部分字符）。
- **性能**：100KB / 512KB / 1MB 文本扫描计时。
- **宿主冒烟**：DSH 0.2.2-rc.5 桌面 + web；安装/禁用/卸载；与一个网关型插件同时安装的共存测试。

## 11. 风险与对策

| 风险 | 对策 |
|---|---|
| 误报伤口碑 | 校验位/边界/占位排除；低置信默认不勾选；逐项忽略（v1.1）；测试集覆盖常见误报 |
| 用户不点 = 没保护 | 明确宣传"由你确认"；v1.1 发送角标；v2 host 层兜底（可选） |
| 与网关插件重叠 | 层次不同（草稿 vs 请求），可共存；市场页写明差异，不贬低竞品 |
| DSH API 漂移 | slot 存在性守卫；engines 范围；矩阵测试 |
| 大文本卡顿 | 防抖 + 512KB 阈值 + 手动扫描 |
| 审计记录本身泄密 | 只存遮罩摘要；哨兵测试进 CI |
| 命名/商标 | 发布前再查一次 npm/市场/商标；备选名已列 |

## 12. 留给构建者的决定

- 熵阈值与 token 切分细节的调参（以测试集为准）。
- 是否支持 15 位旧身份证（默认关）。
- 遮罩样式每类的字符保留量（给默认值，可微调）。
- 记录保留策略的具体淘汰参数（200/30 是建议值）。
- 图标与视觉（盾 + 盒子意象；配色走 DSH 设计 token）。
- 是否在 v1 就提交 dshq certify（建议是）。
- 英文文案与 README 的措辞。

## 13. 交付物

- 可安装的 `dsh-glassbox` npm 包（tgz 先行），含 patch、icon、locale、README 中英。
- 检测引擎与组件测试（vitest），CI 跑 doctor + contract。
- 设计文档本文件；后续 v1.1/v1.2/v2 各自的设计增量。
