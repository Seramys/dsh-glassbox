# dsh-glassbox · DSHG 侧边栏整页设计

- 日期：2026-12-15
- 状态：已批准（方案与五页签结构由作者确认）
- 范围：把玻璃盒从宿主「设置」里挪出来，做成与 DSHQ / DSHC 同级的一级页面

## 1. 意图与为什么

DSHQ 与 DSHC 都在宿主左侧栏各占一个入口，点进去是完整工作台；玻璃盒目前只是设置弹窗里的一个分节，曝光和可用面积都不对等。作者要求：移除设置里的「玻璃盒」，在侧边栏加 `DSHG`，点进去是与 DSHQ / DSHC 同构的整页。

## 2. 目标 / 非目标

**目标**

1. `sidebar.panellist` 注册 `DSHG` 图标，`main` 注册同 id 的整页。
2. 页面含五个页签：概览、记录、数据流、词典、设置。
3. 设置里的全部控件迁入页面「设置」页签，功能不丢。
4. 视觉与信息层级对齐 DSHC：品牌头 + 页签栏 + 卡片网格；暗色跟随宿主。
5. 移除 `settings.section` 注册；输入框提示条、发送键徽章、会话「隐私」页签保持原样。

**非目标**

- 不做独立本地控制台，也不套 iframe。
- 不改检测规则、存储格式或 host 接缝。
- 不新增网络请求。

**反目标**

- 注册了入口但拿不到会话 id 就崩溃；任何存储损坏必须降级为空态。
- 页面在窄窗口下横向溢出，或暗色下出现白底卡片。

## 3. 方案取舍

| 方案 | 说明 | 结论 |
|---|---|---|
| A. 原生 React 整页（DSHC 方式） | `main` 槽直接渲染仪表盘，复用现有 store 与组件 | **采用**：无额外进程，能直接读 settings/records/dictionary/seams |
| B. iframe 套本地控制台（DSHQ 方式） | 需要另建 web 服务与端口管理 | 不采用：玻璃盒没有可复用的控制台，成本与收益不成比例 |
| C. 保留设置分节，仅加一个跳转入口 | 改动最小 | 不采用：与作者要求的完整页面不符 |

## 4. 设计

### 4.1 注册

- 在 `src/client/index.ts` 删除 `SETTINGS_SECTION` 的 inject/register。
- 新增 `PANEL_ID = 'dsh-glassbox'`；`slots.inject('sidebar.panellist', …)` 注册
  `{ name: 'sidebar.panellist', id: PANEL_ID, order: 40, label: () => t('nav') }`，组件为 `GlassboxIcon`。
- `slots.inject('main', …)` 注册 `{ name: 'main', key: PANEL_ID, label: () => t('nav') }`，组件为 `GlassboxPage`。
- `nav` 文案：`DSHG`（中英一致，与 DSHQ/DSHC 并列）。
- 从 `ctx.get('sessions')` 软读取宿主会话服务，解析当前保留的会话 id（沿用 DSHC 的结构化读法），失败时页面仍能显示全局数据。

### 4.2 页面

组件 `src/client/ui/GlassboxPage.tsx`，内部状态只有一个 `page`，页签：

| 页签 | 数据与组件 |
|---|---|
| 概览 | 保护状态环（启用类别数 / 总类别数）、四张统计卡（本会话脱敏次数、覆盖类别、记录条数、出网观测）、最近 5 条记录、快捷跳转 |
| 记录 | 当前会话的掩码记录时间线，按类别筛选；无会话时展示全部记录（新增 `records.listAll()` 只读方法） |
| 数据流 | 复用 `PrivacyFlow` 与 `seams.get(sessionId)`，迁移 `PrivacyView` 的自动刷新逻辑 |
| 词典 | 复用 `DictionarySection` |
| 设置 | 复用 `SettingsSection` 的全部控件（启用、类别、样式、记录策略、清除、Host 观测、词典留在此页签还是词典页签二选一——选择：词典独立页签，设置页不再内嵌词典） |

品牌头：玻璃盒盾形标 + 「玻璃盒」 + 副标题「DSHG · 敏感信息防护」；右上角为页签区。

### 4.3 视觉

- 新样式前缀 `dshgb-page-*`，追加进现有 `GLASSBOX_CSS`；仅作用于页面根 `.dshgb-page`，不动输入条样式。
- 布局：`header`（brand + tabs）→ `main`（卡片网格）。卡片圆角 14px、1px 边框、玻璃盒现有 `--dshgb-surface/line/ink/muted` 变量；强调色 `--dshgb-accent`。
- 断点：`@media (max-width: 900px)` 统计卡从 4 列降到 2 列，页签允许横向滚动；`max-width: 620px` 降到 1 列。
- 暗色：继承 `.dshgb-scope` 的 `body[data-ds-dark-theme]` 变量覆盖，无需额外规则。

### 4.4 无障碍

- 页签使用 `role="tablist"` / `role="tab"` + `aria-selected`，方向键不强制实现（与宿主既有页面一致）。
- 状态环与统计卡有文本数值，不只靠颜色。
- 空态给出一句说明，不渲染空白卡片。

## 5. 改动清单

- `src/client/index.ts`：删 settings 注册；加 `main` + `sidebar.panellist`；读 sessions。
- `src/client/ui/GlassboxPage.tsx`（新）：页面壳与五个页签。
- `src/client/ui/GlassboxLogo.tsx`（新）：侧栏图标与品牌标。
- `src/client/ui/OverviewPage` / `RecordsPage` / `FlowPage` / `SettingsPage`（新，或合并进 GlassboxPage；实现时按可读性拆）。
- `src/client/ui/styles.ts`：追加页面样式。
- `src/client/locale/zh.ts` / `en.ts`：新增 `nav`、页签名、统计卡与空态文案。
- `src/client/store/records.ts`：新增 `listAll()`（只读、按时间倒序）。
- 测试：`tests/client/registration.test.ts` 改为断言 `main` / `sidebar.panellist` 且不再有 `settings.section`；新增页面渲染与页签切换测试；`settings-section.test.tsx` 改为直接渲染组件。

## 6. 验证

1. `npm test` 全绿。
2. `npm run typecheck`。
3. `npm run build` 产出 `lib/client.js`、`lib/index.js`。
4. 在桌面 profile 里安装本地构建，确认左侧栏出现 DSHG、点开五页签可用、设置弹窗里不再有玻璃盒、输入框提示条仍工作。
