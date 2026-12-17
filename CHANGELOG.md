# Changelog

## 0.3.13 — 2026-12-17

### 修复

- **桌面端数据流与记录页永远为空**：桌面应用从 `dsh-app://app` 提供页面，所有
  `/dsh-glassbox/api/*` 请求由 Electron 主进程的 `forwardWebRequest` 转发到宿主。
  转发前它会删掉 `host`、`origin`、`cookie`、`sec-fetch-site` 四个头，再补上自己的
  会话 cookie —— 于是到达宿主路由的请求既没有 Origin 也没有可比的 Host，被本插件的
  同源围栏判成跨站请求，一律 403。表现为：数据流页始终为空，必须先点开另一个会话
  再切回来才有内容；重启后再次为空。

  围栏现在把「无 Origin + loopback Host」认作 shell 的转发形态（浏览器发起跨站请求
  一定会带 Origin，DNS 重绑定页也带自己的 Host），其余情况仍然拒绝。同时给全部插件
  路由声明了 `auth: 'anonymous'`：宿主对未声明的路由默认要求存活 Peer，桌面端页面
  没有该凭据，会在围栏之前就被 403 拒掉。

  实测：桌面端 `/dsh-glassbox/api/seams/sessions` 现在返回 200，带回 36 条观测与
  会话标题「你好」；`/dsh-glassbox/api/info` 返回 200。

## 0.3.10 — 2026-12-17

### 修复

- **GitHub 秘密扫描的 16 条误报**：gitleaks 的豁免清单里带着厂商公开的示例密钥
  （`AIzaSy…` 等），它们以完整字面量写进了生成的规则表，GitHub 按格式匹配后把每一条
  都报成「公开泄露的 Google API 密钥」。拆成两段字符串没有用——打包器会把相邻字面量
  重新拼回去，而 `lib/` 是提交进仓库的。现在生成器把 20 字符以上的字面量替换成
  `hash:<fnv>` 指纹，适配层对命中值做同样的指纹比对：豁免照旧生效，源码与产物里都
  不再存在任何密钥形态的字符串（构建后 `AIza` / `AKIA` / `ghp_` / `sk-` 匹配数均为 0）。

## 0.3.8 — 2026-12-17

### 新增

- **反馈页**（第六个页签）：按 DSHQ 的反馈流程一比一实现——选类型（Bug / 建议 / 咨询）、
  写标题与描述、可选附带诊断信息、实时预览并可直接编辑最终 Markdown，然后「提交到
  GitHub」打开预填好的 issue 页面，或「复制 Markdown」。插件本身不发送任何内容。
- 诊断信息只含版本、DSH 版本、系统、profile、当前页与最近一条错误摘要；新增
  `GET /dsh-glassbox/api/info` 提供这些事实（DSH 版本从 profile 的
  `@deepseek-ai/dsh` 清单读取）。
- 仓库新增 `.github/ISSUE_TEMPLATE/{bug,feature,question}.yml`，反馈页按分类打开
  对应模板并把正文预填进 `details` 字段。

### 修复

- **词典下拉改为向上展开**：卡片恢复原始高度，下拉在添加表单上方展开，不再需要把
  卡片撑高，也不会溢出卡片边缘。

## 0.3.6 — 2026-12-17

### 新增 / 修复

- **数据流按会话标题选择**：host 现在收集 `session/title` 事件（DSH 自动生成的会话
  摘要标题）并随观测数据一起落盘，数据流页的会话条显示标题而不是会话 id 的后 8 位；
  没有标题的会话仍回退到短 id。
- **下拉列表不再让页面滚动**：`focus()` 默认会把元素滚进视口，之前每次点开下拉整页
  都会跳一下。现在所有聚焦都用 `preventScroll`，并且下拉列表改为挂到 `body` 的浮层
  （portal + fixed 定位），由触发器矩形定位，滚动或缩放时跟随；卡片继续裁剪自身内容，
  列表不再被卡片边缘切掉，空间不足时自动向上展开。
- 会话条胶囊加了最大宽度，长标题省略显示。

## 0.3.5 — 2026-12-16

### 修复

- **下拉列表没有样式**：原生 `<select>` 的弹出列表由浏览器绘制，边框、悬停高亮和行距
  都无法用 CSS 控制（截图里那行系统蓝就是它）。设置页的「高熵检测」「脱敏记录」和
  词典的「命中类别」改为插件自绘的下拉：卡片语言一致的圆角面板、柔和阴影、当前项
  高亮加勾选、悬停反馈，并保留 listbox 语义与完整键盘操作（方向键、Home/End、
  Enter 选中、Esc 关闭、点击外部关闭）。

## 0.3.4 — 2026-12-16

### 新增 / 变更

- **UI 重做**：概览、记录、数据流、词典、设置五个页面换成与 DSHQ / DSHC 同一套卡片语言——
  18px 圆角、发丝边框、双层柔和阴影；卡片悬浮时上浮 2px、阴影加深，并有一道高光扫过
  （DSHQ 的 card-sheen 同款）；卡片与统计卡入场有轻微错峰上浮动画，系统开启
  「减少动态效果」时全部关闭。页面底色加了一层极淡的网格。
- **概览**：环形进度 + 标题区（eyebrow、状态胶囊、本地检测 / 只存掩码标签）；四张带图标
  的统计卡（本会话脱敏、覆盖类别、留存记录、出网观测）；左侧最近记录、右侧快捷入口卡片。
- **记录**：顶部三张汇总卡；默认范围改为「全部会话」（重启后不再需要先点开会话才有数据），
  可切回「当前会话」；保留类别筛选与空态提示。
- **数据流**：三张汇总卡（观测环节、命中项、涉及类别）；会话选择条；host 侧观测数据
  落盘持久化（`$DSH_HOME/dsh-glassbox-seams.json`），重开不再依赖点击会话触发回放；
  新增 `/dsh-glassbox/api/seams/sessions` 路由返回有观测的会话列表。
- **词典**：词条计数、空态卡片、网格化添加表单、行悬浮反馈、分类徽标。
- **设置**：卡片化分区（总开关、检测类别网格、替换样式、高级与记录、关于、词典）；
  替换样式改为选项卡片 + **实时预览**：用当前类别开关与样式即时脱敏示例文本
  （`电话 13800138000，邮箱 zhang.san@qq.com`），切换掩码/占位符或编号立刻可见效果。

## 0.3.3 — 2026-12-16

### 新增

- **插件自带更新检查，不再依赖插件市场**：host 半边直接读 npm 的 `latest` 标签，
  发现新版本后 DSHG 页面右上角出现「↑ 更新」按钮；点击即下载并安装到当前
  profile，全程显示真实进度——下载阶段按实际字节数算百分比与速率（KB/s、MB/s），
  安装阶段按时间推进，完成后进入「正在重启插件」。
- **设置 → 关于**：显示当前版本、安装方式（npm 包 / 本地源码）、包名，提供
  「检查更新」与「更新到 x.y.z」两个按钮，并实时显示更新进度与结果。
- 更新成功后按钮立即消失，并把已安装的版本记在 localStorage：运行中的旧 bundle
  不会再把同一个版本报成「有新版本」，刷新或切页都不会让按钮复活。

### 修复

- 安装阶段遇到 Windows 文件占用（宿主正在读 profile 的 package.json）时自动重试两次。
- 进度轮询容忍一次失败：`dsh plugin add` 会短暂替换插件文件，单次请求失败不再
  被误判为「已重启」。

## 0.2.6 — 2026-12-16

### 修复

- **从 GitHub 源码安装后插件无法加载**：`lib/` 被 `.gitignore` 整个忽略，仓库里
  没有构建产物，于是 `dsh plugin add github:Seramys/dsh-glassbox` 装完没有
  `lib/index.js`，启动时 `Cannot find module ... lib/index.js`（市场在 npm 映射
  尚未建立时会退回这条安装路径）。现在把 `lib/index.js` 与 `lib/client.js` 纳入
  版本库（source map 仍忽略），`github:` 安装无需构建即可加载。npm 包不受影响。

## 0.2.5 — 2026-12-16

### 变更

- **去掉 DSH 版本上限**：`engines.dsh` 由 `>=0.2.2-rc.3 <0.3.0` 改为 `>=0.2.0-rc.1`，
  不再限制上界。逐版核对过客户端槽位：`sidebar.panellist` 在 0.2.0-rc.1 起就有，
  `conversation.input.dock` / `conversation.input.right` / `conversation.view` 在
  0.2.0-rc.1 起就有，`main` 由 layout 包从 0.2.0-rc.1 起渲染；0.3.0-rc.2 的槽位名
  与 0.2 逐字一致，locale 服务的 `register` / `bind` 签名也没有变化。

## 0.2.4 — 2026-12-15

### 新增

- **DSHG 侧边栏整页**：玻璃盒从设置分节升级为一级页面，与 DSHQ、DSHC 并列。
  五个页签：概览（保护状态环、四项统计、最近记录、快捷入口）、记录（当前会话
  的掩码时间线，按类别筛选）、数据流（宿主观测的出网与工具环节，支持自动刷新）、
  词典（自定义词条）、设置（原设置分节的全部控件）。设置弹窗里不再有玻璃盒
  入口；输入框提示条、发送键徽章与会话「隐私」页签保持不变。
- **专属图标**：侧栏与页面头部改用插件自带图标（紫色 G 环 + 鲸鱼），白底已抠除，
  16px 下与 DSHQ、DSHC 同一尺寸、同一静止透明度。

### 修复

- npm 包补上 `LICENSE` 与 `assets/brand/logo.png`（此前 `package.json` 声明 MIT，
  但 tarball 里没有许可证文件）。
- 记录存储新增只读 `listAll()`，供页面在无当前会话时列出全部掩码记录。

## 0.2.3 — 2026-12-14

### 修复

- **补上入口导出的 `name`**。Cordis 用入口模块导出的 `name` 给插件 fiber 命名；
  没有时 `fiber.name` 会解析成最近一个有名字的祖先（实测 `Include`），按名字
  观察生命周期的工具因此认错这个插件，在 dshq 的旧版体检里表现为 5 个 DSH
  版本全部加载失败、兼容性 0 分、总分 30。现在导出 `name = 'dsh-glassbox'`，
  与 `inject` 并列，和官方插件的写法一致。

## 0.2.2 — 2026-12-14

**隐私工作流：敏感信息流经了哪里。**

- 新增「隐私工作流」面板：按轮次分组的瀑布图 + 详情面板，回答的是「我脱敏的
  内容去了哪里」，而不是「这次运行做了什么」。
  - 左侧瀑布图：每步一行，时间、类型徽标（六种，各有配色）、工具名、**真实
    时间轴上的位置标记**（按与第一步的实际间隔定位，停顿一眼可见）、命中数、
    距上一步的间隔。
  - 右侧详情面板：点任意一行打开——时间、轮次、距上一步、状态（正常/调用失败），
    以及**类别分布条**（每类的数量与占比，颜色与筛选 chips 一致）。
  - 类别筛选：只看「手机号」流经了哪些环节。
  - 失败工具：红色徽标 + 详情里标「调用失败」。
  - 窄窗口自动改为上下堆叠。
- **隐私数据流图**（替代瀑布图作为主视图）：按轮次分行——每一轮一行，行内按
  时间从左到右排开，左侧标注「第 N 轮 / N 步」，轮与轮之间留白分隔；参照 dshq 的依赖图形态，用原生 SVG
  画成左→右的节点图——每个节点是一步（类型徽标、工具名、命中类别圆点、数量），
  连线是同一份数据从一步流到下一步，选中节点有描边高亮。点击节点在下方展开
  详情：时间、状态、第几步、类别分布条。
  - 时间接近的步骤合并成一列并上下排列，避免长会话把图拉成一条细线。
  - 图宽于面板时横向滚动，短图居中；点阵背景呼应 dshq 的画布。
  - 零依赖：不用 React Flow 或任何图表库，节点位置由布局算法直接算出。
- Host 半边记录结构化步骤：`kind`、`tool`（工具名）、`error`（是否失败）、
  `turn`（轮次号）。轮次号由 host 在 `turn/start` 时精确计数——那个事件本身
  不带文本，所以不会变成一条观测，但它是唯一准确的轮次边界。
- 流量条用固定刻度（10 项封顶）而不是「相对最重的一步」：只有一项时相对刻度
  会画成满格红色，读起来像「最高危」，实际只是一项。
- 修复布局：隐私视图之前只设了 `max-width` 居中，没有接管高度，导致内容贴顶、
  下方大片空白、内容多了不滚动。现在撑满视图区并自己滚动，宽度自适应
  （和宿主的「轨迹」页一致，侧边栏开关时会跟着变宽变窄）。
- 「自动刷新」从原生 checkbox 换成胶囊开关（原生控件的平台样式和周围 UI 永远不搭）。


## 0.2.2 — 2026-12-12

**隐私视图收尾：自动刷新与绕过告警。**

- **自动刷新**：隐私页签打开后每 4 秒拉一次宿主侧接缝计数，不再需要点「刷新」。
  可以关掉（页签里的「自动刷新」开关），关掉后手动刷新仍然可用。
- **绕过告警**：接缝观测到的敏感信息，意味着这段文本**没经过输入框脱敏**
  就出去了（工具结果、文件内容、历史消息，或者直接按了回车）。页签顶部
  会列出这些项，逐条标注「未经过脱敏」并高亮。
- 顺手修正一处设计错误：早前版本试图用文本指纹把接缝观测绑定到脱敏动作，
  但脱敏后的草稿只含占位符、host 根本观测不到它，这个绑定**永远不可能成立**。
  已删除该逻辑（`docs/` 里留了说明），指纹字段保留为关联用。


## 0.2.1 — 2026-12-12

**v1.2 自定义词典 · v1.3 隐私回执与隐私视图 · v2 宿主接缝观测**

### v1.2 自定义词典
- 设置页新增「自定义词典」：词条 + 类别 + 备注，上限 500 条，支持 JSON
  导入/导出。公司名、项目代号、内部术语都能自己声明。
- 词典命中的占位符带备注：`【自定义：项目代号】`；无备注时是 `【自定义】`。
- 新增 `dictionary` 类别（设置页、locale、掩码、占位符全链路）。
- 词条按字面量匹配（正则元字符全部转义），大小写不敏感，前后不紧邻
  字母数字——`C++` 不会被当成"C 加任意字符"。

### v1.3 隐私回执与隐私视图
- 脱敏后卡片出现「回执」：逐项 `掩码 → 占位符` 对照，底部一句
  「模型收到的就是右列内容；原文从未离开本机」。回执只在内存里，按会话
  分组，上限 50 条，不含原文。
- 新增会话页签「隐私」：本会话的脱敏时间线（时间、来源、逐项对照）+
  按类别的汇总。数据来自记录存储，只有掩码。

### v2 宿主接缝观测与数据流
- Host 半边从空壳变成真正的插件：监听 `session/event`，对
  `user/message`、`assistant/*`、`tool/*` 事件里的文本叶子跑同一套检测
  引擎，**只记每类命中的数量**，不存任何原文。
- 只读路由 `GET /dsh-glassbox/api/seams?session=<id>`：Host/Origin 双重
  同源检查、仅回环、仅 GET、`no-store`。
- 隐私视图新增「出网与工具侧（Host 观测）」区：按时间列出每个接缝的
  类别计数。设置页新增「Host 侧观测」开关。
- 明确不做的事：**不修改**任何请求、响应、工具结果。改写语义是网关型
  插件（dsh-privacy-gateway、dsh-mask）的职责；glassbox 只做观测层，
  与它们共存而不是竞争。

### 修复
- 热重载（fiber restart）后插件回不到 active：host 半边原先注册了两个 effect，
  重启时新 effect 可能在旧 disposer 之前跑，重复注册同一条路由会抛错。现在
  整块 host 半边在**一个** effect 里，一次 dispose 覆盖全部注册。
- 去掉未使用的 `sessions` 注入（事件通过 `ctx.on` 到达，不需要该服务）。

### 其它
- README 的「跟随输入框」截图重拍：旧图是 0.1.x 的界面（规则名还是 `phone.cn`、
  卡片贴着输入框），且示例 key 现在会被熵门拒绝。新图是侧边栏展开/收起的
  上下对照，标注了两次的真实几何（左 469/宽 774 → 左 286/宽 918，与输入框一致）。
- `follow.png` 之前漏在 `package.json` 的 `files` 之外，npm 页面上是破图，已补。

### 验证
- 147 个测试；dshq 契约 7/7。
- 真实 DSH 端到端验证：词典命中并替换为 `【自定义：项目代号】`、
  回执对照、隐私页签时间线、host 路由返回接缝计数且不含原文。


## 0.2.0 — 2026-12-12

**体验层：看得见的理由、记得住的误报、忘不了的风险。**

- **规则可解释**：每行命中带 `reason`（`checksum` / `label` / `prefix` /
  `context` / `entropy` / `shape`），悬停规则名显示「`phone.cn` · 固定格式」
  「`id.cn18` · 校验位通过」。原因由规则本身决定：带校验位的规则说校验位，
  带标签的说标签，其余按域推断，不是事后编的文案。
- **逐项本会话忽略**：每行悬停出现「忽略」，把这一项按「规则 + 值」记入
  本会话忽略集。同一值不再提示，同规则的另一个值仍会报——误报记忆不会
  误伤真阳性。
- **发送键旁的未处理角标**：`conversation.input.right` 槽里一个小盾牌，
  显示草稿中未处理项的数量（只数默认勾选的项，低置信提示不算）。
  草稿干净时是灰色空盾，有风险时是强调色加数字。公开契约没有发送拦截，
  所以这是提示，不是闸门。
- 设置页类别从 8 个补到 12 个（此前 `email` / `network` / `identity` /
  `crypto` 四类有规则但没开关）。
- README「看效果」按新 UI 重拍，新增忽略与角标的说明。


## 0.1.5 — 2026-12-12

- **不再移植 5 条按文件类型限定的 gitleaks 规则**（`.tf` / `.yaml` / `.php` /
  `nuget.config` / `.p12`）。草稿没有文件名，这类规则无法确认自己在正确
  上下文里，会在不该报的地方乱报（例如把任意 YAML 里的 `password:` 标成
  「HashiCorp Terraform password」）。同样的内容仍由通用 `assign` 规则报出，
  只是不再谎称知道文件类型。
- **密钥体熵门**：形状像密钥但内容无信息的串不再命中——单个字符重复
  （`sk-aaaa…`）、短周期重复（`a1B2c3D4` × 4）、等差/循环序列
  （`sk-0123456789…`、`ghp_abcdef…`）。真实密钥的熵在 4–5 bits/char，
  这些都在 1–3 之间。gitleaks 自己也用熵做同样的过滤。
- 测试夹具相应改成真实形态的高熵串（此前用全 `a`，本身就不像真密钥）。


## 0.1.4 — 2026-12-12

**规则库：12 条 → 282 条，并重构成按领域分模块。**

结构

- `detector/rules/` 按保护对象拆成六个模块：`personal`（人的标识）、
  `international`（国际号码）、`financial`（钱与资产）、`network`（基础设施）、
  `credentials`（凭据）、`pii`（带标签的个人信息），加上 `data.ts`（区号、
  域名白名单、占位值判定）与 `index.ts`（汇总与顺序）。
- 规则 id 统一为 `<域>.<对象>`（`phone.cn`、`bank.iban`、`webhook.dingtalk`）。
- 每条规则带中文可读名称，命中时显示「Stripe access token」而不是
  `gl.stripe-access-token`；规则 id 保留在 tooltip 里便于排查。
- 新增 `docs/rules.md`：结构图、命名约定、添加规则的模板与三条硬约束、
  重叠优先级、性能约束、误报语料说明。
- 新增 `npm run rules:stats`（按模块/类别统计规则数与标注率）与
  `npm run rules:build`（重新生成 gitleaks 规则）。

规则

- 移植 gitleaks 官方配置（MIT）的 221 条厂商签名，覆盖 129 个厂商家族。
- 手写规则从 12 条扩到 61 条，新增：
  - 邮箱、国际号码（E.164 / 北美 / 英国）、中国固话（真实区号白名单）
  - 手机号分隔写法、15 位旧身份证、港澳身份证、台湾身份证、中国护照、
    港澳台通行证、驾驶证、军官证、外国人永居证、车牌、统一社会信用代码
  - IPv4 / IPv6 / MAC（私网降为提示）
  - 银行卡 IBAN（mod-97）、BTC / ETH 地址、BIP-39 助记词
  - 中文键名赋值、带标签的中文 PII（姓名、地址、微信、QQ、学号、
    病历号、保单号、证券账户）
  - 海外个人标识：美国 SSN、英国 NINO、日本个人编号、韩国居民号、
    欧盟 VAT、加拿大 SIN
  - 国内云厂商（阿里云、腾讯云、华为云）与 Azure / DigitalOcean / npm 令牌
  - URL 内嵌密码、URL 查询参数密钥、企业微信 / 钉钉 / 飞书 / Slack webhook
  - 短密码门槛从 12 位降到 6 位；`bearer` 改为大小写不敏感

引擎

- **关键字门控**：gitleaks 规则带 `keywords`，草稿不含关键词就跳过。
  1MB 扫描从 749ms 降到 **145ms**。
- **长串防护**：超过 2048 字符的连续非空白串在扫描视图里替换成等长空格
  （偏移不变），挡住 gitleaks 模式的二次回溯——512KB 长串从 9.3 秒降到
  **56ms**。
- **anchored 优先级**：靠标签匹配的规则（`证券账户：A123456789`）胜过
  只认形状的规则（台湾身份证），不再出现同一段文本被报成错误类别。
- **crypto 类别**：加密地址不再被标成「银行卡号」。
- 新增规则库结构测试：id 唯一、类别合法、模式可编译、低置信不预勾选、
  手写规则必须有标签、id 命名合规、无「模式与校验互相矛盾」的死规则。

验证

- 98 个测试全绿；规则库覆盖探针 **46/46** 个场景族全部命中。
- 误报语料：29 条刁钻文本（文档示例、模板变量、哈希、时钟时间、SSH 地址、
  格式说明、中国客服号）**0 误报**；另一组 20 条常见文本只有 1 条命中，
  是私网 IP 的低置信提示（设计如此）。
- dshq 契约 7/7。

## 0.1.3 — 2026-12-11

- The detection card is a fully rounded, floating card with a 10px gap above the
  composer, a hairline divider before the detail list, softer elevation and a
  reduced-motion-aware entrance.
- The card is rendered through a portal on `<body>`, so no transformed ancestor
  can break its fixed positioning.


## 0.1.2 — 2026-12-11

- The detection bar is now anchored to the live composer card: exact width match,
  no seam above the input, and it follows the card when sidebars or the right
  panel open/close, when the session changes, or when the window resizes.
- The dock seat no longer occupies a flex item, so dsh-cost's whale and edge
  light stay flush with the card.


## 0.1.1 — 2026-12-11

- README：顶部新增品牌 hero 图（logo + 主张 + 产品卡），「看效果」换成桌面端/网页端的真实运行截图，与 GitHub 页面保持一致。

## 0.1.0 — 2026-12-11

Initial release.

- Composer dock card: detected items are listed above the input with masked
  previews, per-item checkboxes, one-click placeholder replacement, undo and
  dismiss; drafts with `@` file references get copy-only mode.
- Local deterministic detector: CN phone, 18-digit ID card (MOD 11-2 checksum +
  birth date + area code), bank card (Luhn), API keys/tokens (`sk-`, GitHub,
  AWS, Slack, Google, JWT, Bearer), generic secret assignments, PEM private
  keys, connection strings and high-entropy suspects.
- Settings section: 8 category switches, placeholder/mask style, numbering,
  high-entropy level, record mode and a two-step clear.
- Masked-only records in localStorage (200 per session, 30 sessions); zero
  network, no clipboard reads, no raw values in logs, storage or the DOM.
- Brand logo, Chinese and English READMEs, CI (Ubuntu + Windows, typecheck,
  tests, build, dshq quality gate) and a tag-driven npm release workflow with
  provenance.
