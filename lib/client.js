window.__ModuleLoader__.load({
	id: "dsh-glassbox",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		let react = require("react");
		let react_dom = require("react-dom");
		let react_jsx_runtime = require("react/jsx-runtime");
		// src/client/kit.ts
		/** Resolve the session the main view is retaining, never throwing. */
		function createSessionSource(service) {
			const read = () => {
				try {
					return Object.values(service?.list?.getSnapshot().byId ?? {}).find((row) => (row?.retainedBy?.mainView ?? 0) > 0)?.id;
				} catch {
					return;
				}
			};
			return {
				get: read,
				subscribe: (listener) => service?.list?.subscribe?.(listener) ?? (() => {})
			};
		}
		// src/client/locale/zh.ts
		var zh_default = {
			settingsNav: "玻璃盒",
			nav: "DSHG",
			"page.title": "玻璃盒",
			"page.subtitle": "DSHG · 敏感信息防护",
			"page.tab.overview": "概览",
			"page.tab.records": "记录",
			"page.tab.flow": "数据流",
			"page.tab.dictionary": "词典",
			"page.tab.settings": "设置",
			"page.overview.ring": "已启用 {on} / {total} 类",
			"page.overview.ringLabel": "类别启用",
			"page.overview.headline": "你看到的，就是模型收到的。",
			"page.overview.note": "敏感信息在本机识别、由你逐项确认；原文不出本机，记录只留掩码。",
			"page.overview.eyebrow": "敏感信息防护总览",
			"page.overview.metaLocal": "本地检测",
			"page.overview.metaMasked": "只存掩码",
			"page.overview.on": "防护开启",
			"page.overview.off": "防护关闭",
			"page.stat.session": "本会话脱敏",
			"page.stat.sessionHint": "当前会话内的脱敏次数",
			"page.stat.categoriesHint": "本会话命中过的类别",
			"page.stat.recordsHint": "本地留存的掩码记录",
			"page.stat.seamsHint": "宿主观测到的出网环节",
			"page.stat.categories": "覆盖类别",
			"page.stat.records": "留存记录",
			"page.stat.seams": "出网观测",
			"page.recent": "最近记录",
			"page.recentHint": "只保留掩码预览与占位符",
			"page.viewAll": "查看全部",
			"page.quick": "快捷入口",
			"page.quick.records": "查看全部脱敏记录，按类别筛选",
			"page.quick.flow": "宿主观测到的数据流向",
			"page.quick.dictionary": "管理自定义词条",
			"page.quick.settings": "检测类别、替换样式与关于",
			"page.records.all": "全部",
			"page.records.empty": "还没有记录。发一条消息，命中后在这里出现。",
			"page.records.emptyHint": "记录保存在本机浏览器中，重启后仍在。",
			"page.records.statRecords": "留存记录数",
			"page.records.statCategories": "覆盖类别",
			"page.records.statItems": "脱敏项数",
			"page.records.emptyFilter": "这个类别还没有记录。",
			"page.records.note": "只保留掩码预览与占位符；原文从未写入。",
			"page.scope.aria": "记录范围",
			"page.scope.all": "全部会话",
			"page.scope.session": "当前会话",
			"page.flow.noSession": "打开一个会话后，在这里查看它的数据流。",
			"page.flow.noSessionHint": "有观测数据后会自动显示。",
			"page.flow.sessionPick": "会话",
			"page.flow.observeOff": "Host 侧观测已关闭",
			"page.flow.observeOffHint": "在 设置 → Host 侧观测 中开启。",
			"page.flow.statSteps": "观测环节",
			"page.flow.statItems": "命中项",
			"page.flow.statCategories": "涉及类别",
			"page.tab.feedback": "反馈",
			"feedback.eyebrow": "FEEDBACK",
			"feedback.title": "反馈与建议",
			"feedback.note": "问题、建议或疑问都会成为 GitHub 上的一条 issue。提交前你可以检查并编辑最终内容，点「提交到 GitHub」后在 GitHub 页面确认即可。",
			"feedback.chipPublic": "内容公开",
			"feedback.chipNoLogin": "无需登录插件",
			"feedback.category": "类型",
			"feedback.categoryHint": "决定打开哪个 GitHub issue 模板",
			"feedback.content": "内容",
			"feedback.contentHint": "标题一句话说清问题，描述里可以附上复现步骤",
			"feedback.fieldTitle": "标题",
			"feedback.fieldDesc": "描述",
			"feedback.markdownHint": "支持 Markdown。提交前请确认内容里没有 token、密钥或私有地址。",
			"feedback.diagnostics": "诊断信息",
			"feedback.diagnosticsHint": "只带版本、系统、当前页与最近一条错误摘要；不含插件路径、记录内容或日志原文",
			"feedback.include": "附带诊断信息",
			"feedback.preview": "GitHub Issue 预览",
			"feedback.bodyEditable": "正文（可编辑）",
			"feedback.noTitle": "（还没有标题）",
			"feedback.resetBody": "恢复自动生成",
			"feedback.edited": "已手动编辑，改动会原样提交；描述变化不再覆盖这份预览。",
			"feedback.tooLong": "内容较长，GitHub 可能拒绝超长链接。可以精简描述，或先复制 Markdown 再粘贴到 GitHub。",
			"feedback.submit": "提交到 GitHub",
			"feedback.copy": "复制 Markdown",
			"feedback.footnote": "会在新标签页打开 github.com/{repo}，点 Submit new issue 才会真正提交。",
			"feedback.safetyTitle": "提交前自查",
			"feedback.safetyBody": "诊断信息只包含版本、系统、当前页和最近一条错误摘要。预览里的内容会原样进入 GitHub issue，请确认没有 token、密钥或私有地址。",
			"feedback.copied": "已复制 Markdown",
			"feedback.copyFailed": "剪贴板不可用，请手动选择预览内容复制",
			"feedback.needTitle": "先写标题和描述，再提交到 GitHub",
			"feedback.opened": "已在新标签页打开 GitHub，确认后点 Submit new issue",
			"feedback.unknown": "未知",
			"feedback.none": "无",
			"feedback.cat.bug": "Bug 报告",
			"feedback.cat.bug.hint": "检测不准、替换出错、界面异常",
			"feedback.cat.bug.titlePlaceholder": "Bug 报告：一句话描述",
			"feedback.cat.feature": "功能建议",
			"feedback.cat.feature.hint": "新的能力或改进想法",
			"feedback.cat.feature.titlePlaceholder": "功能建议：一句话描述",
			"feedback.cat.question": "问题咨询",
			"feedback.cat.question.hint": "使用方式、配置疑问",
			"feedback.cat.question.titlePlaceholder": "问题咨询：一句话描述",
			"feedback.diag.version": "玻璃盒版本",
			"feedback.diag.dsh": "DSH 版本",
			"feedback.diag.system": "系统",
			"feedback.diag.profile": "Profile",
			"feedback.diag.page": "当前页",
			"feedback.diag.error": "最近错误",
			"page.dictionary.note": "公司名、项目代号、内部术语；命中后按所选类别提示。",
			"update.button": "更新",
			"update.tip": "有新版本 {latest}，点击更新",
			"update.downloading": "正在下载…",
			"update.installing": "正在安装…",
			"update.verifying": "正在校验…",
			"update.restarting": "已更新，正在重启插件…",
			"update.done": "已更新到 {latest}。",
			"update.preparing": "准备更新…",
			"update.available": "发现新版本 {latest}（当前 {current}）。",
			"update.current": "已是最新版本 {current}。",
			"update.failed": "检查失败：",
			"about.title": "关于",
			"about.version": "当前版本",
			"about.install": "安装方式",
			"about.package": "包名",
			"about.npm": "npm 包（随 DSH profile 安装）",
			"about.local": "本地源码（开发链接）",
			"about.unknown": "未知",
			"about.check": "检查更新",
			"about.checking": "检查中…",
			"about.update": "更新到 {latest}",
			"about.updating": "更新中 {percent}%",
			"settings.title": "敏感信息防护",
			"settings.masterHint": "总开关与提示条状态，关闭后不再检测。",
			"settings.categoriesHint": "已启用 {on} / {total} 类",
			"settings.styleHint": "脱敏时把命中的值换成什么，下方实时预览效果。",
			"settings.styleMaskHint": "保留部分字符，如 138****8000",
			"settings.styleTagHint": "整段替换为标签，如【手机号】",
			"settings.previewLabel": "实时预览",
			"settings.previewBefore": "原文",
			"settings.previewAfter": "脱敏后",
			"settings.behavior": "高级与记录",
			"settings.hostObserveHint": "统计工具结果与模型流中的命中数量，不记内容。",
			"settings.enabled": "启用敏感信息提示条",
			"settings.categories": "检测类别",
			"settings.style": "替换样式",
			"settings.styleMask": "掩码（保留部分字符）",
			"settings.styleTag": "占位符（如【手机号】）",
			"settings.numberPlaceholders": "多个同类占位符编号",
			"settings.highEntropy": "高熵字符串检测",
			"settings.highEntropyOff": "关闭",
			"settings.highEntropyHint": "提示",
			"settings.highEntropyCheck": "严格",
			"settings.records": "脱敏记录",
			"settings.recordsOff": "不记录",
			"settings.recordsSession": "仅本次会话",
			"settings.recordsPersist": "本地持久化（仅掩码）",
			"settings.clearRecords": "清除记录",
			"settings.clearConfirm": "再次点击确认清除",
			"settings.cleared": "已清除",
			"settings.recordsUnit": "条记录",
			"settings.language": "语言",
			"settings.languageHost": "跟随宿主",
			"dock.summary": "检测到敏感信息",
			"dock.itemsUnit": "项",
			"dock.view": "查看",
			"dock.dismiss": "忽略",
			"dock.collapse": "收起",
			"dock.long": "内容较长，点击扫描",
			"dock.scan": "扫描",
			"dock.apply": "脱敏所选",
			"dock.applyOne": "一键脱敏",
			"dock.undo": "撤销",
			"dock.applied": "已脱敏",
			"dock.remaining": "仍有",
			"dock.stale": "草稿刚变化，已重新检测",
			"dock.copy": "复制脱敏版",
			"dock.copied": "已复制脱敏版",
			"dock.copyUnavailable": "剪贴板不可用，未复制；可手动选择并复制",
			"dock.chipsHint": "草稿含文件引用，整段替换会丢失引用",
			"dock.undoUnavailable": "草稿已变化，无法撤销",
			"category.phone": "手机号",
			"category.idcard": "身份证号",
			"category.bankcard": "银行卡号",
			"category.crypto": "加密地址",
			"category.dictionary": "自定义词条",
			"category.email": "邮箱",
			"category.network": "IP / MAC",
			"category.identity": "其它证件",
			"category.apikey": "API Key",
			"category.secret": "密钥",
			"category.pem": "PEM 私钥",
			"category.dsn": "连接串",
			"category.suspicious": "疑似密钥",
			"reason.checksum": "校验位通过",
			"reason.label": "带标签",
			"reason.prefix": "厂商前缀",
			"reason.context": "赋值/协议上下文",
			"reason.entropy": "高熵串",
			"reason.shape": "固定格式",
			"reason.dictionary": "来自你的词典",
			"dock.ignoreItem": "忽略",
			"dock.ignoreItemHint": "本会话不再提示这一项（误报）",
			"dictionary.legend": "自定义词典",
			"dictionary.countLabel": "个词条",
			"dictionary.empty": "还没有词条。公司名、项目代号、内部术语都可以加进来。",
			"dictionary.valueLabel": "词条内容",
			"dictionary.valuePlaceholder": "例如： glassbox 项目",
			"dictionary.categoryLabel": "命中类别",
			"dictionary.noteLabel": "备注（占位符会显示）",
			"dictionary.notePlaceholder": "例如：公司名",
			"dictionary.add": "添加",
			"dictionary.remove": "删除词条",
			"dictionary.export": "导出 JSON",
			"dictionary.import": "导入 JSON",
			"dictionary.clear": "清空",
			"dictionary.error": "添加失败：词条为空、过长或已存在；导入文件格式不正确。",
			"receipt.title": "隐私回执",
			"receipt.note": "模型收到的就是右列内容；原文从未离开本机。",
			"receipt.empty": "还没有脱敏记录。",
			"receipt.view": "回执",
			"privacy.tab": "隐私",
			"privacy.title": "会话隐私",
			"privacy.refresh": "刷新",
			"privacy.empty": "这个会话还没有脱敏动作。",
			"privacy.disabled": "记录已关闭，看不到隐私视图。",
			"privacy.summary": "共 {actions} 次脱敏，{items} 项",
			"privacy.via.replace": "替换草稿",
			"privacy.via.copy": "复制脱敏版",
			"privacy.seamsTitle": "出网与工具侧（Host 观测）",
			"privacy.seamsNote": "这些计数的原文不在输入框里，由宿主侧观察得到；只记数量，不记内容。",
			"privacy.seam.llm": "模型流",
			"privacy.seam.tool": "工具结果",
			"privacy.seam.user": "用户消息",
			"privacy.seam.redacted": "已脱敏",
			"privacy.seam.unhandled": "未经过脱敏",
			"privacy.autoRefresh": "自动刷新",
			"privacy.bound": "这条已脱敏",
			"privacy.boundHint": "宿主侧观察到的这段文本，正是这次脱敏产生的",
			"privacy.alert.title": "有内容绕过了输入框",
			"privacy.alert.body": "{n} 处接缝观测到敏感信息，但没有对应的脱敏动作——这些内容可能是工具结果、文件内容或历史消息带出去的。",
			"workflow.title": "隐私工作流",
			"workflow.meta": "{turns} 轮 · {steps} 个环节",
			"workflow.note": "按时间顺序列出敏感信息流经的每一步：你发出的、模型决定调用的、工具返回的、模型回复的。",
			"workflow.all": "全部",
			"workflow.turn": "第 {n} 轮",
			"workflow.turnMeta": "{n} 个环节",
			"workflow.kind.user": "用户消息",
			"workflow.kind.toolCall": "工具调用",
			"workflow.kind.toolResult": "工具结果",
			"workflow.kind.assistant": "助手回复",
			"workflow.kind.context": "上下文",
			"workflow.kind.system": "系统",
			"workflow.detail.total": "本环节命中 {n} 项",
			"workflow.detail.title": "环节详情",
			"workflow.detail.noTool": "（无工具）",
			"workflow.detail.close": "关闭详情",
			"workflow.detail.time": "时间",
			"workflow.detail.turn": "轮次",
			"workflow.detail.gap": "距上一步",
			"workflow.detail.status": "状态",
			"workflow.detail.ok": "正常",
			"workflow.detail.breakdown": "类别分布",
			"workflow.detail.note": "这一步的文本里检测到上述敏感信息。原文不会出现在这里，只保留类别与数量。",
			"flow.title": "隐私数据流",
			"flow.note": "每个节点是一步，连线是同一份数据从一步流到下一步。点击节点看详情。",
			"flow.meta": "{n} 个节点",
			"flow.detail.step": "第几步",
			"flow.detail.note": "节点里的彩色圆点是命中的类别；原文不会出现在这里。",
			"flow.edge": "流向",
			"flow.zoomIn": "放大",
			"flow.zoomOut": "缩小",
			"flow.fit": "适应画布",
			"flow.empty": "这个会话还没有观测到出网或工具环节。发一条消息后，宿主侧会开始记录数据流向。",
			"flow.turn": "第{n}轮",
			"flow.steps": "{n} 步",
			"workflow.detail.tool": "工具",
			"workflow.detail.error": "状态",
			"workflow.detail.errorYes": "调用失败",
			"workflow.emptyFilter": "这个类别没有流经任何环节。",
			"settings.hostObserve": "Host 侧观测（工具结果 / 模型流计数）",
			"badge.clean": "草稿中没有待处理的敏感信息",
			"badge.outstanding": "还有 {n} 项敏感信息未处理"
		};
		// src/client/locale/en.ts
		var en_default = {
			settingsNav: "Glassbox",
			nav: "DSHG",
			"page.title": "Glassbox",
			"page.subtitle": "DSHG · Sensitive data protection",
			"page.tab.overview": "Overview",
			"page.tab.records": "Records",
			"page.tab.flow": "Data flow",
			"page.tab.dictionary": "Dictionary",
			"page.tab.settings": "Settings",
			"page.overview.ring": "{on} / {total} categories on",
			"page.overview.ringLabel": "categories on",
			"page.overview.headline": "What you see is what the model receives.",
			"page.overview.note": "Sensitive values are detected locally and confirmed item by item; raw values never leave this machine and records keep masks only.",
			"page.overview.eyebrow": "Sensitive-data protection overview",
			"page.overview.metaLocal": "detected locally",
			"page.overview.metaMasked": "masks only",
			"page.overview.on": "Protection on",
			"page.overview.off": "Protection off",
			"page.stat.session": "Redactions this session",
			"page.stat.sessionHint": "redaction actions in this session",
			"page.stat.categoriesHint": "categories hit this session",
			"page.stat.recordsHint": "masked records kept locally",
			"page.stat.seamsHint": "outbound steps observed by the host",
			"page.stat.categories": "Categories covered",
			"page.stat.records": "Records kept",
			"page.stat.seams": "Outbound observations",
			"page.recent": "Recent records",
			"page.recentHint": "masked previews and placeholders only",
			"page.viewAll": "View all",
			"page.quick": "Shortcuts",
			"page.quick.records": "All redaction records, filter by category",
			"page.quick.flow": "Host-observed data flow",
			"page.quick.dictionary": "Manage custom terms",
			"page.quick.settings": "Categories, replacement style and About",
			"page.records.all": "All",
			"page.records.empty": "No records yet. They appear here once a draft is redacted.",
			"page.records.emptyHint": "Records are kept in this browser and survive restarts.",
			"page.records.statRecords": "records kept",
			"page.records.statCategories": "categories covered",
			"page.records.statItems": "items redacted",
			"page.records.emptyFilter": "No records in this category yet.",
			"page.records.note": "Masked previews and placeholders only; the raw text is never stored.",
			"page.scope.aria": "Record scope",
			"page.scope.all": "All sessions",
			"page.scope.session": "Current session",
			"page.flow.noSession": "Open a session to see its data flow here.",
			"page.flow.noSessionHint": "It appears automatically once there is data.",
			"page.flow.sessionPick": "Session",
			"page.flow.observeOff": "Host-side observation is off",
			"page.flow.observeOffHint": "Turn it on in Settings → Host-side observation.",
			"page.flow.statSteps": "observed steps",
			"page.flow.statItems": "items hit",
			"page.flow.statCategories": "categories",
			"page.tab.feedback": "Feedback",
			"feedback.eyebrow": "FEEDBACK",
			"feedback.title": "Feedback & ideas",
			"feedback.note": "A problem, an idea or a question becomes a GitHub issue. Review and edit the final text before submitting; the GitHub page is where it is actually filed.",
			"feedback.chipPublic": "public",
			"feedback.chipNoLogin": "no plugin login",
			"feedback.category": "Type",
			"feedback.categoryHint": "Chooses which GitHub issue template opens",
			"feedback.content": "Details",
			"feedback.contentHint": "One clear title, reproduction steps in the description",
			"feedback.fieldTitle": "Title",
			"feedback.fieldDesc": "Description",
			"feedback.markdownHint": "Markdown is supported. Check there is no token, key or private address before submitting.",
			"feedback.diagnostics": "Diagnostics",
			"feedback.diagnosticsHint": "Versions, system, current tab and the last error summary only — no paths, record content or logs",
			"feedback.include": "Attach diagnostics",
			"feedback.preview": "GitHub issue preview",
			"feedback.bodyEditable": "Body (editable)",
			"feedback.noTitle": "(no title yet)",
			"feedback.resetBody": "Restore auto-generated",
			"feedback.edited": "Edited by hand — your text is submitted as-is and no longer follows the description.",
			"feedback.tooLong": "Long content; GitHub may reject an over-long link. Shorten it or copy the Markdown instead.",
			"feedback.submit": "Submit to GitHub",
			"feedback.copy": "Copy Markdown",
			"feedback.footnote": "Opens github.com/{repo} in a new tab; the issue is filed when you press Submit new issue.",
			"feedback.safetyTitle": "Before you submit",
			"feedback.safetyBody": "Diagnostics carry only versions, system, current tab and the last error summary. The preview is filed verbatim — check there is no token, key or private address.",
			"feedback.copied": "Markdown copied",
			"feedback.copyFailed": "Clipboard unavailable — select the preview and copy it manually",
			"feedback.needTitle": "Write a title and description first",
			"feedback.opened": "GitHub opened in a new tab — press Submit new issue there",
			"feedback.unknown": "unknown",
			"feedback.none": "none",
			"feedback.cat.bug": "Bug report",
			"feedback.cat.bug.hint": "Wrong detection, bad replacement, broken UI",
			"feedback.cat.bug.titlePlaceholder": "Bug: one-line summary",
			"feedback.cat.feature": "Feature request",
			"feedback.cat.feature.hint": "A new capability or an improvement",
			"feedback.cat.feature.titlePlaceholder": "Feature: one-line summary",
			"feedback.cat.question": "Question",
			"feedback.cat.question.hint": "Usage or configuration help",
			"feedback.cat.question.titlePlaceholder": "Question: one-line summary",
			"feedback.diag.version": "Glassbox",
			"feedback.diag.dsh": "DSH",
			"feedback.diag.system": "System",
			"feedback.diag.profile": "Profile",
			"feedback.diag.page": "Tab",
			"feedback.diag.error": "Last error",
			"page.dictionary.note": "Company names, project codenames and internal terms; hits report as the chosen category.",
			"update.button": "Update",
			"update.tip": "Version {latest} is available — click to update",
			"update.downloading": "Downloading…",
			"update.installing": "Installing…",
			"update.verifying": "Verifying…",
			"update.restarting": "Updated — restarting the plugin…",
			"update.done": "Updated to {latest}.",
			"update.preparing": "Preparing update…",
			"update.available": "Version {latest} is available (you have {current}).",
			"update.current": "You are on the latest version {current}.",
			"update.failed": "Check failed: ",
			"about.title": "About",
			"about.version": "Version",
			"about.install": "Installed as",
			"about.package": "Package",
			"about.npm": "npm package (inside a DSH profile)",
			"about.local": "Local source (development link)",
			"about.unknown": "unknown",
			"about.check": "Check for updates",
			"about.checking": "Checking…",
			"about.update": "Update to {latest}",
			"about.updating": "Updating {percent}%",
			"settings.title": "Sensitive data protection",
			"settings.masterHint": "Master switch and bar state; off means no detection.",
			"settings.categoriesHint": "{on} / {total} categories on",
			"settings.styleHint": "What a hit is replaced with — live preview below.",
			"settings.styleMaskHint": "keeps part of the value, e.g. 138****8000",
			"settings.styleTagHint": "replaces the whole value, e.g. [phone]",
			"settings.previewLabel": "Live preview",
			"settings.previewBefore": "Original",
			"settings.previewAfter": "Redacted",
			"settings.behavior": "Advanced & records",
			"settings.hostObserveHint": "Counts hits in tool results and model streams, never content.",
			"settings.enabled": "Enable the sensitive-data bar",
			"settings.categories": "Detection categories",
			"settings.style": "Replacement style",
			"settings.styleMask": "Mask (keep part of the value)",
			"settings.styleTag": "Placeholder (e.g. [phone])",
			"settings.numberPlaceholders": "Number multiple placeholders",
			"settings.highEntropy": "High-entropy string detection",
			"settings.highEntropyOff": "Off",
			"settings.highEntropyHint": "Hint",
			"settings.highEntropyCheck": "Strict",
			"settings.records": "Redaction records",
			"settings.recordsOff": "Do not record",
			"settings.recordsSession": "This session only",
			"settings.recordsPersist": "Persist locally (masked only)",
			"settings.clearRecords": "Clear records",
			"settings.clearConfirm": "Click again to confirm",
			"settings.cleared": "Cleared",
			"settings.recordsUnit": "records",
			"settings.language": "Language",
			"settings.languageHost": "Follow host",
			"dock.summary": "Sensitive data detected",
			"dock.itemsUnit": "items",
			"dock.view": "View",
			"dock.dismiss": "Dismiss",
			"dock.collapse": "Hide",
			"dock.long": "Content is large — scan manually",
			"dock.scan": "Scan",
			"dock.apply": "Redact selected",
			"dock.applyOne": "Redact all",
			"dock.undo": "Undo",
			"dock.applied": "Redacted",
			"dock.remaining": "Still",
			"dock.stale": "Draft changed — re-scanned",
			"dock.copy": "Copy redacted version",
			"dock.copied": "Redacted version copied",
			"dock.copyUnavailable": "Clipboard unavailable — copy the redacted text manually",
			"dock.chipsHint": "Draft has file references; replacing would drop them",
			"dock.undoUnavailable": "Draft changed — undo unavailable",
			"category.phone": "Phone number",
			"category.idcard": "ID card",
			"category.bankcard": "Bank card",
			"category.crypto": "Crypto address",
			"category.dictionary": "Custom term",
			"category.email": "Email",
			"category.network": "IP / MAC",
			"category.identity": "Other ID",
			"category.apikey": "API Key",
			"category.secret": "Secret",
			"category.pem": "PEM private key",
			"category.dsn": "Connection string",
			"category.suspicious": "Suspicious key",
			"reason.checksum": "checksum verified",
			"reason.label": "explicit label",
			"reason.prefix": "vendor prefix",
			"reason.context": "assignment or protocol context",
			"reason.entropy": "high entropy",
			"reason.shape": "fixed shape",
			"reason.dictionary": "from your dictionary",
			"dock.ignoreItem": "Ignore",
			"dock.ignoreItemHint": "Do not report this item again in this session (false positive)",
			"dictionary.legend": "Custom dictionary",
			"dictionary.countLabel": "terms",
			"dictionary.empty": "No terms yet. Company names, project codenames and internal terms all belong here.",
			"dictionary.valueLabel": "Term",
			"dictionary.valuePlaceholder": "e.g. glassbox project",
			"dictionary.categoryLabel": "Report as",
			"dictionary.noteLabel": "Note (shown in the placeholder)",
			"dictionary.notePlaceholder": "e.g. company name",
			"dictionary.add": "Add",
			"dictionary.remove": "Remove term",
			"dictionary.export": "Export JSON",
			"dictionary.import": "Import JSON",
			"dictionary.clear": "Clear",
			"dictionary.error": "Could not add: term empty, too long, or already present; import file malformed.",
			"receipt.title": "Privacy receipts",
			"receipt.note": "What the model received is the right column; raw values never left this machine.",
			"receipt.empty": "No redactions yet.",
			"receipt.view": "Receipts",
			"privacy.tab": "Privacy",
			"privacy.title": "Session privacy",
			"privacy.refresh": "Refresh",
			"privacy.empty": "No redactions in this session yet.",
			"privacy.disabled": "Records are off, so there is no privacy view to show.",
			"privacy.summary": "{actions} redaction(s), {items} item(s)",
			"privacy.via.replace": "draft replaced",
			"privacy.via.copy": "redacted copy",
			"privacy.seamsTitle": "Outbound and tool seams (host observation)",
			"privacy.seamsNote": "These counts come from the host half; only counts are kept, never content.",
			"privacy.seam.llm": "model stream",
			"privacy.seam.tool": "tool result",
			"privacy.seam.user": "user message",
			"privacy.seam.redacted": "redacted",
			"privacy.seam.unhandled": "not redacted",
			"privacy.autoRefresh": "Auto-refresh",
			"privacy.bound": "this one was redacted",
			"privacy.boundHint": "The text the host observed is exactly what this redaction produced",
			"privacy.alert.title": "Something bypassed the composer",
			"privacy.alert.body": "{n} seam observation(s) found sensitive data with no matching redaction — it may have left through a tool result, a file, or an earlier message.",
			"workflow.title": "Privacy workflow",
			"workflow.meta": "{turns} turn(s) · {steps} step(s)",
			"workflow.note": "Every step sensitive data passed through, in order: what you sent, what the model chose to call, what the tool returned, what the model answered.",
			"workflow.all": "All",
			"workflow.turn": "Turn {n}",
			"workflow.turnMeta": "{n} step(s)",
			"workflow.kind.user": "User message",
			"workflow.kind.toolCall": "Tool call",
			"workflow.kind.toolResult": "Tool result",
			"workflow.kind.assistant": "Assistant",
			"workflow.kind.context": "Context",
			"workflow.kind.system": "System",
			"workflow.detail.total": "{n} hit(s) in this step",
			"workflow.detail.title": "Step detail",
			"workflow.detail.noTool": "(no tool)",
			"workflow.detail.close": "Close detail",
			"workflow.detail.time": "Time",
			"workflow.detail.turn": "Turn",
			"workflow.detail.gap": "Since previous",
			"workflow.detail.status": "Status",
			"workflow.detail.ok": "OK",
			"workflow.detail.breakdown": "By category",
			"workflow.detail.note": "This step's text contained the categories above. Raw values never appear here — only categories and counts.",
			"flow.title": "Data flow",
			"flow.note": "Each node is a step; an edge is the same data moving from one step to the next. Click a node for detail.",
			"flow.meta": "{n} node(s)",
			"flow.detail.step": "Step",
			"flow.detail.note": "The coloured dots in a node are the categories it hit; raw values never appear here.",
			"flow.edge": "flow",
			"flow.zoomIn": "Zoom in",
			"flow.zoomOut": "Zoom out",
			"flow.fit": "Fit to canvas",
			"flow.empty": "No outbound or tool steps observed in this session yet. The host starts recording the flow once a message is sent.",
			"flow.turn": "T{n}",
			"flow.steps": "{n} steps",
			"workflow.detail.tool": "Tool",
			"workflow.detail.error": "Status",
			"workflow.detail.errorYes": "Call failed",
			"workflow.emptyFilter": "This category did not pass through any step.",
			"settings.hostObserve": "Host-side observation (tool/model counts)",
			"badge.clean": "No sensitive data left in the draft",
			"badge.outstanding": "{n} sensitive item(s) still unhandled"
		};
		// src/client/locale/index.ts
		/** Locale namespace this plugin registers with the host. */
		const NS = "glassbox";
		// src/client/store/records.ts
		/** localStorage key the records array lives under. */
		const RECORDS_KEY = "dshgb.records.v1";
		/** Per-session cap on kept records; older ones are evicted on append. */
		const MAX_RECORDS_PER_SESSION = 200;
		/** Cap on distinct sessions kept, evicting by the oldest most-recent record. */
		const MAX_SESSIONS = 30;
		/**
		* djb2 (initial 5381) over UTF-16 code units, unsigned, base36. Hashes a
		* session id so raw session identifiers never reach localStorage.
		*/
		function hashSessionId(id) {
			let h = 5381;
			for (let i = 0; i < id.length; i++) h = h * 33 + id.charCodeAt(i) >>> 0;
			return h.toString(36);
		}
		/** Orders by `at` descending, most recently appended first on ties. */
		function compareSlotsNewestFirst(a, b) {
			if (a.rec.at !== b.rec.at) return b.rec.at - a.rec.at;
			return b.index - a.index;
		}
		/** Copies an item with exactly the five schema fields, dropping anything else. */
		function normalizeItem(item) {
			return {
				category: item.category,
				ruleId: item.ruleId,
				count: item.count,
				previews: [...item.previews],
				placeholder: item.placeholder
			};
		}
		/** Deep-enough copy so callers can never mutate stored records. */
		function cloneRecord(rec) {
			const copy = {
				id: rec.id,
				at: rec.at,
				session: rec.session,
				items: rec.items.map(normalizeItem),
				via: rec.via
			};
			if (rec.undone === true) copy.undone = true;
			if (rec.fingerprint !== void 0) copy.fingerprint = rec.fingerprint;
			return copy;
		}
		/** Stable session id when the platform lacks crypto.randomUUID. */
		function defaultId() {
			const randomUUID = globalThis.crypto?.randomUUID;
			if (typeof randomUUID === "function") return randomUUID.call(globalThis.crypto);
			return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
		}
		/** Parses the stored array, skipping anything malformed; failures yield []. */
		function loadRecords(storage) {
			if (storage === null) return [];
			let raw;
			try {
				raw = storage.getItem(RECORDS_KEY);
			} catch {
				return [];
			}
			if (raw === null) return [];
			let parsed;
			try {
				parsed = JSON.parse(raw);
			} catch {
				return [];
			}
			if (!Array.isArray(parsed)) return [];
			const records = [];
			for (const entry of parsed) {
				if (entry === null || typeof entry !== "object") continue;
				const r = entry;
				if (typeof r.id !== "string" || typeof r.at !== "number" || typeof r.session !== "string" || !Array.isArray(r.items)) continue;
				if (r.via !== "replace" && r.via !== "copy") continue;
				const items = [];
				for (const rawItem of r.items) {
					if (rawItem === null || typeof rawItem !== "object") continue;
					const item = rawItem;
					if (typeof item.category !== "string" || typeof item.ruleId !== "string" || typeof item.count !== "number" || typeof item.placeholder !== "string") continue;
					if (!Array.isArray(item.previews)) continue;
					const previews = item.previews.filter((p) => typeof p === "string");
					items.push({
						category: item.category,
						ruleId: item.ruleId,
						count: item.count,
						previews,
						placeholder: item.placeholder
					});
				}
				const rec = {
					id: r.id,
					at: r.at,
					session: r.session,
					items,
					via: r.via
				};
				if (r.undone === true) rec.undone = true;
				records.push(rec);
			}
			return records;
		}
		/** Writes the plain records array; write failures degrade to in-memory records. */
		function persistRecords(storage, records) {
			if (storage === null) return;
			try {
				storage.setItem(RECORDS_KEY, JSON.stringify(records));
			} catch {}
		}
		/**
		* Keeps the latest MAX_RECORDS_PER_SESSION records per session and at most
		* MAX_SESSIONS sessions, ranked by each session's most recent record.
		* Append order (array order) is preserved in the result.
		*/
		function pruneRecords(records) {
			if (records.length === 0) return records;
			const bySession = /* @__PURE__ */ new Map();
			records.forEach((rec, index) => {
				const slot = {
					rec,
					index
				};
				const list = bySession.get(rec.session);
				if (list === void 0) bySession.set(rec.session, [slot]);
				else list.push(slot);
			});
			const sessions = [...bySession.values()].map((list) => ({
				list,
				newest: list.reduce((a, b) => compareSlotsNewestFirst(b, a) < 0 ? b : a)
			}));
			sessions.sort((a, b) => compareSlotsNewestFirst(a.newest, b.newest));
			const kept = [];
			for (const session of sessions.slice(0, MAX_SESSIONS)) {
				const newestFirst = [...session.list].sort(compareSlotsNewestFirst);
				kept.push(...newestFirst.slice(0, MAX_RECORDS_PER_SESSION));
			}
			if (kept.length === records.length) return records;
			kept.sort((a, b) => a.index - b.index);
			return kept.map((slot) => slot.rec);
		}
		/**
		* localStorage-backed masked-redaction record store. Storage is optional and
		* every access is failure-tolerant: null storage or a throwing getItem/setItem
		* degrades to in-memory behavior without throwing. Items are normalized to
		* exactly the schema fields on append, so raw values are never persisted, and
		* only RECORDS_KEY is ever written.
		*/
		function createRecordStore(storage, options) {
			const now = options?.now ?? (() => Date.now());
			const newId = options?.id ?? defaultId;
			let records = loadRecords(storage);
			return {
				append(record) {
					const full = {
						id: newId(),
						at: now(),
						session: record.session,
						items: record.items.map(normalizeItem),
						via: record.via,
						...record.fingerprint !== void 0 ? { fingerprint: record.fingerprint } : {}
					};
					records = pruneRecords([...records, full]);
					persistRecords(storage, records);
					return cloneRecord(full);
				},
				list(session) {
					return records.map((rec, index) => ({
						rec,
						index
					})).filter((slot) => slot.rec.session === session).sort(compareSlotsNewestFirst).map((slot) => cloneRecord(slot.rec));
				},
				listAll() {
					return records.map((rec, index) => ({
						rec,
						index
					})).sort(compareSlotsNewestFirst).map((slot) => cloneRecord(slot.rec));
				},
				markUndone(id) {
					let changed = false;
					const next = records.map((rec) => {
						if (rec.id !== id || rec.undone === true) return rec;
						changed = true;
						return {
							...rec,
							undone: true
						};
					});
					if (!changed) return;
					records = next;
					persistRecords(storage, records);
				},
				clear() {
					records = [];
					if (storage === null) return;
					try {
						const removeItem = storage.removeItem;
						if (typeof removeItem === "function") removeItem.call(storage, RECORDS_KEY);
						else storage.setItem(RECORDS_KEY, "[]");
					} catch {}
				},
				count() {
					return records.length;
				}
			};
		}
		// src/client/store/dictionary.ts
		/** localStorage key the dictionary lives under. */
		const DICTIONARY_KEY = "dshgb.dictionary.v1";
		/** Minimal structural shape a persisted entry must have. */
		const CATEGORIES$1 = /* @__PURE__ */ new Set([
			"phone",
			"idcard",
			"bankcard",
			"crypto",
			"email",
			"network",
			"identity",
			"apikey",
			"secret",
			"pem",
			"dsn",
			"suspicious",
			"dictionary"
		]);
		/** Whether a parsed value is a usable entry. */
		function isValidEntry(value) {
			if (value === null || typeof value !== "object") return false;
			const candidate = value;
			if (typeof candidate.value !== "string" || candidate.value.length === 0) return false;
			if (candidate.value.length > 200) return false;
			if (typeof candidate.category !== "string" || !CATEGORIES$1.has(candidate.category)) return false;
			if (candidate.note !== void 0 && typeof candidate.note !== "string") return false;
			return true;
		}
		/** Deep-copies valid entries out of an unknown payload, capping the count. */
		function sanitize(parsed) {
			if (!Array.isArray(parsed)) return [];
			const seen = /* @__PURE__ */ new Set();
			const entries = [];
			for (const raw of parsed) {
				if (!isValidEntry(raw)) continue;
				const key = raw.value.toLowerCase();
				if (seen.has(key)) continue;
				seen.add(key);
				entries.push({
					value: raw.value,
					category: raw.category,
					...raw.note !== void 0 && raw.note !== "" ? { note: raw.note } : {}
				});
				if (entries.length >= 500) break;
			}
			return entries;
		}
		/**
		* localStorage-backed dictionary store. Storage is optional and every access
		* is failure-tolerant, matching the settings store's discipline.
		*/
		function createDictionaryStore(storage) {
			let entries = load(storage);
			const subscribers = /* @__PURE__ */ new Set();
			function persist() {
				if (storage === null) return;
				try {
					storage.setItem(DICTIONARY_KEY, JSON.stringify(entries));
				} catch {}
			}
			function load(storage) {
				if (storage === null) return [];
				try {
					const raw = storage.getItem(DICTIONARY_KEY);
					if (raw === null) return [];
					return sanitize(JSON.parse(raw));
				} catch {
					return [];
				}
			}
			return {
				get() {
					return entries;
				},
				add(entry) {
					const value = entry.value.trim();
					if (value.length === 0 || value.length > 200) return false;
					if (entries.some((candidate) => candidate.value.toLowerCase() === value.toLowerCase())) return false;
					const next = {
						value,
						category: CATEGORIES$1.has(entry.category) ? entry.category : "dictionary",
						...entry.note !== void 0 && entry.note !== "" ? { note: entry.note } : {}
					};
					entries = [...entries, next].slice(-500);
					persist();
					for (const fn of subscribers) fn(entries);
					return true;
				},
				remove(value) {
					entries = entries.filter((candidate) => candidate.value !== value);
					persist();
					for (const fn of subscribers) fn(entries);
				},
				clear() {
					entries = [];
					persist();
					for (const fn of subscribers) fn(entries);
				},
				/** Replaces the whole dictionary from an imported payload. */
				import(parsed) {
					const incoming = sanitize(parsed);
					if (incoming.length === 0) return 0;
					entries = incoming;
					persist();
					for (const fn of subscribers) fn(entries);
					return incoming.length;
				},
				subscribe(fn) {
					subscribers.add(fn);
					return () => {
						subscribers.delete(fn);
					};
				}
			};
		}
		/**
		* In-memory receipts for the current page lifetime. No storage: closing the
		* window forgets them, which is the right retention for a UI affordance.
		*/
		function createReceiptStore() {
			const bySession = /* @__PURE__ */ new Map();
			let seq = 0;
			return {
				/** Adds one receipt; returns it. Capping drops the oldest in that session. */
				append(sessionId, items, fingerprint) {
					if (items.length === 0) return null;
					seq += 1;
					const receipt = {
						id: `r${seq}`,
						at: Date.now(),
						items: [...items],
						...fingerprint !== void 0 ? { fingerprint } : {}
					};
					const list = bySession.get(sessionId) ?? [];
					list.push(receipt);
					if (list.length > 50) list.splice(0, list.length - 50);
					bySession.set(sessionId, list);
					return receipt;
				},
				list(sessionId) {
					return bySession.get(sessionId) ?? [];
				},
				/** Receipts that have not been used yet (the privacy view consumes all). */
				count(sessionId) {
					return (bySession.get(sessionId) ?? []).length;
				}
			};
		}
		// src/client/store/seams.ts
		/** Route paths; the host registers the same literals. */
		const INFO_PATH = "/dsh-glassbox/api/info";
		const SEAMS_PATH = "/dsh-glassbox/api/seams";
		const SEAMS_SESSIONS_PATH = "/dsh-glassbox/api/seams/sessions";
		/** How long a fetch result is reused before asking again. */
		const CACHE_MS = 5e3;
		/**
		* Fetches the seam observations for one session, with a short cache and no
		* throwing: the caller renders an empty section on any failure.
		*/
		function createSeamClient(fetchImpl = globalThis.fetch) {
			const cache = /* @__PURE__ */ new Map();
			return {
				async get(sessionId) {
					if (fetchImpl === void 0) return [];
					const cached = cache.get(sessionId);
					if (cached !== void 0 && Date.now() - cached.at < CACHE_MS) return cached.observations;
					try {
						const response = await fetchImpl(`${SEAMS_PATH}?session=${encodeURIComponent(sessionId)}`, {
							credentials: "same-origin",
							headers: { accept: "application/json" }
						});
						if (!response.ok) return [];
						const body = await response.json();
						if (body === null || typeof body !== "object") return [];
						const raw = body.observations;
						if (!Array.isArray(raw)) return [];
						const observations = raw.filter(isObservation);
						cache.set(sessionId, {
							at: Date.now(),
							observations
						});
						return observations;
					} catch {
						return [];
					}
				},
				/** Every session with observations, newest first. Never throws. */
				async sessions() {
					if (fetchImpl === void 0) return [];
					try {
						const response = await fetchImpl(SEAMS_SESSIONS_PATH, {
							credentials: "same-origin",
							headers: { accept: "application/json" }
						});
						if (!response.ok) return [];
						const body = await response.json();
						if (body === null || typeof body !== "object") return [];
						const raw = body.sessions;
						if (!Array.isArray(raw)) return [];
						return raw.filter(isSeamSession);
					} catch {
						return [];
					}
				}
			};
		}
		/** Reads the host's diagnostics facts; never throws. */
		async function fetchHostInfo(fetchImpl = globalThis.fetch) {
			if (fetchImpl === void 0) return null;
			try {
				const response = await fetchImpl(INFO_PATH, {
					credentials: "same-origin",
					headers: { accept: "application/json" }
				});
				if (!response.ok) return null;
				const body = await response.json();
				if (typeof body.version !== "string") return null;
				return {
					version: body.version,
					profile: typeof body.profile === "string" ? body.profile : "desktop",
					installKind: body.installKind === "local" ? "local" : "npm",
					platform: typeof body.platform === "string" ? body.platform : "unknown",
					arch: typeof body.arch === "string" ? body.arch : "unknown",
					node: typeof body.node === "string" ? body.node : "unknown",
					...typeof body.dshVersion === "string" ? { dshVersion: body.dshVersion } : {}
				};
			} catch {
				return null;
			}
		}
		/** Whether a parsed item is a session summary. */
		function isSeamSession(value) {
			if (value === null || typeof value !== "object") return false;
			const candidate = value;
			return typeof candidate.session === "string" && typeof candidate.count === "number" && typeof candidate.lastAt === "number" && (candidate.title === void 0 || typeof candidate.title === "string");
		}
		/** Whether one parsed item has the shape the view renders. */
		function isObservation(value) {
			if (value === null || typeof value !== "object") return false;
			const candidate = value;
			if (typeof candidate.at !== "number" || typeof candidate.seam !== "string") return false;
			if (typeof candidate.total !== "number") return false;
			if (candidate.counts === null || typeof candidate.counts !== "object") return false;
			if (candidate.fingerprint !== void 0 && typeof candidate.fingerprint !== "string") return false;
			if (candidate.kind !== void 0 && typeof candidate.kind !== "string") return false;
			if (candidate.tool !== void 0 && typeof candidate.tool !== "string") return false;
			if (candidate.error !== void 0 && typeof candidate.error !== "boolean") return false;
			if (candidate.turn !== void 0 && typeof candidate.turn !== "number") return false;
			return true;
		}
		// src/client/store/settings.ts
		/** localStorage key the settings snapshot lives under. */
		const SETTINGS_KEY = "dshgb.settings.v1";
		/** Everything on, placeholder style, persist records. */
		const DEFAULT_SETTINGS = {
			enabled: true,
			/** Host-half seam observation (counts only, never text). */
			hostObserve: true,
			categories: {
				phone: true,
				idcard: true,
				bankcard: true,
				crypto: true,
				dictionary: true,
				email: true,
				network: true,
				identity: true,
				apikey: true,
				secret: true,
				pem: true,
				dsn: true,
				suspicious: true
			},
			style: "placeholder",
			numberPlaceholders: true,
			highEntropy: "hint",
			records: "persist"
		};
		/** Fresh copy of the defaults (categories included). */
		function defaultsSnapshot() {
			return {
				...DEFAULT_SETTINGS,
				categories: { ...DEFAULT_SETTINGS.categories }
			};
		}
		/**
		* Shallow-merges `patch` over `base`, skipping undefined values, and
		* deep-merges `categories` over the base categories so partial or older
		* stored payloads stay valid without deeper validation.
		*/
		function mergeSettings(base, patch) {
			const merged = { ...base };
			const writable = merged;
			for (const key of Object.keys(patch)) {
				if (key === "categories") continue;
				const value = patch[key];
				if (value !== void 0) writable[key] = value;
			}
			const patchCategories = patch.categories;
			merged.categories = patchCategories !== void 0 && typeof patchCategories === "object" ? {
				...merged.categories,
				...patchCategories
			} : { ...base.categories };
			return merged;
		}
		/** Reads and merges the stored snapshot; any failure yields the defaults. */
		function loadSettings(storage) {
			const base = defaultsSnapshot();
			if (storage === null) return base;
			let raw;
			try {
				raw = storage.getItem(SETTINGS_KEY);
			} catch {
				return base;
			}
			if (raw === null) return base;
			let parsed;
			try {
				parsed = JSON.parse(raw);
			} catch {
				return base;
			}
			if (parsed === null || typeof parsed !== "object") return base;
			return mergeSettings(base, parsed);
		}
		/** Writes the full snapshot; write failures degrade to in-memory settings. */
		function persistSettings(storage, settings) {
			if (storage === null) return;
			try {
				storage.setItem(SETTINGS_KEY, JSON.stringify(settings));
			} catch {}
		}
		/**
		* localStorage-backed settings store. Storage is optional and every access
		* is failure-tolerant: a null storage or a throwing getItem/setItem degrades
		* to in-memory behavior without throwing. Only SETTINGS_KEY is ever written.
		*/
		function createSettingsStore(storage) {
			let settings = loadSettings(storage);
			const subscribers = /* @__PURE__ */ new Set();
			return {
				get() {
					return settings;
				},
				set(patch) {
					settings = mergeSettings(settings, patch);
					persistSettings(storage, settings);
					for (const fn of subscribers) fn(settings);
				},
				subscribe(fn) {
					subscribers.add(fn);
					return () => {
						subscribers.delete(fn);
					};
				}
			};
		}
		// src/client/detector/types.ts
		/** Display order used by the settings page and the record breakdown. */
		const CATEGORY_ORDER = [
			"phone",
			"idcard",
			"bankcard",
			"crypto",
			"dictionary",
			"email",
			"network",
			"identity",
			"apikey",
			"secret",
			"pem",
			"dsn",
			"suspicious"
		];
		// src/client/ui/Select.tsx
		/**
		* A dropdown that can actually be styled.
		*
		* A native `<select>`'s popup is drawn by the browser/OS: its border, hover
		* highlight and item padding ignore every CSS rule (that blue row is the
		* platform's own). This component draws the list itself so it matches the card
		* language, while keeping the ARIA listbox pattern and full keyboard support:
		* Enter/Space opens, arrows move, Home/End jump, Escape closes, and a click
		* outside closes without selecting.
		*
		* ## Why the list lives in a portal
		*
		* Cards clip their own content (`overflow: hidden`, for the hover sheen), so a
		* list rendered inside the card would be cut off at the card's edge. It is
		* mounted on `document.body` and positioned from the trigger's rect instead,
		* and follows the trigger on scroll and resize.
		*
		* ## Why focus does not scroll
		*
		* `element.focus()` scrolls the focused node into view by default, which made
		* the whole page jump every time a dropdown opened. Every focus call here
		* passes `preventScroll`.
		*/
		function Select({ label, value, options, onChange, className, preferAbove = false }) {
			const [open, setOpen] = (0, react.useState)(false);
			const [active, setActive] = (0, react.useState)(() => Math.max(0, options.findIndex((option) => option.value === value)));
			const [placement, setPlacement] = (0, react.useState)({
				top: 0,
				left: 0,
				width: 0,
				above: false
			});
			const root = (0, react.useRef)(null);
			const trigger = (0, react.useRef)(null);
			const list = (0, react.useRef)(null);
			const listId = (0, react.useId)();
			const current = options.find((option) => option.value === value) ?? options[0];
			const place = (0, react.useCallback)(() => {
				const node = trigger.current;
				if (node === null) return;
				const rect = node.getBoundingClientRect();
				const roomBelow = window.innerHeight - rect.bottom;
				const above = preferAbove ? rect.top > 180 : roomBelow < 240 && rect.top > roomBelow;
				setPlacement({
					top: above ? rect.top - 5 : rect.bottom + 5,
					left: rect.left,
					width: rect.width,
					above
				});
			}, [preferAbove]);
			(0, react.useLayoutEffect)(() => {
				if (!open) return;
				place();
				const onScroll = () => {
					place();
				};
				window.addEventListener("scroll", onScroll, true);
				window.addEventListener("resize", onScroll);
				return () => {
					window.removeEventListener("scroll", onScroll, true);
					window.removeEventListener("resize", onScroll);
				};
			}, [open, place]);
			(0, react.useEffect)(() => {
				if (open) list.current?.focus({ preventScroll: true });
			}, [open]);
			(0, react.useEffect)(() => {
				if (!open) return;
				const onPointer = (event) => {
					const target = event.target;
					if (root.current?.contains(target) === true) return;
					if (list.current?.contains(target) === true) return;
					setOpen(false);
				};
				const onKey = (event) => {
					if (event.key === "Escape") {
						event.stopPropagation();
						setOpen(false);
						trigger.current?.focus({ preventScroll: true });
					}
				};
				document.addEventListener("pointerdown", onPointer);
				document.addEventListener("keydown", onKey);
				return () => {
					document.removeEventListener("pointerdown", onPointer);
					document.removeEventListener("keydown", onKey);
				};
			}, [open]);
			const openList = () => {
				setActive(Math.max(0, options.findIndex((option) => option.value === value)));
				setOpen(true);
			};
			const choose = (index) => {
				const option = options[index];
				if (option === void 0) return;
				onChange(option.value);
				setOpen(false);
				trigger.current?.focus({ preventScroll: true });
			};
			const onTriggerKey = (event) => {
				if (event.key === "ArrowDown" || event.key === "ArrowUp" || event.key === "Enter" || event.key === " ") {
					event.preventDefault();
					openList();
				}
			};
			const onListKey = (event) => {
				if (event.key === "ArrowDown") {
					event.preventDefault();
					setActive((index) => Math.min(options.length - 1, index + 1));
				} else if (event.key === "ArrowUp") {
					event.preventDefault();
					setActive((index) => Math.max(0, index - 1));
				} else if (event.key === "Home") {
					event.preventDefault();
					setActive(0);
				} else if (event.key === "End") {
					event.preventDefault();
					setActive(options.length - 1);
				} else if (event.key === "Enter" || event.key === " ") {
					event.preventDefault();
					choose(active);
				} else if (event.key === "Escape") {
					event.preventDefault();
					setOpen(false);
					trigger.current?.focus({ preventScroll: true });
				} else if (event.key === "Tab") setOpen(false);
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: `dshgb-select${className === void 0 ? "" : ` ${className}`}`,
				ref: root,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
					type: "button",
					ref: trigger,
					className: "dshgb-select-trigger",
					"aria-label": label,
					"aria-haspopup": "listbox",
					"aria-expanded": open,
					"aria-controls": open ? listId : void 0,
					onClick: () => {
						if (open) setOpen(false);
						else openList();
					},
					onKeyDown: onTriggerKey,
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "dshgb-select-value",
						children: current?.label ?? ""
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
						className: "dshgb-select-chevron",
						viewBox: "0 0 16 16",
						width: "12",
						height: "12",
						"aria-hidden": "true",
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
							d: "m4 6.5 4 4 4-4",
							fill: "none",
							stroke: "currentColor",
							strokeWidth: "1.6",
							strokeLinecap: "round",
							strokeLinejoin: "round"
						})
					})]
				}), open && (0, react_dom.createPortal)(/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: "dshgb-scope dshgb-select-list",
					role: "listbox",
					id: listId,
					"aria-label": label,
					tabIndex: -1,
					ref: list,
					style: {
						top: placement.above ? void 0 : placement.top,
						bottom: placement.above ? window.innerHeight - placement.top : void 0,
						left: placement.left,
						width: Math.max(placement.width, 150)
					},
					onKeyDown: onListKey,
					children: options.map((option, index) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						role: "option",
						"aria-selected": option.value === value,
						className: "dshgb-select-option",
						"data-active": index === active ? "true" : void 0,
						"data-selected": option.value === value ? "true" : void 0,
						onPointerEnter: () => {
							setActive(index);
						},
						onClick: () => {
							choose(index);
						},
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: option.label }), option.value === value && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
							className: "dshgb-select-tick",
							viewBox: "0 0 12 12",
							width: "11",
							height: "11",
							"aria-hidden": "true",
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
								d: "M2 6.2 4.8 9 10 3.4",
								fill: "none",
								stroke: "currentColor",
								strokeWidth: "1.8",
								strokeLinecap: "round",
								strokeLinejoin: "round"
							})
						})]
					}, option.value))
				}), document.body)]
			});
		}
		// src/client/ui/DictionarySection.tsx
		/** Categories a dictionary entry can report as. */
		const ENTRY_CATEGORIES = [
			"dictionary",
			"identity",
			"secret",
			"apikey",
			"dsn"
		];
		/**
		* The custom dictionary manager: a list of terms with add / remove, plus
		* JSON import and export. Import replaces the whole dictionary (with a
		* confirmation) because a merge of two term lists is hard to undo.
		*/
		function DictionarySection({ t, store }) {
			const [entries, setEntries] = (0, react.useState)(() => store.get());
			const [value, setValue] = (0, react.useState)("");
			const [category, setCategory] = (0, react.useState)("dictionary");
			const [note, setNote] = (0, react.useState)("");
			const [error, setError] = (0, react.useState)(null);
			(0, react.useEffect)(() => store.subscribe((list) => setEntries(list)), [store]);
			const add = () => {
				if (!store.add({
					value: value.trim(),
					category,
					...note !== "" ? { note } : {}
				})) {
					setError(t("dictionary.error"));
					return;
				}
				setValue("");
				setNote("");
				setError(null);
			};
			const importFile = async (file) => {
				try {
					const parsed = JSON.parse(await file.text());
					const count = store.import(parsed);
					setError(count === 0 ? t("dictionary.error") : null);
				} catch {
					setError(t("dictionary.error"));
				}
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dshgb-dictionary",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dshgb-dict-head",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
							className: "dshgb-dict-count",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "dshgb-dict-count-num",
								children: entries.length
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
								className: "dshgb-dict-count-max",
								children: ["/ ", 500]
							})]
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dshgb-dict-count-label",
							children: t("dictionary.countLabel")
						})]
					}),
					entries.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dshgb-dict-empty",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dshgb-dict-empty-mark",
							"aria-hidden": "true",
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
								viewBox: "0 0 24 24",
								width: "20",
								height: "20",
								fill: "none",
								stroke: "currentColor",
								strokeWidth: "1.6",
								strokeLinecap: "round",
								strokeLinejoin: "round",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M5 5.5h10.5A2 2 0 0 1 17.5 7.5v11H6.5A1.5 1.5 0 0 1 5 17Z" }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M5 17a1.5 1.5 0 0 1 1.5-1.5h11M8.5 9h5.5" })]
							})
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("dictionary.empty") })]
					}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
						className: "dshgb-dictionary-list",
						children: entries.map((entry) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", {
							className: "dshgb-dict-row",
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dshgb-dictionary-value",
									children: entry.value
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dshgb-dict-badge",
									children: t(`category.${entry.category}`)
								}),
								entry.note !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dshgb-dictionary-note",
									children: entry.note
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									className: "dshgb-dictionary-remove",
									"aria-label": `${t("dictionary.remove")} ${entry.value}`,
									onClick: () => store.remove(entry.value),
									children: "×"
								})
							]
						}, entry.value))
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dshgb-dictionary-add",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
								type: "text",
								className: "dshgb-dictionary-input",
								"aria-label": t("dictionary.valueLabel"),
								placeholder: t("dictionary.valuePlaceholder"),
								value,
								maxLength: 200,
								onChange: (event) => setValue(event.target.value),
								onKeyDown: (event) => {
									if (event.key === "Enter" && value.trim() !== "") add();
								}
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Select, {
								label: t("dictionary.categoryLabel"),
								preferAbove: true,
								value: category,
								options: ENTRY_CATEGORIES.map((cat) => ({
									value: cat,
									label: t(`category.${cat}`)
								})),
								onChange: (next) => setCategory(next)
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
								type: "text",
								className: "dshgb-dictionary-note dshgb-dictionary-note-input",
								"aria-label": t("dictionary.noteLabel"),
								placeholder: t("dictionary.notePlaceholder"),
								value: note,
								maxLength: 40,
								onChange: (event) => setNote(event.target.value)
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: "dshgb-settings-btn dshgb-dict-addbtn",
								disabled: value.trim() === "",
								onClick: add,
								children: t("dictionary.add")
							})
						]
					}),
					error !== null && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: "dshgb-dictionary-error",
						role: "alert",
						children: error
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dshgb-dictionary-io",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: "dshgb-settings-btn",
								onClick: () => {
									const blob = new Blob([JSON.stringify(entries, null, 2)], { type: "application/json" });
									const url = URL.createObjectURL(blob);
									const link = document.createElement("a");
									link.href = url;
									link.download = "dsh-glassbox-dictionary.json";
									link.click();
									URL.revokeObjectURL(url);
								},
								children: t("dictionary.export")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: "dshgb-settings-btn",
								onClick: () => {
									const input = document.createElement("input");
									input.type = "file";
									input.accept = "application/json";
									input.onchange = () => {
										const file = input.files?.[0];
										if (file !== void 0) importFile(file);
									};
									input.click();
								},
								children: t("dictionary.import")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: "dshgb-settings-btn dshgb-dict-clearbtn",
								onClick: () => store.clear(),
								disabled: entries.length === 0,
								children: t("dictionary.clear")
							})
						]
					})
				]
			});
		}
		// src/client/store/feedback.ts
		/**
		* Feedback: the same flow as DSHQ's page, in the glassbox design language.
		*
		* A report becomes a GitHub issue in this repository. The form composes the
		* body (description + an optional diagnostics block), the preview is editable,
		* and submitting opens the prefilled `issues/new` URL in a new tab — nothing is
		* sent anywhere by the plugin itself.
		*
		* Categories map one-to-one onto the repository's issue templates
		* (`.github/ISSUE_TEMPLATE/{bug,feature,question}.yml`), whose `details` field
		* is what GitHub prefills from the URL.
		*/
		const FEEDBACK_REPO = "Seramys/dsh-glassbox";
		const ISSUE_NEW_URL = `https://github.com/${FEEDBACK_REPO}/issues/new`;
		const FEEDBACK_CATEGORIES = [
			{
				key: "bug",
				label: "Bug 报告",
				hint: "检测不准、替换出错、界面异常",
				placeholder: "发生了什么？期望是什么？可以附上复现步骤…"
			},
			{
				key: "feature",
				label: "功能建议",
				hint: "新的能力或改进想法",
				placeholder: "想解决什么问题？你期待它怎么工作？"
			},
			{
				key: "question",
				label: "问题咨询",
				hint: "使用方式、配置疑问",
				placeholder: "你想了解什么？已经试过哪些做法？"
			}
		];
		function formatDiagnostics(d) {
			return [
				"### 诊断信息",
				"",
				`- dsh-glassbox：${d.version}`,
				`- DSH：${d.dshVersion}`,
				`- 系统：${d.system}`,
				`- Profile：${d.profile}`,
				`- 当前页：${d.page}`,
				`- 最近错误：${d.lastError}`
			].join("\n");
		}
		/** The final Markdown body: description, then the optional diagnostics. */
		function composeIssueBody(description, diagnostics) {
			const text = description.trim();
			if (diagnostics === null) return text;
			const block = formatDiagnostics(diagnostics);
			return text === "" ? block : `${text}\n\n---\n\n${block}`;
		}
		/**
		* Builds the prefilled `issues/new` URL.
		*
		* The repository uses YAML issue forms, and GitHub ignores a generic `body=`
		* parameter for those: the prefill has to target the form field's `id`, which
		* every template here names `details`. The template file is the category name.
		*/
		function buildIssueUrl(category, title, body) {
			const params = new URLSearchParams();
			params.set("template", `${category}.yml`);
			if (title.trim() !== "") params.set("title", title.trim());
			if (body.trim() !== "") params.set("details", body.trim());
			return `${ISSUE_NEW_URL}?${params.toString()}`;
		}
		/** Shortens a diagnostic value to one line. */
		function truncate(value, max) {
			const text = value.replace(/\s+/g, " ").trim();
			return text.length > max ? `${text.slice(0, max - 1)}…` : text;
		}
		// src/client/ui/FeedbackTab.tsx
		/**
		* The feedback tab: compose a GitHub issue in the glassbox design language.
		*
		* The flow is DSHQ's, reproduced: pick a category, write a title and a
		* description, optionally attach a diagnostics block, review (and edit) the
		* exact Markdown that will be filed, then either copy it or open the prefilled
		* `issues/new` URL in a new tab. The plugin sends nothing itself.
		*/
		const TITLE_MAX = 120;
		const DESC_MAX = 6e3;
		/** GitHub rejects very long query strings; past this the copy route is offered. */
		const URL_MAX = 7500;
		const CATEGORY_ICON = {
			bug: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
				viewBox: "0 0 20 20",
				width: "17",
				height: "17",
				fill: "none",
				stroke: "currentColor",
				strokeWidth: "1.7",
				strokeLinecap: "round",
				strokeLinejoin: "round",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("rect", {
					x: "5.4",
					y: "6.2",
					width: "9.2",
					height: "8.4",
					rx: "4.2"
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M7.6 3.6 8.6 5.4M12.4 3.6l-1 1.8M3.4 9.6h2M14.6 9.6h2M3.8 14.4l1.7-1M16.2 14.4l-1.7-1M8 9.4v1.6M12 9.4v1.6" })]
			}),
			feature: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
				viewBox: "0 0 20 20",
				width: "17",
				height: "17",
				fill: "none",
				stroke: "currentColor",
				strokeWidth: "1.7",
				strokeLinecap: "round",
				strokeLinejoin: "round",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M10 2.6a5 5 0 0 0-2.9 9.1c.4.3.6.8.6 1.3v.6h4.6v-.6c0-.5.2-1 .6-1.3A5 5 0 0 0 10 2.6Z" }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M8 16.2h4M8.6 18h2.8" })]
			}),
			question: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
				viewBox: "0 0 20 20",
				width: "17",
				height: "17",
				fill: "none",
				stroke: "currentColor",
				strokeWidth: "1.7",
				strokeLinecap: "round",
				strokeLinejoin: "round",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M3.2 4.6h13.6v9.2H9.4L5.2 17v-3.2H3.2Z" }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M8.1 8.1a1.9 1.9 0 1 1 2.6 1.8c-.4.2-.6.5-.6.9v.3" }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
						cx: "10.1",
						cy: "12.3",
						r: ".8",
						fill: "currentColor",
						stroke: "none"
					})
				]
			})
		};
		function FeedbackTab({ t, fromPage, lastError }) {
			const [category, setCategory] = (0, react.useState)("bug");
			const [title, setTitle] = (0, react.useState)("");
			const [description, setDescription] = (0, react.useState)("");
			const [includeDiagnostics, setIncludeDiagnostics] = (0, react.useState)(true);
			const [manualBody, setManualBody] = (0, react.useState)(null);
			const [host, setHost] = (0, react.useState)(null);
			const [status, setStatus] = (0, react.useState)(null);
			(0, react.useEffect)(() => {
				let cancelled = false;
				fetchHostInfo().then((info) => {
					if (!cancelled) setHost(info);
				});
				return () => {
					cancelled = true;
				};
			}, []);
			const selected = FEEDBACK_CATEGORIES.find((item) => item.key === category) ?? FEEDBACK_CATEGORIES[0];
			const diagnostics = (0, react.useMemo)(() => ({
				version: host?.version ?? t("feedback.unknown"),
				dshVersion: host?.dshVersion ?? t("feedback.unknown"),
				profile: host?.profile ?? "desktop",
				system: host === null ? typeof navigator === "undefined" ? "unknown" : navigator.userAgent : `${host.platform} ${host.arch} · Node ${host.node}`,
				page: fromPage,
				lastError: lastError !== void 0 && lastError !== "" ? truncate(lastError, 180) : t("feedback.none")
			}), [
				host,
				fromPage,
				lastError,
				t
			]);
			const autoBody = composeIssueBody(description, includeDiagnostics ? diagnostics : null);
			const body = manualBody ?? autoBody;
			const edited = manualBody !== null && manualBody !== autoBody;
			const url = buildIssueUrl(category, title, body);
			const tooLong = url.length > URL_MAX;
			const canSubmit = title.trim() !== "" && description.trim() !== "";
			const copy = async () => {
				const markdown = title.trim() === "" ? body : `# ${title.trim()}\n\n${body}`;
				try {
					await navigator.clipboard.writeText(markdown);
					setStatus({
						kind: "ok",
						message: t("feedback.copied")
					});
				} catch {
					setStatus({
						kind: "error",
						message: t("feedback.copyFailed")
					});
				}
			};
			const submit = () => {
				if (!canSubmit) {
					setStatus({
						kind: "error",
						message: t("feedback.needTitle")
					});
					return;
				}
				window.open(url, "_blank", "noopener,noreferrer");
				setStatus({
					kind: "ok",
					message: t("feedback.opened")
				});
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dshgb-fb",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dshgb-page-card dshgb-fb-hero",
					style: { ["--i"]: 0 },
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "dshgb-fb-hero-mark",
						"aria-hidden": "true",
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
							viewBox: "0 0 24 24",
							width: "20",
							height: "20",
							fill: "none",
							stroke: "currentColor",
							strokeWidth: "1.7",
							strokeLinecap: "round",
							strokeLinejoin: "round",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M4 4.6h16v11H10l-4.4 3.4V15.6H4Z" }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M8.6 8.4h6.8M8.6 11.4h4.4" })]
						})
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dshgb-fb-hero-copy",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
								className: "dshgb-page-eyebrow",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dshgb-page-eyebrow-dot",
									"aria-hidden": "true"
								}), t("feedback.eyebrow")]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h2", { children: t("feedback.title") }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", { children: t("feedback.note") }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dshgb-fb-hero-meta",
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "dshgb-page-chip",
										children: FEEDBACK_REPO
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "dshgb-page-chip",
										children: t("feedback.chipPublic")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "dshgb-page-chip",
										children: t("feedback.chipNoLogin")
									})
								]
							})
						]
					})]
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dshgb-fb-grid",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dshgb-fb-col",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
								className: "dshgb-page-card",
								style: { ["--i"]: 1 },
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: "dshgb-page-section-head",
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", { children: t("feedback.category") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
										className: "dshgb-page-section-sub",
										children: t("feedback.categoryHint")
									})] })
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: "dshgb-fb-cats",
									role: "radiogroup",
									"aria-label": t("feedback.category"),
									children: FEEDBACK_CATEGORIES.map((item) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
										type: "button",
										role: "radio",
										"aria-checked": item.key === category,
										className: "dshgb-fb-cat",
										"data-on": item.key === category ? "true" : "false",
										"data-kind": item.key,
										onClick: () => {
											setCategory(item.key);
										},
										children: [
											/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
												className: "dshgb-fb-cat-top",
												children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
													className: "dshgb-fb-cat-icon",
													"aria-hidden": "true",
													children: CATEGORY_ICON[item.key]
												}), item.key === category && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
													className: "dshgb-fb-cat-tick",
													"aria-hidden": "true",
													children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
														viewBox: "0 0 12 12",
														width: "10",
														height: "10",
														children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
															d: "M2 6.2 4.8 9 10 3.4",
															fill: "none",
															stroke: "currentColor",
															strokeWidth: "2",
															strokeLinecap: "round",
															strokeLinejoin: "round"
														})
													})
												})]
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												className: "dshgb-fb-cat-label",
												children: t(`feedback.cat.${item.key}`)
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												className: "dshgb-fb-cat-hint",
												children: t(`feedback.cat.${item.key}.hint`)
											})
										]
									}, item.key))
								})]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
								className: "dshgb-page-card",
								style: { ["--i"]: 2 },
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: "dshgb-page-section-head",
										children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", { children: t("feedback.content") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
											className: "dshgb-page-section-sub",
											children: t("feedback.contentHint")
										})] })
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
										className: "dshgb-fb-field",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
											className: "dshgb-fb-fieldhead",
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("feedback.fieldTitle") }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
												className: "dshgb-fb-count",
												children: [
													title.length,
													" / ",
													TITLE_MAX
												]
											})]
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
											className: "dshgb-fb-input",
											value: title,
											maxLength: TITLE_MAX,
											placeholder: t(`feedback.cat.${category}.titlePlaceholder`),
											onChange: (event) => {
												setTitle(event.target.value);
											}
										})]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
										className: "dshgb-fb-field",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
											className: "dshgb-fb-fieldhead",
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("feedback.fieldDesc") }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
												className: "dshgb-fb-count",
												children: [
													description.length,
													" / ",
													DESC_MAX
												]
											})]
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("textarea", {
											className: "dshgb-fb-textarea",
											value: description,
											maxLength: DESC_MAX,
											placeholder: selected.placeholder,
											onChange: (event) => {
												setDescription(event.target.value);
											}
										})]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
										className: "dshgb-fb-hint",
										children: t("feedback.markdownHint")
									})
								]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
								className: "dshgb-page-card",
								style: { ["--i"]: 3 },
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: "dshgb-page-section-head",
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", { children: t("feedback.diagnostics") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
										className: "dshgb-page-section-sub",
										children: t("feedback.diagnosticsHint")
									})] }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
										className: "dshgb-fb-switch",
										children: [
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
												type: "checkbox",
												className: "dshgb-set-input",
												"aria-label": t("feedback.include"),
												checked: includeDiagnostics,
												onChange: (event) => {
													setIncludeDiagnostics(event.target.checked);
												}
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												className: "dshgb-set-switch",
												"aria-hidden": "true",
												children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: "dshgb-set-switch-knob" })
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												className: "dshgb-fb-switchlabel",
												children: t("feedback.include")
											})
										]
									})]
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: "dshgb-fb-diag",
									"data-dim": includeDiagnostics ? void 0 : "true",
									children: [
										[t("feedback.diag.version"), diagnostics.version],
										[t("feedback.diag.dsh"), diagnostics.dshVersion],
										[t("feedback.diag.system"), diagnostics.system],
										[t("feedback.diag.profile"), diagnostics.profile],
										[t("feedback.diag.page"), diagnostics.page],
										[t("feedback.diag.error"), diagnostics.lastError]
									].map(([label, value]) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: "dshgb-fb-diagrow",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: "dshgb-fb-diaglabel",
											children: label
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: "dshgb-fb-diagvalue",
											title: value,
											children: value
										})]
									}, label))
								})]
							})
						]
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("aside", {
						className: "dshgb-fb-side",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
							className: "dshgb-page-card dshgb-fb-preview",
							style: { ["--i"]: 4 },
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: "dshgb-fb-preview-head",
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
											viewBox: "0 0 16 16",
											width: "14",
											height: "14",
											"aria-hidden": "true",
											fill: "currentColor",
											children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M8 .8a7.2 7.2 0 0 0-2.28 14.03c.36.07.49-.16.49-.35v-1.23c-2 .43-2.42-.96-2.42-.96-.33-.83-.8-1.05-.8-1.05-.66-.45.05-.44.05-.44.72.05 1.1.74 1.1.74.65 1.11 1.7.79 2.11.6.07-.47.25-.79.46-.97-1.6-.18-3.28-.8-3.28-3.56 0-.79.28-1.43.74-1.94-.08-.18-.32-.91.07-1.9 0 0 .6-.19 1.97.73a6.8 6.8 0 0 1 3.58 0c1.36-.92 1.96-.73 1.96-.73.4.99.15 1.72.08 1.9.46.51.73 1.15.73 1.94 0 2.77-1.68 3.38-3.29 3.55.26.23.49.66.49 1.34v1.99c0 .2.13.42.5.35A7.2 7.2 0 0 0 8 .8Z" })
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("feedback.preview") }),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: "dshgb-fb-badge",
											children: t("feedback.chipPublic")
										})
									]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: "dshgb-fb-preview-body",
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: "dshgb-fb-preview-label",
											children: t("feedback.fieldTitle")
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
											className: "dshgb-fb-preview-title",
											children: title.trim() === "" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												className: "dshgb-fb-placeholder",
												children: t("feedback.noTitle")
											}) : title.trim()
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
											className: "dshgb-fb-preview-subhead",
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												className: "dshgb-fb-preview-label",
												children: t("feedback.bodyEditable")
											}), manualBody !== null && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
												type: "button",
												className: "dshgb-page-link",
												onClick: () => {
													setManualBody(null);
												},
												children: t("feedback.resetBody")
											})]
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("textarea", {
											className: "dshgb-fb-preview-text",
											value: body,
											spellCheck: false,
											onChange: (event) => {
												setManualBody(event.target.value);
											}
										}),
										edited && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
											className: "dshgb-fb-hint",
											children: t("feedback.edited")
										}),
										tooLong && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
											className: "dshgb-fb-warn",
											children: t("feedback.tooLong")
										})
									]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: "dshgb-fb-actions",
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											type: "button",
											className: "dshgb-fb-submit",
											disabled: !canSubmit,
											onClick: submit,
											children: t("feedback.submit")
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											type: "button",
											className: "dshgb-fb-copy",
											onClick: () => {
												copy();
											},
											children: t("feedback.copy")
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
											className: "dshgb-fb-footnote",
											children: t("feedback.footnote").replace("{repo}", FEEDBACK_REPO)
										}),
										status !== null && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
											className: "dshgb-fb-status",
											"data-kind": status.kind,
											role: "status",
											"aria-live": "polite",
											children: status.message
										})
									]
								})
							]
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
							className: "dshgb-page-card dshgb-fb-safety",
							style: { ["--i"]: 5 },
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "dshgb-fb-safety-mark",
								"aria-hidden": "true",
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
									viewBox: "0 0 20 20",
									width: "15",
									height: "15",
									fill: "none",
									stroke: "currentColor",
									strokeWidth: "1.7",
									strokeLinecap: "round",
									strokeLinejoin: "round",
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M10 2.6 16 5v4.6c0 4-2.5 6.7-6 7.8-3.5-1.1-6-3.8-6-7.8V5Z" }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "m7.4 10 1.9 1.9 3.4-3.6" })]
								})
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "dshgb-fb-safety-title",
								children: t("feedback.safetyTitle")
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", { children: t("feedback.safetyBody") })] })]
						})]
					})]
				})]
			});
		}
		// src/client/ui/logo.ts
		/**
		* The DSHG product mark, inlined as a data URI.
		*
		* The client bundle is one module the shell loads through its module table;
		* there is no static-asset route behind `dsh-app://`, so an `<img src="./logo.png">`
		* would not resolve. The artwork is the package icon (violet G ring with the
		* whale in its opening), keyed out of its white background and cropped to the
		* artwork bounds so the ring fills its 16px rail slot like DSHQ and DSHC.
		*/
		const DSHG_LOGO_DATA_URI = "data:image/png;base64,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";
		// src/client/ui/GlassboxLogo.tsx
		/**
		* Render the mark at a square size.
		* @param props - pixel size, an optional class name, and extra inline style.
		*/
		function GlassboxLogo({ size = 24, className, style }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("img", {
				src: DSHG_LOGO_DATA_URI,
				width: size,
				height: size,
				alt: "",
				"aria-hidden": "true",
				draggable: false,
				className,
				style: {
					display: "block",
					width: size,
					height: size,
					objectFit: "contain",
					...style
				}
			});
		}
		/** Resting opacity: the shell's own entries sit dimmed; the open one is full. */
		const RESTING_OPACITY = .62;
		/**
		* The sidebar entry icon; the shell passes { size, active }.
		*
		* Size and dimming match DSHQ's `DshqIcon` exactly — default 16px, 0.62 at
		* rest — because the host renders every `sidebar.panellist` icon at 16px and a
		* larger mark makes the plugin's row sit out of line with DSHQ and DSHC.
		*/
		function GlassboxIcon({ size = 16, active = false }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(GlassboxLogo, {
				size,
				style: {
					opacity: active === true ? 1 : RESTING_OPACITY,
					transition: "opacity .15s ease"
				}
			});
		}
		// src/client/ui/PrivacyFlow.tsx
		/** Locale key per step kind. */
		const KIND_KEY = {
			user: "workflow.kind.user",
			"tool-call": "workflow.kind.toolCall",
			"tool-result": "workflow.kind.toolResult",
			assistant: "workflow.kind.assistant",
			context: "workflow.kind.context",
			system: "workflow.kind.system"
		};
		/**
		* Kind styling, following the dependency graph's shape: a soft tinted square
		* holds a glyph, the accent colours the kind label and the edge into the node.
		* Values are literal rather than theme variables because the graph sits on its
		* own surface, the way the dependency graph does.
		*/
		const KIND_STYLE = {
			user: {
				color: "#4f46e5",
				bg: "#eef0fe",
				border: "#c7cdfb",
				glyph: "M12 12a4 4 0 100-8 4 4 0 000 8zm-7 9a7 7 0 0114 0"
			},
			"tool-call": {
				color: "#b45309",
				bg: "#fef3c7",
				border: "#fde68a",
				glyph: "M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.8-3.8a6 6 0 01-7.9 7.9l-6.4 6.4a2 2 0 01-2.8-2.8l6.4-6.4a6 6 0 017.9-7.9l-3.8 3.8z"
			},
			"tool-result": {
				color: "#92400e",
				bg: "#fef3c7",
				border: "#fcd34d",
				glyph: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
			},
			assistant: {
				color: "#0369a1",
				bg: "#e0f2fe",
				border: "#bae6fd",
				glyph: "M8 10h8M8 14h5m7-2a9 9 0 11-3.6-7.2L21 4v9a9 9 0 01-9 9z"
			},
			context: {
				color: "#475569",
				bg: "#f1f5f9",
				border: "#e2e8f0",
				glyph: "M4 6h16M4 12h16M4 18h10"
			},
			system: {
				color: "#475569",
				bg: "#f1f5f9",
				border: "#e2e8f0",
				glyph: "M12 3l8 4v5c0 4.5-3.2 7.9-8 9-4.8-1.1-8-4.5-8-9V7l8-4z"
			}
		};
		/** Sort order for categories: the ones users worry about first. */
		const CATEGORY_WEIGHT = {
			apikey: 0,
			pem: 0,
			secret: 1,
			idcard: 1,
			bankcard: 1,
			dsn: 1,
			phone: 2,
			crypto: 2,
			dictionary: 2,
			email: 3,
			identity: 3,
			network: 4,
			suspicious: 5
		};
		/** Accent per category, used by the dots and the breakdown bars. */
		const CATEGORY_COLOR = {
			apikey: "#d1445f",
			pem: "#d1445f",
			secret: "#d97706",
			idcard: "#d97706",
			bankcard: "#d97706",
			dsn: "#d97706",
			phone: "#4f46e5",
			crypto: "#4f46e5",
			dictionary: "#4f46e5",
			email: "#0ea5e9",
			identity: "#0ea5e9",
			network: "#94a3b8",
			suspicious: "#94a3b8"
		};
		const weightOf = (category) => CATEGORY_WEIGHT[category] ?? 9;
		const colorOf = (category) => CATEGORY_COLOR[category] ?? "#94a3b8";
		/** The heaviest category in one observation, which decides the node's dot. */
		function heaviest(counts) {
			let best;
			let bestWeight = Number.POSITIVE_INFINITY;
			let bestCount = -1;
			for (const [category, count] of Object.entries(counts)) {
				const weight = weightOf(category);
				if (weight < bestWeight || weight === bestWeight && count > bestCount) {
					best = category;
					bestWeight = weight;
					bestCount = count;
				}
			}
			return best;
		}
		/** Node card metrics; the layout below is written against these. */
		const NODE_W = 168;
		const NODE_H = 52;
		const COL_GAP = 64;
		const ROW_GAP = 16;
		const PAD = 24;
		/** Vertical gap between turn lanes. */
		const LANE_GAP = 26;
		/** Zoom bounds, matching the dependency graph's 0.35–1.6 range. */
		const MIN_ZOOM = .35;
		const MAX_ZOOM = 1.6;
		/** A glyph for a kind. */
		function Glyph({ kind }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
				viewBox: "0 0 24 24",
				fill: "none",
				"aria-hidden": "true",
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
					d: KIND_STYLE[kind].glyph,
					stroke: "currentColor",
					strokeWidth: "1.9",
					strokeLinecap: "round",
					strokeLinejoin: "round"
				})
			});
		}
		/**
		* The privacy flow: a left-to-right graph of the steps sensitive data passed
		* through, drawn the way the dshq dependency graph is drawn — dot grid canvas,
		* HTML node cards, bezier edges with labels, a legend, zoom controls and a
		* selected-node card.
		*
		* The graph is built by hand instead of pulling in a diagram library: the
		* plugin ships zero runtime dependencies, and the layout this needs (columns by
		* time, rows for steps that share a column, centred per column) is a few dozen
		* lines. Pan by dragging the canvas; zoom with the controls or the wheel.
		*/
		function PrivacyFlow({ observations, t }) {
			const [selected, setSelected] = (0, react.useState)(null);
			const [zoom, setZoom] = (0, react.useState)(1);
			const [pan, setPan] = (0, react.useState)({
				x: 0,
				y: 0
			});
			/** Canvas width in CSS px, so the stage knows whether it overflows. */
			const [paneWidth, setPaneWidth] = (0, react.useState)(0);
			const canvas = (0, react.useRef)(null);
			const drag = (0, react.useRef)(null);
			const { nodes, edges, width, height, legend, lanes } = (0, react.useMemo)(() => {
				const sorted = [...observations].sort((a, b) => a.at - b.at);
				if (sorted.length === 0) return {
					nodes: [],
					edges: [],
					width: 0,
					height: 0,
					legend: [],
					lanes: []
				};
				const turnOf = (observation, index) => {
					if (observation.turn !== void 0) return observation.turn;
					const previous = sorted[index - 1];
					if (previous === void 0 || observation.kind === "user") return index === 0 ? 1 : -1;
					return observation.at - previous.at > 9e4 ? -1 : 0;
				};
				let lane = 0;
				const laneOfObservation = /* @__PURE__ */ new Map();
				for (let i = 0; i < sorted.length; i += 1) {
					const explicit = sorted[i].turn;
					if (explicit !== void 0) lane = explicit;
					else if (turnOf(sorted[i], i) === -1) lane += 1;
					laneOfObservation.set(i, lane === 0 ? 1 : lane);
				}
				const laneNumbers = [...new Set(laneOfObservation.values())].sort((a, b) => a - b);
				const laneIndex = new Map(laneNumbers.map((value, index) => [value, index]));
				const columnsInLane = /* @__PURE__ */ new Map();
				const columnOfObservation = /* @__PURE__ */ new Map();
				for (let i = 0; i < sorted.length; i += 1) {
					const observation = sorted[i];
					const laneKey = laneOfObservation.get(i);
					const columns = columnsInLane.get(laneKey) ?? [];
					const last = columns[columns.length - 1];
					if (last === void 0 || observation.at - last > 50) columns.push(observation.at);
					columnsInLane.set(laneKey, columns);
					columnOfObservation.set(i, columns.length - 1);
				}
				const laneColumnCount = /* @__PURE__ */ new Map();
				for (const [key, columns] of columnsInLane) laneColumnCount.set(key, columns.length);
				const rowsIn = /* @__PURE__ */ new Map();
				const built = sorted.map((observation, index) => {
					const laneKey = laneOfObservation.get(index);
					const column = columnOfObservation.get(index);
					const slot = `${laneKey}:${column}`;
					const row = rowsIn.get(slot) ?? 0;
					rowsIn.set(slot, row + 1);
					return {
						id: `n${index}`,
						observation,
						column,
						row,
						lane: laneIndex.get(laneKey),
						x: 0,
						y: 0
					};
				});
				const rowsPerLaneColumn = /* @__PURE__ */ new Map();
				for (const [slot, rows] of rowsIn) rowsPerLaneColumn.set(slot, rows);
				const laneHeights = /* @__PURE__ */ new Map();
				for (const [key, columns] of columnsInLane) {
					let tallest = 1;
					for (let c = 0; c < columns.length; c += 1) tallest = Math.max(tallest, rowsPerLaneColumn.get(`${key}:${c}`) ?? 1);
					laneHeights.set(laneIndex.get(key), tallest * NODE_H + (tallest - 1) * ROW_GAP);
				}
				let cursorY = 76;
				const laneTops = /* @__PURE__ */ new Map();
				for (const index of [...laneHeights.keys()].sort((a, b) => a - b)) {
					laneTops.set(index, cursorY);
					cursorY += (laneHeights.get(index) ?? NODE_H) + LANE_GAP;
				}
				for (const node of built) {
					const laneKey = laneNumbers[node.lane];
					const slotRows = rowsIn.get(`${laneKey}:${node.column}`) ?? 1;
					const laneHeight = laneHeights.get(node.lane) ?? NODE_H;
					const blockHeight = slotRows * NODE_H + (slotRows - 1) * ROW_GAP;
					const top = laneTops.get(node.lane) ?? PAD;
					node.x = 82 + node.column * 232;
					node.y = top + (laneHeight - blockHeight) / 2 + node.row * 68;
				}
				const edgeList = [];
				for (let i = 1; i < built.length; i += 1) {
					const from = built[i - 1];
					const to = built[i];
					if (from.lane !== to.lane) continue;
					edgeList.push({
						id: `e${i}`,
						from,
						to
					});
				}
				const totals = /* @__PURE__ */ new Map();
				for (const observation of sorted) for (const [category, count] of Object.entries(observation.counts)) totals.set(category, (totals.get(category) ?? 0) + count);
				const widestLane = Math.max(...[...laneColumnCount.values()]);
				const laneInfo = laneNumbers.map((number, index) => ({
					index,
					number,
					top: laneTops.get(index) ?? PAD,
					height: laneHeights.get(index) ?? NODE_H,
					steps: built.filter((node) => node.lane === index).length
				}));
				return {
					nodes: built,
					edges: edgeList,
					width: 106 + widestLane * NODE_W + Math.max(0, widestLane - 1) * COL_GAP,
					height: cursorY - LANE_GAP + PAD,
					legend: [...totals.entries()].sort((a, b) => weightOf(a[0]) - weightOf(b[0]) || b[1] - a[1]),
					lanes: laneInfo
				};
			}, [observations]);
			(0, react.useEffect)(() => {
				const element = canvas.current;
				if (element === null || width === 0) return;
				const frame = () => {
					const rect = element.getBoundingClientRect();
					if (rect.width === 0 || rect.height === 0) return;
					setPaneWidth(rect.width);
					const scale = Math.min(1, rect.width / width);
					setZoom(Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, scale)));
					setPan({
						x: 0,
						y: 0
					});
				};
				frame();
				if (typeof ResizeObserver !== "function") return;
				const observer = new ResizeObserver(frame);
				observer.observe(element);
				return () => observer.disconnect();
			}, [width, height]);
			if (nodes.length === 0) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("section", {
				className: "dshgb-flow",
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("header", {
					className: "dshgb-flow-head",
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h4", { children: t("flow.title") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: "dshgb-flow-note",
						children: t("flow.empty")
					})] })
				})
			});
			const selectedNode = nodes.find((node) => node.id === selected);
			const isWide = paneWidth > 0 && width * zoom > paneWidth;
			const zoomBy = (factor) => {
				setZoom((value) => Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, value * factor)));
			};
			const fit = () => {
				const rect = canvas.current?.getBoundingClientRect();
				if (rect === void 0) return;
				setZoom(Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, Math.min(1, rect.width / width))));
				setPan({
					x: 0,
					y: 0
				});
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
				className: "dshgb-flow",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("header", {
						className: "dshgb-flow-head",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h4", { children: t("flow.title") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							className: "dshgb-flow-note",
							children: t("flow.note")
						})] }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dshgb-flow-meta",
							children: t("flow.meta").replace("{n}", String(nodes.length))
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dshgb-flow-canvas",
						"data-centred": isWide ? "false" : "true",
						ref: canvas,
						onPointerDown: (event) => {
							if (event.target.closest(".dshgb-flow-node, .dshgb-flow-controls, .dshgb-flow-detail, .dshgb-flow-legend") !== null) return;
							drag.current = {
								x: event.clientX,
								y: event.clientY,
								panX: pan.x,
								panY: pan.y
							};
							event.currentTarget.setPointerCapture(event.pointerId);
						},
						onPointerMove: (event) => {
							const start = drag.current;
							if (start === null) return;
							setPan({
								x: start.panX + (event.clientX - start.x),
								y: start.panY + (event.clientY - start.y)
							});
						},
						onPointerUp: (event) => {
							drag.current = null;
							event.currentTarget.releasePointerCapture(event.pointerId);
						},
						onWheel: (event) => {
							if (!event.ctrlKey && !event.metaKey) return;
							event.preventDefault();
							zoomBy(event.deltaY < 0 ? 1.1 : .9);
						},
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dshgb-flow-stage",
								"data-wide": isWide ? "true" : "false",
								style: {
									width,
									height,
									transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
									transformOrigin: "0 0",
									left: isWide ? 0 : Math.max(0, (paneWidth - width * zoom) / 2),
									top: isWide ? 0 : Math.max(0, ((canvas.current?.clientHeight ?? 0) - height * zoom) / 2)
								},
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
									className: "dshgb-flow-edges",
									width,
									height,
									"aria-hidden": "true",
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("marker", {
										id: "dshgb-flow-arrow",
										viewBox: "0 0 10 10",
										refX: "9",
										refY: "5",
										markerWidth: "6",
										markerHeight: "6",
										orient: "auto-start-reverse",
										children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
											d: "M 0 0 L 10 5 L 0 10 z",
											fill: "#c7cddb"
										})
									}) }), edges.map((edge) => {
										const x1 = edge.from.x + NODE_W;
										const y1 = edge.from.y + NODE_H / 2;
										const x2 = edge.to.x;
										const y2 = edge.to.y + NODE_H / 2;
										const mid = (x1 + x2) / 2;
										return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("g", { children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
											d: `M ${x1} ${y1} C ${mid} ${y1}, ${mid} ${y2}, ${x2} ${y2}`,
											fill: "none",
											stroke: "#dfe3ec",
											strokeWidth: "1.8",
											markerEnd: "url(#dshgb-flow-arrow)"
										}) }, edge.id);
									})]
								}), nodes.map((node) => {
									const kind = node.observation.kind ?? "system";
									const style = KIND_STYLE[kind];
									const isSelected = selected === node.id;
									const top = heaviest(node.observation.counts);
									return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
										type: "button",
										className: "dshgb-flow-node",
										style: {
											left: node.x,
											top: node.y,
											width: NODE_W,
											height: NODE_H,
											borderColor: isSelected ? style.color : void 0,
											boxShadow: isSelected ? `0 0 0 3px ${style.bg}, 0 4px 12px rgba(16,24,40,.08)` : void 0
										},
										"data-selected": isSelected ? "true" : "false",
										onClick: () => {
											setSelected(isSelected ? null : node.id);
											if (!isSelected) setPan((value) => ({
												x: value.x - 90,
												y: value.y
											}));
										},
										children: [
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												className: "dshgb-flow-glyph",
												style: {
													background: style.bg,
													color: style.color
												},
												children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Glyph, { kind })
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
												className: "dshgb-flow-body",
												children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
													className: "dshgb-flow-kind",
													style: { color: style.color },
													children: [t(KIND_KEY[kind]), node.observation.error === true && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
														className: "dshgb-flow-badge",
														children: t("workflow.detail.errorYes")
													})]
												}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
													className: "dshgb-flow-name",
													children: node.observation.tool ?? t("workflow.detail.noTool")
												})]
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
												className: "dshgb-flow-count",
												children: [
													/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
														className: "dshgb-flow-dot",
														style: { background: colorOf(top ?? "") }
													}),
													"×",
													node.observation.total
												]
											})
										]
									}, node.id);
								})]
							}),
							lanes.map((lane) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dshgb-flow-lanelabel",
								style: {
									top: (lane.top + lane.height / 2) * zoom + pan.y,
									transform: "translateY(-50%)"
								},
								"aria-hidden": "true",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dshgb-flow-lanename",
									children: t("flow.turn").replace("{n}", String(lane.number))
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dshgb-flow-lanemeta",
									children: t("flow.steps").replace("{n}", String(lane.steps))
								})]
							}, lane.index)),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "dshgb-flow-legend",
								children: Object.keys(KIND_STYLE).map((kind) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
									className: "dshgb-flow-pill",
									style: { color: KIND_STYLE[kind].color },
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "dshgb-flow-pilldot",
										style: { background: KIND_STYLE[kind].color }
									}), t(KIND_KEY[kind])]
								}, kind))
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dshgb-flow-controls",
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => zoomBy(1.2),
										"aria-label": t("flow.zoomIn"),
										children: "+"
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => zoomBy(.8),
										"aria-label": t("flow.zoomOut"),
										children: "−"
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: fit,
										"aria-label": t("flow.fit"),
										className: "dshgb-flow-fit",
										children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
											viewBox: "0 0 24 24",
											fill: "none",
											"aria-hidden": "true",
											children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
												d: "M4 9V5a1 1 0 011-1h4M20 9V5a1 1 0 00-1-1h-4M4 15v4a1 1 0 001 1h4M20 15v4a1 1 0 01-1 1h-4",
												stroke: "currentColor",
												strokeWidth: "1.8",
												strokeLinecap: "round"
											})
										})
									})
								]
							}),
							selectedNode !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("aside", {
								className: "dshgb-flow-detail",
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("header", {
										className: "dshgb-flow-detailhead",
										children: [
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												className: "dshgb-flow-glyph dshgb-flow-glyph-sm",
												style: {
													background: KIND_STYLE[selectedNode.observation.kind ?? "system"].bg,
													color: KIND_STYLE[selectedNode.observation.kind ?? "system"].color
												},
												children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Glyph, { kind: selectedNode.observation.kind ?? "system" })
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												className: "dshgb-flow-detailtitle",
												children: selectedNode.observation.tool ?? t("workflow.detail.noTool")
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
												type: "button",
												className: "dshgb-flow-close",
												onClick: () => setSelected(null),
												"aria-label": t("workflow.detail.close"),
												children: "×"
											})
										]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("dl", {
										className: "dshgb-flow-props",
										children: [
											/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("dt", { children: t("workflow.detail.time") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("dd", { children: new Date(selectedNode.observation.at).toLocaleTimeString() })] }),
											/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("dt", { children: t("flow.detail.step") }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("dd", { children: [
												selectedNode.column + 1,
												" / ",
												Math.max(...nodes.map((n) => n.column)) + 1
											] })] }),
											/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("dt", { children: t("workflow.detail.status") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("dd", {
												"data-error": selectedNode.observation.error === true ? "true" : void 0,
												children: selectedNode.observation.error === true ? t("workflow.detail.errorYes") : t("workflow.detail.ok")
											})] })
										]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: "dshgb-flow-breakdown",
										children: Object.entries(selectedNode.observation.counts).sort((a, b) => weightOf(a[0]) - weightOf(b[0]) || b[1] - a[1]).map(([category, count]) => {
											const share = selectedNode.observation.total === 0 ? 0 : Math.round(count / selectedNode.observation.total * 100);
											return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
												className: "dshgb-flow-bar",
												children: [
													/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
														className: "dshgb-flow-barlabel",
														children: t(`category.${category}`)
													}),
													/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
														className: "dshgb-flow-bartrack",
														children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
															className: "dshgb-flow-barfill",
															style: {
																width: `${Math.max(4, share)}%`,
																background: colorOf(category)
															}
														})
													}),
													/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
														className: "dshgb-flow-barvalue",
														children: ["×", count]
													})
												]
											}, category);
										})
									})
								]
							})
						]
					}),
					legend.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("dl", {
						className: "dshgb-flow-totals",
						children: legend.map(([category, count]) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("dt", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dshgb-flow-dot",
							style: { background: colorOf(category) }
						}), t(`category.${category}`)] }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("dd", { children: ["×", count] })] }, category))
					})
				]
			});
		}
		// src/client/detector/rules/dictionary.ts
		/**
		* User-declared terms as rules. Each entry becomes one case-insensitive rule
		* with a word-boundary-ish edge: a term that sits inside a longer alphanumeric
		* token (an id, a domain name) is almost never what the user meant.
		*
		* Escaping discipline: the entry is a **literal** — every regex metacharacter
		* in it is escaped, so `C++` matches `C++` and not "C followed by anything".
		*/
		function escapeLiteral(value) {
			return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
		}
		/**
		* Rules built from the dictionary. One per entry; the id embeds a sanitized
		* fragment of the term so the UI can tell two entries apart without showing
		* the raw value (which would defeat the masking discipline if a log printed it).
		*/
		function dictionaryRules(entries) {
			return entries.map((entry) => {
				const rule = {
					id: `dictionary.${entry.category}.${hashTerm(entry.value)}`,
					label: entry.note !== void 0 ? `自定义：${entry.note}` : "自定义词条",
					category: entry.category,
					confidence: "high",
					defaultChecked: true,
					reason: "dictionary",
					fromDictionary: true,
					pattern: new RegExp(`(?<![0-9A-Za-z])(?:${escapeLiteral(entry.value)})(?![0-9A-Za-z])`, "gi")
				};
				if (entry.note !== void 0) rule.dictionaryNote = entry.note;
				return rule;
			});
		}
		/** djb2 over the term; short, deterministic, non-reversible (it is the value's hash, not the value). */
		function hashTerm(value) {
			let hash = 5381;
			for (let i = 0; i < value.length; i += 1) hash = (hash << 5) + hash + value.charCodeAt(i) | 0;
			return (hash >>> 0).toString(36);
		}
		// src/client/detector/rules.gitleaks.ts
		const GITLEAKS_RULES = [
			{
				id: "gl.1password-secret-key",
				pattern: "\\bA3-[A-Z0-9]{6}-(?:(?:[A-Z0-9]{11})|(?:[A-Z0-9]{6}-[A-Z0-9]{5}))-[A-Z0-9]{5}-[A-Z0-9]{5}-[A-Z0-9]{5}\\b",
				flags: "",
				entropy: 3.8,
				keywords: ["a3-"],
				allow: []
			},
			{
				id: "gl.1password-service-account-token",
				pattern: "ops_eyJ[a-zA-Z0-9+/]{250,}={0,3}",
				flags: "",
				entropy: 4,
				keywords: ["ops_"],
				allow: []
			},
			{
				id: "gl.adafruit-api-key",
				pattern: "[\\w.-]{0,50}?(?:adafruit)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9_-]{32})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				keywords: ["adafruit"],
				allow: []
			},
			{
				id: "gl.adobe-client-id",
				pattern: "[\\w.-]{0,50}?(?:adobe)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-f0-9]{32})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				entropy: 2,
				keywords: ["adobe"],
				allow: []
			},
			{
				id: "gl.adobe-client-secret",
				pattern: "\\b(p8e-[a-z0-9]{32})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				entropy: 2,
				keywords: ["p8e-"],
				allow: []
			},
			{
				id: "gl.age-secret-key",
				pattern: "AGE-SECRET-KEY-1[QPZRY9X8GF2TVDW0S3JN54KHCE6MUA7L]{58}",
				flags: "",
				keywords: ["age-secret-key-1"],
				allow: []
			},
			{
				id: "gl.airtable-api-key",
				pattern: "[\\w.-]{0,50}?(?:airtable)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9]{17})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				keywords: ["airtable"],
				allow: []
			},
			{
				id: "gl.airtable-personnal-access-token",
				pattern: "\\b(pat[[:alnum:]]{14}\\.[a-f0-9]{64})\\b",
				flags: "",
				keywords: ["airtable"],
				allow: []
			},
			{
				id: "gl.algolia-api-key",
				pattern: "[\\w.-]{0,50}?(?:algolia)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9]{32})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				keywords: ["algolia"],
				allow: []
			},
			{
				id: "gl.alibaba-access-key-id",
				pattern: "\\b(LTAI[a-z0-9]{20})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				entropy: 2,
				keywords: ["ltai"],
				allow: []
			},
			{
				id: "gl.alibaba-secret-key",
				pattern: "[\\w.-]{0,50}?(?:alibaba)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9]{30})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				entropy: 2,
				keywords: ["alibaba"],
				allow: []
			},
			{
				id: "gl.anthropic-admin-api-key",
				pattern: "\\b(sk-ant-admin01-[a-zA-Z0-9_\\-]{93}AA)(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "",
				keywords: ["sk-ant-admin01"],
				allow: []
			},
			{
				id: "gl.anthropic-api-key",
				pattern: "\\b(sk-ant-api03-[a-zA-Z0-9_\\-]{93}AA)(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "",
				keywords: ["sk-ant-api03"],
				allow: []
			},
			{
				id: "gl.artifactory-api-key",
				pattern: "\\bAKCp[A-Za-z0-9]{69}\\b",
				flags: "",
				entropy: 4.5,
				keywords: ["akcp"],
				allow: []
			},
			{
				id: "gl.artifactory-reference-token",
				pattern: "\\bcmVmd[A-Za-z0-9]{59}\\b",
				flags: "",
				entropy: 4.5,
				keywords: ["cmvmd"],
				allow: []
			},
			{
				id: "gl.asana-client-id",
				pattern: "[\\w.-]{0,50}?(?:asana)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([0-9]{16})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				keywords: ["asana"],
				allow: []
			},
			{
				id: "gl.asana-client-secret",
				pattern: "[\\w.-]{0,50}?(?:asana)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9]{32})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				keywords: ["asana"],
				allow: []
			},
			{
				id: "gl.atlassian-api-token",
				pattern: "[\\w.-]{0,50}?(?:(?:ATLASSIAN|[Aa]tlassian)|(?:CONFLUENCE|[Cc]onfluence)|(?:JIRA|[Jj]ira))(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9]{20}[a-f0-9]{4})(?:[\\x60'\"\\s;]|\\\\[nr]|$)|\\b(ATATT3[A-Za-z0-9_\\-=]{186})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				entropy: 3.5,
				keywords: [
					"atlassian",
					"confluence",
					"jira",
					"atatt3"
				],
				allow: []
			},
			{
				id: "gl.authress-service-client-access-key",
				pattern: "\\b((?:sc|ext|scauth|authress)_[a-z0-9]{5,30}\\.[a-z0-9]{4,6}\\.(?:acc)[_-][a-z0-9-]{10,32}\\.[a-z0-9+/_=-]{30,120})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				entropy: 2,
				keywords: [
					"sc_",
					"ext_",
					"scauth_",
					"authress_"
				],
				allow: []
			},
			{
				id: "gl.aws-access-token",
				pattern: "\\b((?:A3T[A-Z0-9]|AKIA|ASIA|ABIA|ACCA)[A-Z2-7]{16})\\b",
				flags: "",
				entropy: 3,
				keywords: [
					"a3t",
					"akia",
					"asia",
					"abia",
					"acca"
				],
				allow: [".+EXAMPLE$"]
			},
			{
				id: "gl.aws-amazon-bedrock-api-key-long-lived",
				pattern: "\\b(ABSK[A-Za-z0-9+/]{109,269}={0,2})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "",
				entropy: 3,
				keywords: ["absk"],
				allow: []
			},
			{
				id: "gl.aws-amazon-bedrock-api-key-short-lived",
				pattern: "bedrock-api-key-YmVkcm9jay5hbWF6b25hd3MuY29t",
				flags: "",
				entropy: 3,
				keywords: ["bedrock-api-key-"],
				allow: []
			},
			{
				id: "gl.azure-ad-client-secret",
				pattern: "(?:^|[\\\\'\"\\x60\\s>=:(,)])([a-zA-Z0-9_~.]{3}\\dQ~[a-zA-Z0-9_~.-]{31,34})(?:$|[\\\\'\"\\x60\\s<),])",
				flags: "",
				entropy: 3,
				keywords: ["q~"],
				allow: []
			},
			{
				id: "gl.beamer-api-token",
				pattern: "[\\w.-]{0,50}?(?:beamer)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}(b_[a-z0-9=_\\-]{44})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				keywords: ["beamer"],
				allow: []
			},
			{
				id: "gl.bitbucket-client-id",
				pattern: "[\\w.-]{0,50}?(?:bitbucket)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9]{32})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				keywords: ["bitbucket"],
				allow: []
			},
			{
				id: "gl.bitbucket-client-secret",
				pattern: "[\\w.-]{0,50}?(?:bitbucket)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9=_\\-]{64})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				keywords: ["bitbucket"],
				allow: []
			},
			{
				id: "gl.bittrex-access-key",
				pattern: "[\\w.-]{0,50}?(?:bittrex)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9]{32})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				keywords: ["bittrex"],
				allow: []
			},
			{
				id: "gl.bittrex-secret-key",
				pattern: "[\\w.-]{0,50}?(?:bittrex)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9]{32})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				keywords: ["bittrex"],
				allow: []
			},
			{
				id: "gl.cisco-meraki-api-key",
				pattern: "[\\w.-]{0,50}?(?:[\\w.-]{0,50}?(?:(?:[Mm]eraki|MERAKI))(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3})(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([0-9a-f]{40})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				entropy: 3,
				keywords: ["meraki"],
				allow: []
			},
			{
				id: "gl.clickhouse-cloud-api-secret-key",
				pattern: "\\b(4b1d[A-Za-z0-9]{38})\\b",
				flags: "",
				entropy: 3,
				keywords: ["4b1d"],
				allow: []
			},
			{
				id: "gl.clojars-api-token",
				pattern: "CLOJARS_[a-z0-9]{60}",
				flags: "i",
				entropy: 2,
				keywords: ["clojars_"],
				allow: []
			},
			{
				id: "gl.cloudflare-api-key",
				pattern: "[\\w.-]{0,50}?(?:cloudflare)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9_-]{40})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				entropy: 2,
				keywords: ["cloudflare"],
				allow: []
			},
			{
				id: "gl.cloudflare-global-api-key",
				pattern: "[\\w.-]{0,50}?(?:cloudflare)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-f0-9]{37})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				entropy: 2,
				keywords: ["cloudflare"],
				allow: []
			},
			{
				id: "gl.cloudflare-origin-ca-key",
				pattern: "\\b(v1\\.0-[a-f0-9]{24}-[a-f0-9]{146})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "",
				entropy: 2,
				keywords: ["cloudflare", "v1.0-"],
				allow: []
			},
			{
				id: "gl.codecov-access-token",
				pattern: "[\\w.-]{0,50}?(?:codecov)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9]{32})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				keywords: ["codecov"],
				allow: []
			},
			{
				id: "gl.cohere-api-token",
				pattern: "[\\w.-]{0,50}?(?:[\\w.-]{0,50}?(?:cohere|CO_API_KEY)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3})(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-zA-Z0-9]{40})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				entropy: 4,
				keywords: ["cohere", "co_api_key"],
				allow: []
			},
			{
				id: "gl.coinbase-access-token",
				pattern: "[\\w.-]{0,50}?(?:coinbase)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9_-]{64})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				keywords: ["coinbase"],
				allow: []
			},
			{
				id: "gl.confluent-access-token",
				pattern: "[\\w.-]{0,50}?(?:confluent)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9]{16})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				keywords: ["confluent"],
				allow: []
			},
			{
				id: "gl.confluent-secret-key",
				pattern: "[\\w.-]{0,50}?(?:confluent)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9]{64})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				keywords: ["confluent"],
				allow: []
			},
			{
				id: "gl.contentful-delivery-api-token",
				pattern: "[\\w.-]{0,50}?(?:contentful)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9=_\\-]{43})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				keywords: ["contentful"],
				allow: []
			},
			{
				id: "gl.curl-auth-header",
				pattern: "\\bcurl\\b(?:.*?|.*?(?:[\\r\\n]{1,2}.*?){1,5})[ \\t\\n\\r](?:-H|--header)(?:=|[ \\t]{0,5})(?:\"(?:Authorization:[ \\t]{0,5}(?:Basic[ \\t]([a-z0-9+/]{8,}={0,3})|(?:Bearer|(?:Api-)?Token)[ \\t]([\\w=~@.+/-]{8,})|([\\w=~@.+/-]{8,}))|(?:(?:X-(?:[a-z]+-)?)?(?:Api-?)?(?:Key|Token)):[ \\t]{0,5}([\\w=~@.+/-]{8,}))\"|'(?:Authorization:[ \\t]{0,5}(?:Basic[ \\t]([a-z0-9+/]{8,}={0,3})|(?:Bearer|(?:Api-)?Token)[ \\t]([\\w=~@.+/-]{8,})|([\\w=~@.+/-]{8,}))|(?:(?:X-(?:[a-z]+-)?)?(?:Api-?)?(?:Key|Token)):[ \\t]{0,5}([\\w=~@.+/-]{8,}))')(?:\\B|\\s|$)",
				flags: "i",
				entropy: 2.75,
				keywords: ["curl"],
				allow: []
			},
			{
				id: "gl.curl-auth-user",
				pattern: "\\bcurl\\b(?:.*|.*(?:[\\r\\n]{1,2}.*){1,5})[ \\t\\n\\r](?:-u|--user)(?:=|[ \\t]{0,5})(\"(:[^\"]{3,}|[^:\"]{3,}:|[^:\"]{3,}:[^\"]{3,})\"|'([^:']{3,}:[^']{3,})'|((?:\"[^\"]{3,}\"|'[^']{3,}'|[\\w$@.-]+):(?:\"[^\"]{3,}\"|'[^']{3,}'|[\\w${}@.-]+)))(?:\\s|$)",
				flags: "",
				entropy: 2,
				keywords: ["curl"],
				allow: [
					"hash:4b439fa365473f9f",
					"hash:8c5f24b5cc02719d",
					"[^:]+:\\[[^]]+]",
					"hash:3ec53c162bf705fc"
				]
			},
			{
				id: "gl.databricks-api-token",
				pattern: "\\b(dapi[a-f0-9]{32}(?:-\\d)?)(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "",
				entropy: 3,
				keywords: ["dapi"],
				allow: []
			},
			{
				id: "gl.datadog-access-token",
				pattern: "[\\w.-]{0,50}?(?:datadog)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9]{40})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				keywords: ["datadog"],
				allow: []
			},
			{
				id: "gl.defined-networking-api-token",
				pattern: "[\\w.-]{0,50}?(?:dnkey)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}(dnkey-[a-z0-9=_\\-]{26}-[a-z0-9=_\\-]{52})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				keywords: ["dnkey"],
				allow: []
			},
			{
				id: "gl.digitalocean-access-token",
				pattern: "\\b(doo_v1_[a-f0-9]{64})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "",
				entropy: 3,
				keywords: ["doo_v1_"],
				allow: []
			},
			{
				id: "gl.digitalocean-pat",
				pattern: "\\b(dop_v1_[a-f0-9]{64})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "",
				entropy: 3,
				keywords: ["dop_v1_"],
				allow: []
			},
			{
				id: "gl.digitalocean-refresh-token",
				pattern: "\\b(dor_v1_[a-f0-9]{64})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				keywords: ["dor_v1_"],
				allow: []
			},
			{
				id: "gl.discord-api-token",
				pattern: "[\\w.-]{0,50}?(?:discord)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-f0-9]{64})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				keywords: ["discord"],
				allow: []
			},
			{
				id: "gl.discord-client-id",
				pattern: "[\\w.-]{0,50}?(?:discord)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([0-9]{18})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				entropy: 2,
				keywords: ["discord"],
				allow: []
			},
			{
				id: "gl.discord-client-secret",
				pattern: "[\\w.-]{0,50}?(?:discord)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9=_\\-]{32})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				entropy: 2,
				keywords: ["discord"],
				allow: []
			},
			{
				id: "gl.doppler-api-token",
				pattern: "dp\\.pt\\.[a-z0-9]{43}",
				flags: "i",
				entropy: 2,
				keywords: ["dp.pt."],
				allow: []
			},
			{
				id: "gl.droneci-access-token",
				pattern: "[\\w.-]{0,50}?(?:droneci)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9]{32})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				keywords: ["droneci"],
				allow: []
			},
			{
				id: "gl.dropbox-api-token",
				pattern: "[\\w.-]{0,50}?(?:dropbox)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9]{15})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				keywords: ["dropbox"],
				allow: []
			},
			{
				id: "gl.dropbox-long-lived-api-token",
				pattern: "[\\w.-]{0,50}?(?:dropbox)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9]{11}(AAAAAAAAAA)[a-z0-9\\-_=]{43})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				keywords: ["dropbox"],
				allow: []
			},
			{
				id: "gl.dropbox-short-lived-api-token",
				pattern: "[\\w.-]{0,50}?(?:dropbox)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}(sl\\.[a-z0-9\\-=_]{135})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				keywords: ["dropbox"],
				allow: []
			},
			{
				id: "gl.duffel-api-token",
				pattern: "duffel_(?:test|live)_[a-z0-9_\\-=]{43}",
				flags: "i",
				entropy: 2,
				keywords: ["duffel_"],
				allow: []
			},
			{
				id: "gl.dynatrace-api-token",
				pattern: "dt0c01\\.[a-z0-9]{24}\\.[a-z0-9]{64}",
				flags: "i",
				entropy: 4,
				keywords: ["dt0c01."],
				allow: []
			},
			{
				id: "gl.easypost-api-token",
				pattern: "\\bEZAK[a-z0-9]{54}\\b",
				flags: "i",
				entropy: 2,
				keywords: ["ezak"],
				allow: []
			},
			{
				id: "gl.easypost-test-api-token",
				pattern: "\\bEZTK[a-z0-9]{54}\\b",
				flags: "i",
				entropy: 2,
				keywords: ["eztk"],
				allow: []
			},
			{
				id: "gl.etsy-access-token",
				pattern: "[\\w.-]{0,50}?(?:(?:ETSY|[Ee]tsy))(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9]{24})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				entropy: 3,
				keywords: ["etsy"],
				allow: []
			},
			{
				id: "gl.facebook-access-token",
				pattern: "\\b(\\d{15,16}(\\||%)[0-9a-z\\-_]{27,40})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				entropy: 3,
				keywords: ["facebook"],
				allow: []
			},
			{
				id: "gl.facebook-page-access-token",
				pattern: "\\b(EAA[MC][a-z0-9]{100,})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				entropy: 4,
				keywords: ["eaam", "eaac"],
				allow: []
			},
			{
				id: "gl.facebook-secret",
				pattern: "[\\w.-]{0,50}?(?:facebook)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-f0-9]{32})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				entropy: 3,
				keywords: ["facebook"],
				allow: []
			},
			{
				id: "gl.fastly-api-token",
				pattern: "[\\w.-]{0,50}?(?:fastly)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9=_\\-]{32})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				keywords: ["fastly"],
				allow: []
			},
			{
				id: "gl.finicity-api-token",
				pattern: "[\\w.-]{0,50}?(?:finicity)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-f0-9]{32})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				keywords: ["finicity"],
				allow: []
			},
			{
				id: "gl.finicity-client-secret",
				pattern: "[\\w.-]{0,50}?(?:finicity)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9]{20})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				keywords: ["finicity"],
				allow: []
			},
			{
				id: "gl.finnhub-access-token",
				pattern: "[\\w.-]{0,50}?(?:finnhub)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9]{20})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				keywords: ["finnhub"],
				allow: []
			},
			{
				id: "gl.flickr-access-token",
				pattern: "[\\w.-]{0,50}?(?:flickr)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9]{32})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				keywords: ["flickr"],
				allow: []
			},
			{
				id: "gl.flutterwave-encryption-key",
				pattern: "FLWSECK_TEST-[a-h0-9]{12}",
				flags: "i",
				entropy: 2,
				keywords: ["flwseck_test"],
				allow: []
			},
			{
				id: "gl.flutterwave-public-key",
				pattern: "FLWPUBK_TEST-[a-h0-9]{32}-X",
				flags: "i",
				entropy: 2,
				keywords: ["flwpubk_test"],
				allow: []
			},
			{
				id: "gl.flutterwave-secret-key",
				pattern: "FLWSECK_TEST-[a-h0-9]{32}-X",
				flags: "i",
				entropy: 2,
				keywords: ["flwseck_test"],
				allow: []
			},
			{
				id: "gl.flyio-access-token",
				pattern: "\\b((?:fo1_[\\w-]{43}|fm1[ar]_[a-zA-Z0-9+\\/]{100,}={0,3}|fm2_[a-zA-Z0-9+\\/]{100,}={0,3}))(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "",
				entropy: 4,
				keywords: [
					"fo1_",
					"fm1",
					"fm2_"
				],
				allow: []
			},
			{
				id: "gl.frameio-api-token",
				pattern: "fio-u-[a-z0-9\\-_=]{64}",
				flags: "i",
				keywords: ["fio-u-"],
				allow: []
			},
			{
				id: "gl.freshbooks-access-token",
				pattern: "[\\w.-]{0,50}?(?:freshbooks)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9]{64})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				keywords: ["freshbooks"],
				allow: []
			},
			{
				id: "gl.gcp-api-key",
				pattern: "\\b(AIza[\\w-]{35})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "",
				entropy: 4,
				keywords: ["aiza"],
				allow: [
					"hash:739ddd87d20ff850",
					"hash:f09512740efbcadd",
					"hash:0af7ca9d52c5906a",
					"hash:4e1351cbe54c5cf0",
					"hash:b8782c2e56a1596f",
					"hash:965bd60aae0c9c9f",
					"hash:1845a427a9706a7c",
					"hash:00d9b068ab995481",
					"hash:af8fab00fc361e05",
					"hash:722ef8d0f173f3a1",
					"hash:c8a510e91928fb92",
					"hash:1751c16caa2d7ad1",
					"hash:f50c0e72ff2eb25b",
					"hash:6a41f911b36487e2",
					"hash:8ee1d8478d9d4ab4",
					"hash:b188721196ab7e8e"
				]
			},
			{
				id: "gl.generic-api-key",
				pattern: "[\\w.-]{0,50}?(?:access|auth|(?:[Aa]pi|API)|credential|creds|key|passw(?:or)?d|secret|token)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([\\w.=-]{10,150}|[a-z0-9][a-z0-9+/]{11,}={0,3})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				entropy: 3.5,
				keywords: [
					"access",
					"api",
					"auth",
					"key",
					"credential",
					"creds",
					"passwd",
					"password",
					"secret",
					"token"
				],
				allow: [
					"^[a-zA-Z_.-]+$",
					"hash:a817ed442510945e",
					"hash:4f5a363e8ef68a98",
					"hash:1d4655dd85a67969",
					"hash:b7a71774840bb9a3",
					"hash:56691f398835a8d2",
					"hash:448c63e79f2c10b3"
				]
			},
			{
				id: "gl.github-app-token",
				pattern: "(?:ghu|ghs)_[0-9a-zA-Z]{36}",
				flags: "",
				entropy: 3,
				keywords: ["ghu_", "ghs_"],
				allow: []
			},
			{
				id: "gl.github-fine-grained-pat",
				pattern: "github_pat_\\w{82}",
				flags: "",
				entropy: 3,
				keywords: ["github_pat_"],
				allow: []
			},
			{
				id: "gl.github-oauth",
				pattern: "gho_[0-9a-zA-Z]{36}",
				flags: "",
				entropy: 3,
				keywords: ["gho_"],
				allow: []
			},
			{
				id: "gl.github-pat",
				pattern: "ghp_[0-9a-zA-Z]{36}",
				flags: "",
				entropy: 3,
				keywords: ["ghp_"],
				allow: []
			},
			{
				id: "gl.github-refresh-token",
				pattern: "ghr_[0-9a-zA-Z]{36}",
				flags: "",
				entropy: 3,
				keywords: ["ghr_"],
				allow: []
			},
			{
				id: "gl.gitlab-cicd-job-token",
				pattern: "glcbt-[0-9a-zA-Z]{1,5}_[0-9a-zA-Z_-]{20}",
				flags: "",
				entropy: 3,
				keywords: ["glcbt-"],
				allow: []
			},
			{
				id: "gl.gitlab-deploy-token",
				pattern: "gldt-[0-9a-zA-Z_\\-]{20}",
				flags: "",
				entropy: 3,
				keywords: ["gldt-"],
				allow: []
			},
			{
				id: "gl.gitlab-feature-flag-client-token",
				pattern: "glffct-[0-9a-zA-Z_\\-]{20}",
				flags: "",
				entropy: 3,
				keywords: ["glffct-"],
				allow: []
			},
			{
				id: "gl.gitlab-feed-token",
				pattern: "glft-[0-9a-zA-Z_\\-]{20}",
				flags: "",
				entropy: 3,
				keywords: ["glft-"],
				allow: []
			},
			{
				id: "gl.gitlab-incoming-mail-token",
				pattern: "glimt-[0-9a-zA-Z_\\-]{25}",
				flags: "",
				entropy: 3,
				keywords: ["glimt-"],
				allow: []
			},
			{
				id: "gl.gitlab-kubernetes-agent-token",
				pattern: "glagent-[0-9a-zA-Z_\\-]{50}",
				flags: "",
				entropy: 3,
				keywords: ["glagent-"],
				allow: []
			},
			{
				id: "gl.gitlab-oauth-app-secret",
				pattern: "gloas-[0-9a-zA-Z_\\-]{64}",
				flags: "",
				entropy: 3,
				keywords: ["gloas-"],
				allow: []
			},
			{
				id: "gl.gitlab-pat",
				pattern: "glpat-[\\w-]{20}",
				flags: "",
				entropy: 3,
				keywords: ["glpat-"],
				allow: []
			},
			{
				id: "gl.gitlab-pat-routable",
				pattern: "\\bglpat-[0-9a-zA-Z_-]{27,300}\\.[0-9a-z]{2}[0-9a-z]{7}\\b",
				flags: "",
				entropy: 4,
				keywords: ["glpat-"],
				allow: []
			},
			{
				id: "gl.gitlab-ptt",
				pattern: "glptt-[0-9a-f]{40}",
				flags: "",
				entropy: 3,
				keywords: ["glptt-"],
				allow: []
			},
			{
				id: "gl.gitlab-rrt",
				pattern: "GR1348941[\\w-]{20}",
				flags: "",
				entropy: 3,
				keywords: ["gr1348941"],
				allow: []
			},
			{
				id: "gl.gitlab-runner-authentication-token",
				pattern: "glrt-[0-9a-zA-Z_\\-]{20}",
				flags: "",
				entropy: 3,
				keywords: ["glrt-"],
				allow: []
			},
			{
				id: "gl.gitlab-runner-authentication-token-routable",
				pattern: "\\bglrt-t\\d_[0-9a-zA-Z_\\-]{27,300}\\.[0-9a-z]{2}[0-9a-z]{7}\\b",
				flags: "",
				entropy: 4,
				keywords: ["glrt-"],
				allow: []
			},
			{
				id: "gl.gitlab-scim-token",
				pattern: "glsoat-[0-9a-zA-Z_\\-]{20}",
				flags: "",
				entropy: 3,
				keywords: ["glsoat-"],
				allow: []
			},
			{
				id: "gl.gitlab-session-cookie",
				pattern: "_gitlab_session=[0-9a-z]{32}",
				flags: "",
				entropy: 3,
				keywords: ["_gitlab_session="],
				allow: []
			},
			{
				id: "gl.gitter-access-token",
				pattern: "[\\w.-]{0,50}?(?:gitter)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9_-]{40})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				keywords: ["gitter"],
				allow: []
			},
			{
				id: "gl.gocardless-api-token",
				pattern: "[\\w.-]{0,50}?(?:gocardless)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}(live_[a-z0-9\\-_=]{40})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				keywords: ["live_", "gocardless"],
				allow: []
			},
			{
				id: "gl.grafana-api-key",
				pattern: "\\b(eyJrIjoi[A-Za-z0-9]{70,400}={0,3})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				entropy: 3,
				keywords: ["eyjrijoi"],
				allow: []
			},
			{
				id: "gl.grafana-cloud-api-token",
				pattern: "\\b(glc_[A-Za-z0-9+/]{32,400}={0,3})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				entropy: 3,
				keywords: ["glc_"],
				allow: []
			},
			{
				id: "gl.grafana-service-account-token",
				pattern: "\\b(glsa_[A-Za-z0-9]{32}_[A-Fa-f0-9]{8})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				entropy: 3,
				keywords: ["glsa_"],
				allow: []
			},
			{
				id: "gl.harness-api-key",
				pattern: "(?:pat|sat)\\.[a-zA-Z0-9_-]{22}\\.[a-zA-Z0-9]{24}\\.[a-zA-Z0-9]{20}",
				flags: "",
				keywords: ["pat.", "sat."],
				allow: []
			},
			{
				id: "gl.hashicorp-tf-api-token",
				pattern: "[a-z0-9]{14}\\.(?:atlasv1)\\.[a-z0-9\\-_=]{60,70}",
				flags: "i",
				entropy: 3.5,
				keywords: ["atlasv1"],
				allow: []
			},
			{
				id: "gl.heroku-api-key",
				pattern: "[\\w.-]{0,50}?(?:heroku)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				keywords: ["heroku"],
				allow: []
			},
			{
				id: "gl.heroku-api-key-v2",
				pattern: "\\b((HRKU-AA[0-9a-zA-Z_-]{58}))(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "",
				entropy: 4,
				keywords: ["hrku-aa"],
				allow: []
			},
			{
				id: "gl.hubspot-api-key",
				pattern: "[\\w.-]{0,50}?(?:hubspot)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([0-9A-F]{8}-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{12})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				keywords: ["hubspot"],
				allow: []
			},
			{
				id: "gl.huggingface-access-token",
				pattern: "\\b(hf_(?:[a-z]{34}))(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				entropy: 2,
				keywords: ["hf_"],
				allow: []
			},
			{
				id: "gl.huggingface-organization-api-token",
				pattern: "\\b(api_org_(?:[a-z]{34}))(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				entropy: 2,
				keywords: ["api_org_"],
				allow: []
			},
			{
				id: "gl.infracost-api-token",
				pattern: "\\b(ico-[a-zA-Z0-9]{32})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "",
				entropy: 3,
				keywords: ["ico-"],
				allow: []
			},
			{
				id: "gl.intercom-api-key",
				pattern: "[\\w.-]{0,50}?(?:intercom)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9=_\\-]{60})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				keywords: ["intercom"],
				allow: []
			},
			{
				id: "gl.intra42-client-secret",
				pattern: "\\b(s-s4t2(?:ud|af)-[abcdef0123456789]{64})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				entropy: 3,
				keywords: [
					"intra",
					"s-s4t2ud-",
					"s-s4t2af-"
				],
				allow: []
			},
			{
				id: "gl.jfrog-api-key",
				pattern: "[\\w.-]{0,50}?(?:jfrog|artifactory|bintray|xray)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9]{73})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				keywords: [
					"jfrog",
					"artifactory",
					"bintray",
					"xray"
				],
				allow: []
			},
			{
				id: "gl.jfrog-identity-token",
				pattern: "[\\w.-]{0,50}?(?:jfrog|artifactory|bintray|xray)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9]{64})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				keywords: [
					"jfrog",
					"artifactory",
					"bintray",
					"xray"
				],
				allow: []
			},
			{
				id: "gl.jwt",
				pattern: "\\b(ey[a-zA-Z0-9]{17,}\\.ey[a-zA-Z0-9\\/\\\\_-]{17,}\\.(?:[a-zA-Z0-9\\/\\\\_-]{10,}={0,2})?)(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "",
				entropy: 3,
				keywords: ["ey"],
				allow: []
			},
			{
				id: "gl.jwt-base64",
				pattern: "\\bZXlK(?:(?<alg>aGJHY2lPaU)|(?<apu>aGNIVWlPaU)|(?<apv>aGNIWWlPaU)|(?<aud>aGRXUWlPaU)|(?<b64>aU5qUWlP)|(?<crit>amNtbDBJanBi)|(?<cty>amRIa2lPaU)|(?<epk>bGNHc2lPbn)|(?<enc>bGJtTWlPaU)|(?<jku>cWEzVWlPaU)|(?<jwk>cWQyc2lPb)|(?<iss>cGMzTWlPaU)|(?<iv>cGRpSTZJ)|(?<kid>cmFXUWlP)|(?<key_ops>clpYbGZiM0J6SWpwY)|(?<kty>cmRIa2lPaUp)|(?<nonce>dWIyNWpaU0k2)|(?<p2c>d01tTWlP)|(?<p2s>d01uTWlPaU)|(?<ppt>d2NIUWlPaU)|(?<sub>emRXSWlPaU)|(?<svt>emRuUWlP)|(?<tag>MFlXY2lPaU)|(?<typ>MGVYQWlPaUp)|(?<url>MWNtd2l)|(?<use>MWMyVWlPaUp)|(?<ver>MlpYSWlPaU)|(?<version>MlpYSnphVzl1SWpv)|(?<x>NElqb2)|(?<x5c>NE5XTWlP)|(?<x5t>NE5YUWlPaU)|(?<x5ts256>NE5YUWpVekkxTmlJNkl)|(?<x5u>NE5YVWlPaU)|(?<zip>NmFYQWlPaU))[a-zA-Z0-9\\/\\\\_+\\-\\r\\n]{40,}={0,2}",
				flags: "",
				entropy: 2,
				keywords: ["zxlk"],
				allow: []
			},
			{
				id: "gl.kraken-access-token",
				pattern: "[\\w.-]{0,50}?(?:kraken)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9\\/=_\\+\\-]{80,90})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				keywords: ["kraken"],
				allow: []
			},
			{
				id: "gl.kucoin-access-token",
				pattern: "[\\w.-]{0,50}?(?:kucoin)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-f0-9]{24})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				keywords: ["kucoin"],
				allow: []
			},
			{
				id: "gl.kucoin-secret-key",
				pattern: "[\\w.-]{0,50}?(?:kucoin)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				keywords: ["kucoin"],
				allow: []
			},
			{
				id: "gl.launchdarkly-access-token",
				pattern: "[\\w.-]{0,50}?(?:launchdarkly)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9=_\\-]{40})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				keywords: ["launchdarkly"],
				allow: []
			},
			{
				id: "gl.linear-api-key",
				pattern: "lin_api_[a-z0-9]{40}",
				flags: "i",
				entropy: 2,
				keywords: ["lin_api_"],
				allow: []
			},
			{
				id: "gl.linear-client-secret",
				pattern: "[\\w.-]{0,50}?(?:linear)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-f0-9]{32})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				entropy: 2,
				keywords: ["linear"],
				allow: []
			},
			{
				id: "gl.linkedin-client-id",
				pattern: "[\\w.-]{0,50}?(?:linked[_-]?in)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9]{14})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				entropy: 2,
				keywords: [
					"linkedin",
					"linked_in",
					"linked-in"
				],
				allow: []
			},
			{
				id: "gl.linkedin-client-secret",
				pattern: "[\\w.-]{0,50}?(?:linked[_-]?in)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9]{16})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				entropy: 2,
				keywords: [
					"linkedin",
					"linked_in",
					"linked-in"
				],
				allow: []
			},
			{
				id: "gl.lob-api-key",
				pattern: "[\\w.-]{0,50}?(?:lob)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}((live|test)_[a-f0-9]{35})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				keywords: ["test_", "live_"],
				allow: []
			},
			{
				id: "gl.lob-pub-api-key",
				pattern: "[\\w.-]{0,50}?(?:lob)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}((test|live)_pub_[a-f0-9]{31})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				keywords: [
					"test_pub",
					"live_pub",
					"_pub"
				],
				allow: []
			},
			{
				id: "gl.looker-client-id",
				pattern: "[\\w.-]{0,50}?(?:looker)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9]{20})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				keywords: ["looker"],
				allow: []
			},
			{
				id: "gl.looker-client-secret",
				pattern: "[\\w.-]{0,50}?(?:looker)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9]{24})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				keywords: ["looker"],
				allow: []
			},
			{
				id: "gl.mailchimp-api-key",
				pattern: "[\\w.-]{0,50}?(?:MailchimpSDK.initialize|mailchimp)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-f0-9]{32}-us\\d\\d)(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				keywords: ["mailchimp"],
				allow: []
			},
			{
				id: "gl.mailgun-private-api-token",
				pattern: "[\\w.-]{0,50}?(?:mailgun)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}(key-[a-f0-9]{32})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				keywords: ["mailgun"],
				allow: []
			},
			{
				id: "gl.mailgun-pub-key",
				pattern: "[\\w.-]{0,50}?(?:mailgun)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}(pubkey-[a-f0-9]{32})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				keywords: ["mailgun"],
				allow: []
			},
			{
				id: "gl.mailgun-signing-key",
				pattern: "[\\w.-]{0,50}?(?:mailgun)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-h0-9]{32}-[a-h0-9]{8}-[a-h0-9]{8})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				keywords: ["mailgun"],
				allow: []
			},
			{
				id: "gl.mapbox-api-token",
				pattern: "[\\w.-]{0,50}?(?:mapbox)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}(pk\\.[a-z0-9]{60}\\.[a-z0-9]{22})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				keywords: ["mapbox"],
				allow: []
			},
			{
				id: "gl.mattermost-access-token",
				pattern: "[\\w.-]{0,50}?(?:mattermost)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9]{26})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				keywords: ["mattermost"],
				allow: []
			},
			{
				id: "gl.maxmind-license-key",
				pattern: "\\b([A-Za-z0-9]{6}_[A-Za-z0-9]{29}_mmk)(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "",
				entropy: 4,
				keywords: ["_mmk"],
				allow: []
			},
			{
				id: "gl.messagebird-api-token",
				pattern: "[\\w.-]{0,50}?(?:message[_-]?bird)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9]{25})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				keywords: [
					"messagebird",
					"message-bird",
					"message_bird"
				],
				allow: []
			},
			{
				id: "gl.messagebird-client-id",
				pattern: "[\\w.-]{0,50}?(?:message[_-]?bird)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				keywords: [
					"messagebird",
					"message-bird",
					"message_bird"
				],
				allow: []
			},
			{
				id: "gl.microsoft-teams-webhook",
				pattern: "https://[a-z0-9]+\\.webhook\\.office\\.com/webhookb2/[a-z0-9]{8}-([a-z0-9]{4}-){3}[a-z0-9]{12}@[a-z0-9]{8}-([a-z0-9]{4}-){3}[a-z0-9]{12}/IncomingWebhook/[a-z0-9]{32}/[a-z0-9]{8}-([a-z0-9]{4}-){3}[a-z0-9]{12}",
				flags: "",
				keywords: [
					"webhook.office.com",
					"webhookb2",
					"incomingwebhook"
				],
				allow: []
			},
			{
				id: "gl.netlify-access-token",
				pattern: "[\\w.-]{0,50}?(?:netlify)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9=_\\-]{40,46})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				keywords: ["netlify"],
				allow: []
			},
			{
				id: "gl.new-relic-browser-api-token",
				pattern: "[\\w.-]{0,50}?(?:new-relic|newrelic|new_relic)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}(NRJS-[a-f0-9]{19})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				keywords: ["nrjs-"],
				allow: []
			},
			{
				id: "gl.new-relic-insert-key",
				pattern: "[\\w.-]{0,50}?(?:new-relic|newrelic|new_relic)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}(NRII-[a-z0-9-]{32})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				keywords: ["nrii-"],
				allow: []
			},
			{
				id: "gl.new-relic-user-api-id",
				pattern: "[\\w.-]{0,50}?(?:new-relic|newrelic|new_relic)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9]{64})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				keywords: [
					"new-relic",
					"newrelic",
					"new_relic"
				],
				allow: []
			},
			{
				id: "gl.new-relic-user-api-key",
				pattern: "[\\w.-]{0,50}?(?:new-relic|newrelic|new_relic)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}(NRAK-[a-z0-9]{27})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				keywords: ["nrak"],
				allow: []
			},
			{
				id: "gl.notion-api-token",
				pattern: "\\b(ntn_[0-9]{11}[A-Za-z0-9]{32}[A-Za-z0-9]{3})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "",
				entropy: 4,
				keywords: ["ntn_"],
				allow: []
			},
			{
				id: "gl.npm-access-token",
				pattern: "\\b(npm_[a-z0-9]{36})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				entropy: 2,
				keywords: ["npm_"],
				allow: []
			},
			{
				id: "gl.nytimes-access-token",
				pattern: "[\\w.-]{0,50}?(?:nytimes|new-york-times,|newyorktimes)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9=_\\-]{32})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				keywords: [
					"nytimes",
					"new-york-times",
					"newyorktimes"
				],
				allow: []
			},
			{
				id: "gl.octopus-deploy-api-key",
				pattern: "\\b(API-[A-Z0-9]{26})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "",
				entropy: 3,
				keywords: ["api-"],
				allow: []
			},
			{
				id: "gl.okta-access-token",
				pattern: "[\\w.-]{0,50}?(?:[\\w.-]{0,50}?(?:(?:[Oo]kta|OKTA))(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3})(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}(00[\\w=\\-]{40})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				entropy: 4,
				keywords: ["okta"],
				allow: []
			},
			{
				id: "gl.openai-api-key",
				pattern: "\\b(sk-(?:proj|svcacct|admin)-(?:[A-Za-z0-9_-]{74}|[A-Za-z0-9_-]{58})T3BlbkFJ(?:[A-Za-z0-9_-]{74}|[A-Za-z0-9_-]{58})\\b|sk-[a-zA-Z0-9]{20}T3BlbkFJ[a-zA-Z0-9]{20})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "",
				entropy: 3,
				keywords: ["t3blbkfj"],
				allow: []
			},
			{
				id: "gl.openshift-user-token",
				pattern: "\\b(sha256~[\\w-]{43})(?:[^\\w-]|$)",
				flags: "",
				entropy: 3.5,
				keywords: ["sha256~"],
				allow: []
			},
			{
				id: "gl.perplexity-api-key",
				pattern: "\\b(pplx-[a-zA-Z0-9]{48})(?:[\\x60'\"\\s;]|\\\\[nr]|$|\\b)",
				flags: "",
				entropy: 4,
				keywords: ["pplx-"],
				allow: []
			},
			{
				id: "gl.plaid-api-token",
				pattern: "[\\w.-]{0,50}?(?:plaid)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}(access-(?:sandbox|development|production)-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				keywords: ["plaid"],
				allow: []
			},
			{
				id: "gl.plaid-client-id",
				pattern: "[\\w.-]{0,50}?(?:plaid)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9]{24})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				entropy: 3.5,
				keywords: ["plaid"],
				allow: []
			},
			{
				id: "gl.plaid-secret-key",
				pattern: "[\\w.-]{0,50}?(?:plaid)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9]{30})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				entropy: 3.5,
				keywords: ["plaid"],
				allow: []
			},
			{
				id: "gl.planetscale-api-token",
				pattern: "\\b(pscale_tkn_[\\w=\\.-]{32,64})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				entropy: 3,
				keywords: ["pscale_tkn_"],
				allow: []
			},
			{
				id: "gl.planetscale-oauth-token",
				pattern: "\\b(pscale_oauth_[\\w=\\.-]{32,64})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "",
				entropy: 3,
				keywords: ["pscale_oauth_"],
				allow: []
			},
			{
				id: "gl.planetscale-password",
				pattern: "\\b(pscale_pw_[\\w=\\.-]{32,64})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				entropy: 3,
				keywords: ["pscale_pw_"],
				allow: []
			},
			{
				id: "gl.postman-api-token",
				pattern: "\\b(PMAK-[a-f0-9]{24}\\-[a-f0-9]{34})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				entropy: 3,
				keywords: ["pmak-"],
				allow: []
			},
			{
				id: "gl.prefect-api-token",
				pattern: "\\b(pnu_[a-zA-Z0-9]{36})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "",
				entropy: 2,
				keywords: ["pnu_"],
				allow: []
			},
			{
				id: "gl.private-key",
				pattern: "-----BEGIN[ A-Z0-9_-]{0,100}PRIVATE KEY(?: BLOCK)?-----[\\s\\S-]{64,}?KEY(?: BLOCK)?-----",
				flags: "i",
				keywords: ["-----begin"],
				allow: []
			},
			{
				id: "gl.privateai-api-token",
				pattern: "[\\w.-]{0,50}?(?:[\\w.-]{0,50}?(?:private[_-]?ai)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3})(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9]{32})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				entropy: 3,
				keywords: [
					"privateai",
					"private_ai",
					"private-ai"
				],
				allow: []
			},
			{
				id: "gl.pulumi-api-token",
				pattern: "\\b(pul-[a-f0-9]{40})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "",
				entropy: 2,
				keywords: ["pul-"],
				allow: []
			},
			{
				id: "gl.pypi-upload-token",
				pattern: "pypi-AgEIcHlwaS5vcmc[\\w-]{50,1000}",
				flags: "",
				entropy: 3,
				keywords: ["pypi-ageichlwas5vcmc"],
				allow: []
			},
			{
				id: "gl.rapidapi-access-token",
				pattern: "[\\w.-]{0,50}?(?:rapidapi)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9_-]{50})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				keywords: ["rapidapi"],
				allow: []
			},
			{
				id: "gl.readme-api-token",
				pattern: "\\b(rdme_[a-z0-9]{70})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "",
				entropy: 2,
				keywords: ["rdme_"],
				allow: []
			},
			{
				id: "gl.rubygems-api-token",
				pattern: "\\b(rubygems_[a-f0-9]{48})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "",
				entropy: 2,
				keywords: ["rubygems_"],
				allow: []
			},
			{
				id: "gl.scalingo-api-token",
				pattern: "\\b(tk-us-[\\w-]{48})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "",
				entropy: 2,
				keywords: ["tk-us-"],
				allow: []
			},
			{
				id: "gl.sendbird-access-id",
				pattern: "[\\w.-]{0,50}?(?:sendbird)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				keywords: ["sendbird"],
				allow: []
			},
			{
				id: "gl.sendbird-access-token",
				pattern: "[\\w.-]{0,50}?(?:sendbird)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-f0-9]{40})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				keywords: ["sendbird"],
				allow: []
			},
			{
				id: "gl.sendgrid-api-token",
				pattern: "\\b(SG\\.[a-z0-9=_\\-\\.]{66})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				entropy: 2,
				keywords: ["sg."],
				allow: []
			},
			{
				id: "gl.sendinblue-api-token",
				pattern: "\\b(xkeysib-[a-f0-9]{64}\\-[a-z0-9]{16})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				entropy: 2,
				keywords: ["xkeysib-"],
				allow: []
			},
			{
				id: "gl.sentry-access-token",
				pattern: "[\\w.-]{0,50}?(?:sentry)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-f0-9]{64})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				entropy: 3,
				keywords: ["sentry"],
				allow: []
			},
			{
				id: "gl.sentry-org-token",
				pattern: "\\bsntrys_eyJpYXQiO[a-zA-Z0-9+/]{10,200}(?:LCJyZWdpb25fdXJs|InJlZ2lvbl91cmwi|cmVnaW9uX3VybCI6)[a-zA-Z0-9+/]{10,200}={0,2}_[a-zA-Z0-9+/]{43}(?:[^a-zA-Z0-9+/]|$)",
				flags: "",
				entropy: 4.5,
				keywords: ["sntrys_eyjpyxqio"],
				allow: []
			},
			{
				id: "gl.sentry-user-token",
				pattern: "\\b(sntryu_[a-f0-9]{64})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "",
				entropy: 3.5,
				keywords: ["sntryu_"],
				allow: []
			},
			{
				id: "gl.settlemint-application-access-token",
				pattern: "\\b(sm_aat_[a-zA-Z0-9]{16})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "",
				entropy: 3,
				keywords: ["sm_aat"],
				allow: []
			},
			{
				id: "gl.settlemint-personal-access-token",
				pattern: "\\b(sm_pat_[a-zA-Z0-9]{16})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "",
				entropy: 3,
				keywords: ["sm_pat"],
				allow: []
			},
			{
				id: "gl.settlemint-service-access-token",
				pattern: "\\b(sm_sat_[a-zA-Z0-9]{16})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "",
				entropy: 3,
				keywords: ["sm_sat"],
				allow: []
			},
			{
				id: "gl.shippo-api-token",
				pattern: "\\b(shippo_(?:live|test)_[a-fA-F0-9]{40})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "",
				entropy: 2,
				keywords: ["shippo_"],
				allow: []
			},
			{
				id: "gl.shopify-access-token",
				pattern: "shpat_[a-fA-F0-9]{32}",
				flags: "",
				entropy: 2,
				keywords: ["shpat_"],
				allow: []
			},
			{
				id: "gl.shopify-custom-access-token",
				pattern: "shpca_[a-fA-F0-9]{32}",
				flags: "",
				entropy: 2,
				keywords: ["shpca_"],
				allow: []
			},
			{
				id: "gl.shopify-private-app-access-token",
				pattern: "shppa_[a-fA-F0-9]{32}",
				flags: "",
				entropy: 2,
				keywords: ["shppa_"],
				allow: []
			},
			{
				id: "gl.shopify-shared-secret",
				pattern: "shpss_[a-fA-F0-9]{32}",
				flags: "",
				entropy: 2,
				keywords: ["shpss_"],
				allow: []
			},
			{
				id: "gl.sidekiq-secret",
				pattern: "[\\w.-]{0,50}?(?:BUNDLE_ENTERPRISE__CONTRIBSYS__COM|BUNDLE_GEMS__CONTRIBSYS__COM)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-f0-9]{8}:[a-f0-9]{8})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				keywords: ["bundle_enterprise__contribsys__com", "bundle_gems__contribsys__com"],
				allow: []
			},
			{
				id: "gl.sidekiq-sensitive-url",
				pattern: "\\bhttps?://([a-f0-9]{8}:[a-f0-9]{8})@(?:gems.contribsys.com|enterprise.contribsys.com)(?:[\\/|\\#|\\?|:]|$)",
				flags: "i",
				keywords: ["gems.contribsys.com", "enterprise.contribsys.com"],
				allow: []
			},
			{
				id: "gl.slack-app-token",
				pattern: "xapp-\\d-[A-Z0-9]+-\\d+-[a-z0-9]+",
				flags: "i",
				entropy: 2,
				keywords: ["xapp"],
				allow: []
			},
			{
				id: "gl.slack-bot-token",
				pattern: "xoxb-[0-9]{10,13}-[0-9]{10,13}[a-zA-Z0-9-]*",
				flags: "",
				entropy: 3,
				keywords: ["xoxb"],
				allow: []
			},
			{
				id: "gl.slack-config-access-token",
				pattern: "xoxe.xox[bp]-\\d-[A-Z0-9]{163,166}",
				flags: "i",
				entropy: 2,
				keywords: ["xoxe.xoxb-", "xoxe.xoxp-"],
				allow: []
			},
			{
				id: "gl.slack-config-refresh-token",
				pattern: "xoxe-\\d-[A-Z0-9]{146}",
				flags: "i",
				entropy: 2,
				keywords: ["xoxe-"],
				allow: []
			},
			{
				id: "gl.slack-legacy-bot-token",
				pattern: "xoxb-[0-9]{8,14}-[a-zA-Z0-9]{18,26}",
				flags: "",
				entropy: 2,
				keywords: ["xoxb"],
				allow: []
			},
			{
				id: "gl.slack-legacy-token",
				pattern: "xox[os]-\\d+-\\d+-\\d+-[a-fA-F\\d]+",
				flags: "",
				entropy: 2,
				keywords: ["xoxo", "xoxs"],
				allow: []
			},
			{
				id: "gl.slack-legacy-workspace-token",
				pattern: "xox[ar]-(?:\\d-)?[0-9a-zA-Z]{8,48}",
				flags: "",
				entropy: 2,
				keywords: ["xoxa", "xoxr"],
				allow: []
			},
			{
				id: "gl.slack-user-token",
				pattern: "xox[pe](?:-[0-9]{10,13}){3}-[a-zA-Z0-9-]{28,34}",
				flags: "",
				entropy: 2,
				keywords: ["xoxp-", "xoxe-"],
				allow: []
			},
			{
				id: "gl.slack-webhook-url",
				pattern: "(?:https?://)?hooks.slack.com/(?:services|workflows|triggers)/[A-Za-z0-9+/]{43,56}",
				flags: "",
				keywords: ["hooks.slack.com"],
				allow: []
			},
			{
				id: "gl.snyk-api-token",
				pattern: "[\\w.-]{0,50}?(?:snyk[_.-]?(?:(?:api|oauth)[_.-]?)?(?:key|token))(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				keywords: ["snyk"],
				allow: []
			},
			{
				id: "gl.sonar-api-token",
				pattern: "[\\w.-]{0,50}?(?:sonar[_.-]?(login|token))(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}((?:squ_|sqp_|sqa_)?[a-z0-9=_\\-]{40})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				group: 2,
				keywords: ["sonar"],
				allow: []
			},
			{
				id: "gl.sourcegraph-access-token",
				pattern: "\\b(\\b(sgp_(?:[a-fA-F0-9]{16}|local)_[a-fA-F0-9]{40}|sgp_[a-fA-F0-9]{40}|[a-fA-F0-9]{40})\\b)(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				entropy: 3,
				keywords: ["sgp_", "sourcegraph"],
				allow: []
			},
			{
				id: "gl.square-access-token",
				pattern: "\\b((?:EAAA|sq0atp-)[\\w-]{22,60})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "",
				entropy: 2,
				keywords: ["sq0atp-", "eaaa"],
				allow: []
			},
			{
				id: "gl.squarespace-access-token",
				pattern: "[\\w.-]{0,50}?(?:squarespace)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				keywords: ["squarespace"],
				allow: []
			},
			{
				id: "gl.stripe-access-token",
				pattern: "\\b((?:sk|rk)_(?:test|live|prod)_[a-zA-Z0-9]{10,99})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "",
				entropy: 2,
				keywords: [
					"sk_test",
					"sk_live",
					"sk_prod",
					"rk_test",
					"rk_live",
					"rk_prod"
				],
				allow: []
			},
			{
				id: "gl.sumologic-access-id",
				pattern: "[\\w.-]{0,50}?(?:[\\w.-]{0,50}?(?:(?:[Ss]umo|SUMO))(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3})(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}(su[a-zA-Z0-9]{12})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				entropy: 3,
				keywords: ["sumo"],
				allow: []
			},
			{
				id: "gl.sumologic-access-token",
				pattern: "[\\w.-]{0,50}?(?:(?:[Ss]umo|SUMO))(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9]{64})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				entropy: 3,
				keywords: ["sumo"],
				allow: []
			},
			{
				id: "gl.telegram-bot-api-token",
				pattern: "[\\w.-]{0,50}?(?:telegr)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([0-9]{5,16}:(?:A)[a-z0-9_\\-]{34})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				keywords: ["telegr"],
				allow: []
			},
			{
				id: "gl.travisci-access-token",
				pattern: "[\\w.-]{0,50}?(?:travis)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9]{22})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				keywords: ["travis"],
				allow: []
			},
			{
				id: "gl.twilio-api-key",
				pattern: "SK[0-9a-fA-F]{32}",
				flags: "",
				entropy: 3,
				keywords: ["sk"],
				allow: []
			},
			{
				id: "gl.twitch-api-token",
				pattern: "[\\w.-]{0,50}?(?:twitch)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9]{30})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				keywords: ["twitch"],
				allow: []
			},
			{
				id: "gl.twitter-access-secret",
				pattern: "[\\w.-]{0,50}?(?:twitter)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9]{45})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				keywords: ["twitter"],
				allow: []
			},
			{
				id: "gl.twitter-access-token",
				pattern: "[\\w.-]{0,50}?(?:twitter)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([0-9]{15,25}-[a-zA-Z0-9]{20,40})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				keywords: ["twitter"],
				allow: []
			},
			{
				id: "gl.twitter-api-key",
				pattern: "[\\w.-]{0,50}?(?:twitter)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9]{25})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				keywords: ["twitter"],
				allow: []
			},
			{
				id: "gl.twitter-api-secret",
				pattern: "[\\w.-]{0,50}?(?:twitter)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9]{50})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				keywords: ["twitter"],
				allow: []
			},
			{
				id: "gl.twitter-bearer-token",
				pattern: "[\\w.-]{0,50}?(?:twitter)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}(A{22}[a-zA-Z0-9%]{80,100})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				keywords: ["twitter"],
				allow: []
			},
			{
				id: "gl.typeform-api-token",
				pattern: "[\\w.-]{0,50}?(?:typeform)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}(tfp_[a-z0-9\\-_\\.=]{59})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				keywords: ["tfp_"],
				allow: []
			},
			{
				id: "gl.vault-batch-token",
				pattern: "\\b(hvb\\.[\\w-]{138,300})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "",
				entropy: 4,
				keywords: ["hvb."],
				allow: []
			},
			{
				id: "gl.vault-service-token",
				pattern: "\\b((?:hvs\\.[\\w-]{90,120}|s\\.(?:[a-z0-9]{24})))(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				entropy: 3.5,
				keywords: ["hvs.", "s."],
				allow: ["s\\.[A-Za-z]{24}"]
			},
			{
				id: "gl.yandex-access-token",
				pattern: "[\\w.-]{0,50}?(?:yandex)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}(t1\\.[A-Z0-9a-z_-]+[=]{0,2}\\.[A-Z0-9a-z_-]{86}[=]{0,2})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				keywords: ["yandex"],
				allow: []
			},
			{
				id: "gl.yandex-api-key",
				pattern: "[\\w.-]{0,50}?(?:yandex)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}(AQVN[A-Za-z0-9_\\-]{35,38})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				keywords: ["yandex"],
				allow: []
			},
			{
				id: "gl.yandex-aws-access-token",
				pattern: "[\\w.-]{0,50}?(?:yandex)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}(YC[a-zA-Z0-9_\\-]{38})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				keywords: ["yandex"],
				allow: []
			},
			{
				id: "gl.zendesk-secret-key",
				pattern: "[\\w.-]{0,50}?(?:zendesk)(?:[ \\t\\w.-]{0,20})[\\s'\"]{0,3}(?:=|>|:{1,3}=|\\|\\||:|=>|\\?=|,)[\\x60'\"\\s=]{0,5}([a-z0-9]{40})(?:[\\x60'\"\\s;]|\\\\[nr]|$)",
				flags: "i",
				keywords: ["zendesk"],
				allow: []
			}
		];
		// src/client/detector/fingerprint.ts
		/**
		* A stable, non-reversible fingerprint of one text.
		*
		* Two 32-bit FNV-1a lanes with different offsets, hex-joined: 64 bits of
		* collision space is plenty for "is this the same draft" inside one session,
		* and the value cannot be walked back to the text it came from.
		*
		* Both halves compute it: the host over the text it sees at a seam, the client
		* over the redacted draft it just produced. The two never coincide — a
		* redacted draft contains only placeholders — so this is a correlation aid,
		* not a join key.
		*/
		function textFingerprint(text) {
			let a = 2166136261;
			let b = 16777619;
			for (let i = 0; i < text.length; i += 1) {
				const code = text.charCodeAt(i);
				a ^= code;
				a = Math.imul(a, 16777619);
				b ^= code + i;
				b = Math.imul(b, 2166136261);
			}
			return (a >>> 0).toString(16).padStart(8, "0") + (b >>> 0).toString(16).padStart(8, "0");
		}
		// src/client/detector/gitleaks.ts
		/**
		* Adapter from the generated gitleaks rule table to this plugin's `Rule` shape.
		*
		* gitleaks patterns are built for whole-file scanning: many of them embed a
		* context window (`[\w.-]{0,50}?(?:stripe)…`) and capture the secret in a
		* group. Two consequences for a composer draft:
		*
		*  - The capture group is the value worth redacting, so it becomes the hit.
		*  - gitleaks' `keywords` list is a scanning-speed hint: the vendor word is
		*    already inside the pattern's context window, so requiring it up front
		*    never changes the result, only the work done. The engine uses it as a
		*    gate over the lowercased draft.
		*
		* Entropy and allowlist checks are applied to the captured value, matching
		* gitleaks' intent.
		*/
		/** Shannon entropy in bits per character (same measure the engine uses). */
		function entropy(value) {
			const counts = /* @__PURE__ */ new Map();
			for (const ch of value) counts.set(ch, (counts.get(ch) ?? 0) + 1);
			let bits = 0;
			for (const count of counts.values()) {
				const p = count / value.length;
				bits -= p * Math.log2(p);
			}
			return bits;
		}
		const compiled = /* @__PURE__ */ new Map();
		/** One compiled RegExp per rule, reused across scans. */
		function regexOf(rule) {
			const key = rule.id;
			const cached = compiled.get(key);
			if (cached !== void 0) return cached;
			let regex;
			try {
				regex = new RegExp(rule.pattern, `${rule.flags}g`);
			} catch {
				compiled.set(key, null);
				return null;
			}
			compiled.set(key, regex);
			return regex;
		}
		/**
		* Rules whose only capture group wraps the whole secret (gitleaks' authoring
		* convention) report that group; rules with several groups keep the whole
		* match, since the extra groups are usually fragments of the match, not the
		* secret (e.g. the Microsoft Teams webhook's UUID segments).
		*/
		function groupOf(rule) {
			if (rule.group !== void 0) return rule.group;
			return countCaptures(rule.pattern) === 1 ? 1 : void 0;
		}
		function countCaptures(pattern) {
			let count = 0;
			let inClass = false;
			for (let i = 0; i < pattern.length; i += 1) {
				const ch = pattern.charAt(i);
				if (ch === "\\") {
					i += 1;
					continue;
				}
				if (inClass) {
					if (ch === "]") inClass = false;
					continue;
				}
				if (ch === "[") {
					inClass = true;
					continue;
				}
				if (ch === "(") {
					if (pattern.charAt(i + 1) !== "?" || pattern.charAt(i + 2) === "<") count += 1;
				}
			}
			return count;
		}
		/** A bare hex digest is a hash, never a credential, whatever a rule may say. */
		const HEX_DIGEST = /^[0-9a-f]{32}$|^[0-9a-f]{40}$|^[0-9a-f]{56}$|^[0-9a-f]{64}$/i;
		/** Generic heuristics that lean on a key-like word alone are medium, not high. */
		const GENERIC_RULES = /* @__PURE__ */ new Set(["gl.generic-api-key"]);
		const allowCache = /* @__PURE__ */ new Map();
		/**
		* Splits an allowlist into regexes and `hash:` fingerprints.
		*
		* The generated table stores literal example keys as `hash:<fnv>` so neither
		* the source nor the bundle contains a credential-shaped string (GitHub's
		* secret scanning flags those on every push, and the bundler would fold any
		* split literal back together). Comparing a fingerprint keeps the exclusion
		* exact without keeping the key.
		*/
		function allowsOf(rule) {
			const cached = allowCache.get(rule.id);
			if (cached !== void 0) return cached;
			const regexes = [];
			const hashes = [];
			for (const source of rule.allow) {
				if (source.startsWith("hash:")) {
					hashes.push(source.slice(5));
					continue;
				}
				try {
					regexes.push(new RegExp(source));
				} catch {}
			}
			const entry = {
				regexes,
				hashes
			};
			allowCache.set(rule.id, entry);
			return entry;
		}
		/**
		* gitleaks rules as plugin rules. Every one is classified `apikey` (they are
		* credential signatures by construction) with high confidence, because a
		* vendor-prefixed key pattern is far more specific than a generic assignment.
		*/
		/** `gl.stripe-access-token` → `Stripe access token`. */
		function humanLabel(id) {
			const rest = id.replace(/^gl\./, "");
			const words = rest.split("-").filter((part) => part.length > 0);
			const vendor = words[0] ?? rest;
			const vendorLabel = vendor.charAt(0).toUpperCase() + vendor.slice(1);
			return words.length === 1 ? vendorLabel : `${vendorLabel} ${words.slice(1).join(" ")}`;
		}
		const GITLEAKS_AS_RULES = GITLEAKS_RULES.map((rule) => {
			const adapter = {
				id: rule.id,
				label: humanLabel(rule.id),
				category: "apikey",
				confidence: GENERIC_RULES.has(rule.id) ? "medium" : "high",
				defaultChecked: true,
				trim: true,
				get pattern() {
					return regexOf(rule) ?? /$^/g;
				},
				exclude: (value) => {
					if (HEX_DIGEST.test(value)) return true;
					if (rule.entropy !== void 0 && entropy(value) < rule.entropy) return true;
					const allow = allowsOf(rule);
					if (allow.hashes.length > 0 && allow.hashes.includes(textFingerprint(value))) return true;
					return allow.regexes.some((regex) => regex.test(value));
				}
			};
			const group = groupOf(rule);
			if (group !== void 0) adapter.group = group;
			if (rule.keywords.length > 0) adapter.keywords = rule.keywords.map((keyword) => keyword.toLowerCase());
			return adapter;
		});
		// src/client/detector/rules/data.ts
		/**
		* Reference data the rules lean on: code sets, allowlists and small
		* classification helpers. Kept apart from the rule definitions so the rules
		* file reads as a table and this file as the tables it references.
		*/
		/** GB/T 2260 现用省级行政区划代码前两位。 */
		const CN_PROVINCE_CODES = /* @__PURE__ */ new Set([
			"11",
			"12",
			"13",
			"14",
			"15",
			"21",
			"22",
			"23",
			"31",
			"32",
			"33",
			"34",
			"35",
			"36",
			"37",
			"41",
			"42",
			"43",
			"44",
			"45",
			"46",
			"50",
			"51",
			"52",
			"53",
			"54",
			"61",
			"62",
			"63",
			"64",
			"65",
			"71",
			"81",
			"82",
			"91"
		]);
		/**
		* Mainland area codes (3- and 4-digit) a landline number can start with.
		* A code outside this set is far more likely an order number than a phone.
		*/
		const CN_AREA_CODES = /* @__PURE__ */ new Set([
			"010",
			"020",
			"021",
			"022",
			"023",
			"024",
			"025",
			"027",
			"028",
			"029",
			"0311",
			"0312",
			"0313",
			"0314",
			"0315",
			"0316",
			"0317",
			"0318",
			"0319",
			"0335",
			"0349",
			"0351",
			"0352",
			"0353",
			"0354",
			"0355",
			"0356",
			"0357",
			"0358",
			"0359",
			"0370",
			"0371",
			"0372",
			"0373",
			"0374",
			"0375",
			"0376",
			"0377",
			"0379",
			"0391",
			"0392",
			"0393",
			"0394",
			"0395",
			"0396",
			"0398",
			"0410",
			"0411",
			"0412",
			"0413",
			"0414",
			"0415",
			"0416",
			"0417",
			"0418",
			"0419",
			"0421",
			"0427",
			"0429",
			"0431",
			"0432",
			"0433",
			"0434",
			"0435",
			"0436",
			"0437",
			"0438",
			"0439",
			"0451",
			"0452",
			"0453",
			"0454",
			"0455",
			"0456",
			"0457",
			"0458",
			"0459",
			"0464",
			"0467",
			"0468",
			"0469",
			"0470",
			"0471",
			"0472",
			"0473",
			"0474",
			"0475",
			"0476",
			"0477",
			"0478",
			"0479",
			"0482",
			"0483",
			"0510",
			"0511",
			"0512",
			"0513",
			"0514",
			"0515",
			"0516",
			"0517",
			"0518",
			"0519",
			"0523",
			"0527",
			"0530",
			"0531",
			"0532",
			"0533",
			"0534",
			"0535",
			"0536",
			"0537",
			"0538",
			"0539",
			"0543",
			"0546",
			"0550",
			"0551",
			"0552",
			"0553",
			"0554",
			"0555",
			"0556",
			"0557",
			"0558",
			"0559",
			"0561",
			"0562",
			"0563",
			"0564",
			"0565",
			"0566",
			"0570",
			"0571",
			"0572",
			"0573",
			"0574",
			"0575",
			"0576",
			"0577",
			"0578",
			"0579",
			"0580",
			"0591",
			"0592",
			"0593",
			"0594",
			"0595",
			"0596",
			"0597",
			"0598",
			"0599",
			"0701",
			"0710",
			"0711",
			"0712",
			"0713",
			"0714",
			"0715",
			"0716",
			"0717",
			"0718",
			"0719",
			"0722",
			"0724",
			"0728",
			"0730",
			"0731",
			"0732",
			"0733",
			"0734",
			"0735",
			"0736",
			"0737",
			"0738",
			"0739",
			"0743",
			"0744",
			"0745",
			"0746",
			"0750",
			"0751",
			"0752",
			"0753",
			"0754",
			"0755",
			"0756",
			"0757",
			"0758",
			"0759",
			"0760",
			"0762",
			"0763",
			"0766",
			"0768",
			"0769",
			"0770",
			"0771",
			"0772",
			"0773",
			"0774",
			"0775",
			"0776",
			"0777",
			"0778",
			"0779",
			"0790",
			"0791",
			"0792",
			"0793",
			"0794",
			"0795",
			"0796",
			"0797",
			"0798",
			"0799",
			"0810",
			"0812",
			"0813",
			"0814",
			"0816",
			"0817",
			"0818",
			"0825",
			"0826",
			"0827",
			"0830",
			"0831",
			"0832",
			"0833",
			"0834",
			"0835",
			"0836",
			"0837",
			"0838",
			"0839",
			"0851",
			"0852",
			"0853",
			"0854",
			"0855",
			"0856",
			"0857",
			"0858",
			"0859",
			"0870",
			"0871",
			"0872",
			"0873",
			"0874",
			"0875",
			"0876",
			"0877",
			"0878",
			"0879",
			"0881",
			"0883",
			"0886",
			"0887",
			"0888",
			"0890",
			"0891",
			"0892",
			"0893",
			"0894",
			"0895",
			"0896",
			"0897",
			"0898",
			"0899",
			"0901",
			"0902",
			"0903",
			"0906",
			"0908",
			"0909",
			"0910",
			"0911",
			"0912",
			"0913",
			"0914",
			"0915",
			"0916",
			"0917",
			"0919",
			"0930",
			"0931",
			"0932",
			"0933",
			"0934",
			"0935",
			"0936",
			"0937",
			"0938",
			"0939",
			"0941",
			"0943",
			"0951",
			"0952",
			"0953",
			"0954",
			"0955",
			"0970",
			"0971",
			"0972",
			"0973",
			"0974",
			"0975",
			"0976",
			"0977",
			"0979",
			"0981",
			"0982",
			"0983"
		]);
		/** RFC1918 / link-local / CGNAT addresses are context, not secrets. */
		function isPrivateIPv4(value) {
			const [a, b] = value.split(".").map(Number);
			if (a === 10) return true;
			if (a === 172 && b >= 16 && b <= 31) return true;
			if (a === 192 && b === 168) return true;
			if (a === 100 && b >= 64 && b <= 127) return true;
			return false;
		}
		/**
		* Documentation and example domains (RFC 2606, RFC 6761, and the `.tld`
		* placeholders format guides use). Mail sent here never leaves the machine,
		* so flagging it only teaches users to distrust the bar.
		*/
		const PLACEHOLDER_DOMAINS = /* @__PURE__ */ new Set([
			"example.com",
			"example.org",
			"example.net",
			"example.cn",
			"test.com",
			"test.cn",
			"invalid",
			"localhost",
			"local"
		]);
		/** Whether an email domain is a documentation placeholder. */
		function isPlaceholderEmailDomain(domain) {
			return PLACEHOLDER_DOMAINS.has(domain.toLowerCase());
		}
		/** Local parts that only appear in templates, examples and tooling. */
		const PLACEHOLDER_LOCALS = /* @__PURE__ */ new Set([
			"noreply",
			"no-reply",
			"user",
			"your",
			"test",
			"foo",
			"a",
			"me"
		]);
		/** Whether an email local part is a template placeholder. */
		function isPlaceholderEmailLocal(local) {
			return PLACEHOLDER_LOCALS.has(local.toLowerCase());
		}
		/** Git hosting domains: `git@github.com` is an SSH address, not a mailbox. */
		const SCM_DOMAINS = /* @__PURE__ */ new Set([
			"github.com",
			"gitlab.com",
			"bitbucket.org",
			"gitee.com"
		]);
		/** Whether this looks like an SSH/SCM address rather than a mailbox. */
		function isScmAddress(local, domain) {
			if (!SCM_DOMAINS.has(domain.toLowerCase())) return false;
			return /^(?:git|ssh|hg|svn|root|deploy|bot)$/i.test(local);
		}
		/**
		* Values that look like a secret but are placeholders: template variables,
		* angle-bracket hints, redaction stars, pure numbers, and the word "your"
		* or "example" used as a prefix/suffix.
		*/
		function isPlaceholderSecret(value) {
			if (value.length === 0) return false;
			if (/\$\{|^<|\*{3,}|^x{4,}$/i.test(value)) return true;
			if (/^\d+$/.test(value)) return true;
			if (/^(?:null|none|undefined|true|false)$/i.test(value)) return true;
			return /(?:^|[-_])your(?:[-_]|$)|(?:^|[-_])placeholder(?:[-_]|$)|(?:^|[-_])example(?:[-_]|$)/i.test(value);
		}
		/** Shannon entropy in bits per character. */
		function shannonEntropy$1(value) {
			if (value.length === 0) return 0;
			const counts = /* @__PURE__ */ new Map();
			for (const ch of value) counts.set(ch, (counts.get(ch) ?? 0) + 1);
			let bits = 0;
			for (const count of counts.values()) {
				const p = count / value.length;
				bits -= p * Math.log2(p);
			}
			return bits;
		}
		/**
		* A credential body has to look like one: gitleaks gates its key patterns on
		* entropy for exactly this reason. `sk-aaaaaaaa…` and `ghp_0000…` match the
		* shape but carry no information, so they are padding in a test fixture or a
		* redacted log line, not a secret. 2.5 bits/char is well below a real random
		* key (~4–5) and well above a repeated or sequential run (~0–1).
		*/
		function looksLikeCredentialBody(value) {
			const body = value.replace(/^(?:sk|pk|rk|gh[pousr]|github_pat|xox[abprs]|AIza|AKIA|LTAI|AKID|npm|dop_v1|glpat)[-_]?/i, "");
			if (body.length < 8) return true;
			if (/^(.)\1+$/.test(body)) return false;
			if (/^(.{1,4})\1+$/.test(body)) return false;
			if (isSteppingSequence(body)) return false;
			return shannonEntropy$1(body) >= 2.5;
		}
		/**
		* Whether the body is a simple progression: one that steps by a constant
		* delta, or one that cycles through a short run (`0123456789012…`). A real
		* key is not a counter and not a repeated cycle.
		*/
		function isSteppingSequence(body) {
			if (body.length < 6) return false;
			const deltas = /* @__PURE__ */ new Set();
			for (let i = 1; i < body.length; i += 1) deltas.add(((body.charCodeAt(i) - body.charCodeAt(i - 1)) % 256 + 256) % 256);
			if (deltas.size <= 2) return true;
			for (let period = 1; period <= Math.min(8, body.length / 2); period += 1) if (body.slice(0, period).repeat(Math.ceil(body.length / period)).slice(0, body.length) === body) return true;
			return false;
		}
		// src/client/detector/rules/credentials.ts
		const CREDENTIAL_RULES = [
			{
				id: "key.openai",
				reason: "prefix",
				label: "OpenAI 密钥",
				category: "apikey",
				confidence: "high",
				defaultChecked: true,
				pattern: /(?<![0-9A-Za-z])sk-[A-Za-z0-9_-]{20,}/g,
				exclude: (value) => /^sk-(?:x{4,}|test|your|example|ant-|or-|proj-|svcacct-|admin-)/i.test(value) || !looksLikeCredentialBody(value)
			},
			{
				id: "key.github",
				reason: "prefix",
				label: "GitHub 令牌",
				category: "apikey",
				confidence: "high",
				defaultChecked: true,
				pattern: /(?<![0-9A-Za-z])(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{40,})/g,
				exclude: (value) => !looksLikeCredentialBody(value)
			},
			{
				id: "key.aws",
				reason: "prefix",
				label: "AWS 密钥",
				category: "apikey",
				confidence: "high",
				defaultChecked: true,
				pattern: /(?<![0-9A-Za-z])(?:AKIA[0-9A-Z]{16}|aws_secret_access_key[ \t]*[:=][ \t]*['"]?([A-Za-z0-9/+=]{16,}))/g,
				group: 1,
				exclude: isPlaceholderSecret
			},
			{
				id: "key.slackgoogle",
				reason: "prefix",
				label: "Slack/Google 密钥",
				category: "apikey",
				confidence: "high",
				defaultChecked: true,
				pattern: /(?<![0-9A-Za-z])(?:xox[abprs]-[A-Za-z0-9-]{10,}|AIza[0-9A-Za-z_-]{35})/g
			},
			{
				id: "key.aliyun",
				reason: "prefix",
				label: "阿里云 AccessKey",
				category: "apikey",
				confidence: "high",
				defaultChecked: true,
				pattern: /(?<![0-9A-Za-z])LTAI[A-Za-z0-9]{12,20}(?![0-9A-Za-z])/g
			},
			{
				id: "key.tencent",
				reason: "prefix",
				label: "腾讯云 SecretId",
				category: "apikey",
				confidence: "high",
				defaultChecked: true,
				pattern: /(?<![0-9A-Za-z])AKID[A-Za-z0-9]{13,32}(?![0-9A-Za-z])/g
			},
			{
				id: "key.huawei",
				reason: "prefix",
				label: "华为云密钥",
				category: "apikey",
				confidence: "medium",
				defaultChecked: true,
				pattern: /(?<![0-9A-Za-z])[A-Z0-9]{20}(?![0-9A-Za-z])(?=.*(?:huawei|hwclouds|华为云))/gi
			},
			{
				id: "key.azure-storage",
				reason: "prefix",
				label: "Azure 存储密钥",
				category: "apikey",
				confidence: "high",
				defaultChecked: true,
				pattern: /AccountKey=([A-Za-z0-9+/]{40,}={0,2})/g,
				group: 1
			},
			{
				id: "key.digitalocean",
				reason: "prefix",
				label: "DigitalOcean 令牌",
				category: "apikey",
				confidence: "high",
				defaultChecked: true,
				pattern: /(?<![0-9A-Za-z])dop_v1_[a-f0-9]{64}(?![0-9A-Za-z])/g
			},
			{
				id: "key.npm",
				reason: "prefix",
				label: "npm 令牌",
				category: "apikey",
				confidence: "high",
				defaultChecked: true,
				pattern: /(?<![0-9A-Za-z])npm_[A-Za-z0-9]{36}(?![0-9A-Za-z])/g
			},
			{
				id: "jwt",
				reason: "prefix",
				label: "JWT 令牌",
				category: "apikey",
				confidence: "high",
				defaultChecked: true,
				pattern: /eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}/g
			},
			{
				id: "bearer",
				label: "Bearer 令牌",
				category: "apikey",
				confidence: "medium",
				defaultChecked: true,
				pattern: /bearer\s+[A-Za-z0-9._~+/-]{20,}={0,2}/gi
			},
			{
				id: "pem",
				reason: "shape",
				label: "私钥文件",
				category: "pem",
				confidence: "high",
				defaultChecked: true,
				pattern: /-----BEGIN [A-Z0-9 ]*PRIVATE KEY-----[\s\S]*?-----END [A-Z0-9 ]*PRIVATE KEY-----/g
			},
			{
				id: "assign",
				label: "密钥赋值",
				category: "secret",
				confidence: "medium",
				defaultChecked: true,
				pattern: /(?:api[_-]?key|apikey|secret|token|password|passwd|pwd|access[_-]?key|client[_-]?secret|private[_-]?key|auth[_-]?token|session[_-]?key)\s*[:=]\s*['"]?([^\s'"`]{6,})/gi,
				group: 1,
				exclude: isPlaceholderSecret
			},
			{
				id: "assign.cn",
				label: "中文密钥赋值",
				category: "secret",
				confidence: "medium",
				defaultChecked: true,
				pattern: /(?:密码|口令|密钥|秘钥|令牌|私钥|访问密钥|账号|帐号|卡号|验证码|身份证号?)\s*[:：=]\s*['"]?([^\s'"`，。；,;]{4,})/g,
				group: 1,
				exclude: (value) => /^[*x]{3,}$|^<|^\$\{/.test(value)
			}
		];
		// src/client/detector/checksum.ts
		const CN_ID_WEIGHTS = [
			7,
			9,
			10,
			5,
			8,
			4,
			2,
			1,
			6,
			3,
			7,
			9,
			10,
			5,
			8,
			4,
			2
		];
		const CN_ID_CHECK = "10X98765432";
		function luhnValid(digits) {
			if (!/^\d+$/.test(digits)) return false;
			let sum = 0;
			let doubled = false;
			for (let i = digits.length - 1; i >= 0; i--) {
				let d = digits.charCodeAt(i) - 48;
				if (doubled) {
					d *= 2;
					if (d > 9) d -= 9;
				}
				sum += d;
				doubled = !doubled;
			}
			return sum % 10 === 0;
		}
		function cnIdChecksumChar(digits17) {
			let sum = 0;
			for (const [i, w] of CN_ID_WEIGHTS.entries()) sum += Number(digits17.charAt(i)) * w;
			return CN_ID_CHECK.charAt(sum % 11);
		}
		function cnIdChecksumOk(value) {
			if (!/^\d{17}[\dXx]$/.test(value)) return false;
			return cnIdChecksumChar(value.slice(0, 17)) === value.charAt(17).toUpperCase();
		}
		function cnIdBirthDateOk(value, now = /* @__PURE__ */ new Date()) {
			const s = value.slice(6, 14);
			if (!/^\d{8}$/.test(s)) return false;
			const year = Number(s.slice(0, 4));
			const month = Number(s.slice(4, 6));
			const day = Number(s.slice(6, 8));
			if (year < 1900) return false;
			if (month < 1 || month > 12) return false;
			const date = new Date(year, month - 1, day);
			if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return false;
			return date.getTime() <= now.getTime();
		}
		const CN_ID_AREA_CODES = CN_PROVINCE_CODES;
		function cnIdAreaOk(value) {
			return CN_ID_AREA_CODES.has(value.slice(0, 2));
		}
		/**
		* 15-digit legacy ID cards carry a two-digit year (`YYMMDD` in positions 6–11).
		* The century is inferred the way the standard does: 19xx for cards issued
		* before the 18-digit switch, so a `YY` of 00–30 reads as 20xx only when that
		* date is not in the future.
		* @param value - the 15-digit candidate.
		* @param now - reference date for the future check.
		* @returns whether the embedded birth date is real and not in the future.
		*/
		function cnOldIdBirthDateOk(value, now = /* @__PURE__ */ new Date()) {
			if (!/^\d{15}$/.test(value)) return false;
			const yy = Number(value.slice(6, 8));
			const month = Number(value.slice(8, 10));
			const day = Number(value.slice(10, 12));
			if (month < 1 || month > 12) return false;
			const candidates = [1900 + yy, 2e3 + yy];
			for (const year of candidates) {
				const date = new Date(year, month - 1, day);
				if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) continue;
				if (date.getTime() <= now.getTime()) return true;
			}
			return false;
		}
		/**
		* Hong Kong ID: one or two letters, six digits, and a check digit that may be
		* wrapped in parentheses. Weights 9..2 over the letter values and digits.
		* @param value - candidate such as `A123456(3)` or `AB987654(1)`.
		* @returns whether the check digit matches.
		*/
		function hkIdChecksumOk(value) {
			const match = /^([A-Z]{1,2})(\d{6})\(?(\d|A)\)?$/i.exec(value.trim());
			if (match === null) return false;
			const letters = match[1].toUpperCase();
			const digits = match[2];
			const check = match[3].toUpperCase();
			let sum = 0;
			let weight = 9;
			for (const ch of letters) {
				sum += (ch.charCodeAt(0) - 55) * weight;
				weight -= 1;
			}
			for (const ch of digits) {
				sum += Number(ch) * weight;
				weight -= 1;
			}
			const remainder = sum % 11;
			return check === (remainder === 0 ? "0" : remainder === 1 ? "A" : String(11 - remainder));
		}
		/**
		* Taiwan ID: one letter, a sex digit (1 or 2), eight digits. The letter maps to
		* a two-digit code and the whole thing is checked modulo 10.
		* @param value - candidate such as `A123456789`.
		* @returns whether the check digit matches.
		*/
		function twIdChecksumOk(value) {
			const match = /^([A-Z])([12])(\d{8})$/i.exec(value.trim());
			if (match === null) return false;
			const index = "ABCDEFGHJKLMNPQRSTUVXYWZIO".indexOf(match[1].toUpperCase());
			if (index < 0) return false;
			const code = index + 10;
			let sum = Math.floor(code / 10) + code % 10 * 9;
			const rest = match[2] + match[3];
			for (let i = 0; i < 9; i += 1) sum += Number(rest.charAt(i)) * (8 - i);
			return (sum + Number(rest.charAt(8))) % 10 === 0;
		}
		/** GB 32100-2015 charset (no I, O, Z, S, V). */
		const USCC_CHARSET = "0123456789ABCDEFGHJKLMNPQRTUWXY";
		const USCC_WEIGHTS = [
			1,
			3,
			9,
			27,
			19,
			26,
			16,
			17,
			20,
			29,
			25,
			13,
			8,
			24,
			10,
			30,
			28
		];
		/**
		* Unified social credit code (统一社会信用代码): 18 chars, GB 32100-2015
		* checksum. Department codes are not verified — the checksum alone already
		* makes a random 18-char token a 1-in-31 coincidence.
		* @param value - candidate such as `91350100M000100Y43`.
		* @returns whether the check character matches.
		*/
		function usccChecksumOk(value) {
			if (!/^[0-9A-HJ-NP-RT-Y]{18}$/i.test(value)) return false;
			const chars = value.toUpperCase();
			let sum = 0;
			for (let i = 0; i < 17; i += 1) {
				const index = USCC_CHARSET.indexOf(chars.charAt(i));
				if (index < 0) return false;
				sum += index * USCC_WEIGHTS[i];
			}
			const expected = USCC_CHARSET.charAt((31 - sum % 31) % 31);
			return chars.charAt(17) === expected;
		}
		// src/client/detector/rules/financial.ts
		/**
		* 金融标识：银行卡、IBAN、加密货币地址。
		*
		* 银行卡靠 Luhn 自证；IBAN 靠 mod-97；加密货币地址靠固定前缀与长度。
		* 三类都是"要么完全匹配、要么完全不匹配"，不需要额外的上下文判断。
		*/
		const FINANCIAL_RULES = [
			{
				id: "bank.cn",
				label: "银行卡",
				category: "bankcard",
				confidence: "medium",
				defaultChecked: true,
				pattern: /(?<![0-9A-Za-z])[2-6]\d{12,18}(?![0-9A-Za-z])/g,
				validate: luhnValid
			},
			{
				id: "bank.iban",
				label: "IBAN",
				category: "bankcard",
				confidence: "high",
				defaultChecked: true,
				pattern: /(?<![0-9A-Za-z])[A-Z]{2}\d{2}(?:[ ]?[A-Z0-9]{4}){2,7}(?:[ ]?[A-Z0-9]{1,4})?(?![0-9A-Za-z])/g,
				validate: ibanChecksumOk
			},
			{
				id: "crypto.btc",
				reason: "shape",
				label: "比特币地址",
				category: "crypto",
				confidence: "medium",
				defaultChecked: false,
				pattern: /(?<![0-9A-Za-z])(?:bc1[a-z0-9]{25,62}|[13][a-km-zA-HJ-NP-Z1-9]{25,34})(?![0-9A-Za-z])/g,
				validate: (value) => !/^\d+$/.test(value)
			},
			{
				id: "crypto.eth",
				reason: "shape",
				label: "以太坊地址",
				category: "crypto",
				confidence: "medium",
				defaultChecked: false,
				pattern: /(?<![0-9A-Za-z])0x[0-9a-fA-F]{40}(?![0-9A-Za-z])/g
			},
			{
				id: "crypto.mnemonic",
				reason: "shape",
				label: "助记词",
				category: "secret",
				confidence: "high",
				defaultChecked: true,
				pattern: /(?:助记词|助记短语|mnemonic|seed phrase|recovery phrase)\s*[:：=]?\s*((?:[a-z]{3,8}[ \t]+){11,23}[a-z]{3,8})/gi,
				group: 1
			}
		];
		/**
		* IBAN mod-97 check (ISO 13616): move the first four characters to the end,
		* map letters to 10–35, and the whole number must be ≡ 1 (mod 97).
		* @param value - candidate with optional spaces.
		* @returns whether the check digits are valid.
		*/
		function ibanChecksumOk(value) {
			const compact = value.replace(/\s/g, "").toUpperCase();
			if (!/^[A-Z]{2}\d{2}[A-Z0-9]{10,30}$/.test(compact)) return false;
			const rearranged = compact.slice(4) + compact.slice(0, 4);
			let remainder = 0;
			for (const ch of rearranged) {
				const chunk = /[A-Z]/.test(ch) ? String(ch.charCodeAt(0) - 55) : ch;
				for (const digit of chunk) remainder = (remainder * 10 + Number(digit)) % 97;
			}
			return remainder === 1;
		}
		// src/client/detector/rules/international.ts
		const INTERNATIONAL_RULES = [
			{
				id: "phone.e164",
				reason: "shape",
				label: "国际号码",
				category: "phone",
				confidence: "medium",
				defaultChecked: false,
				pattern: /(?<![0-9A-Za-z+])\+(?!86\b)(\d{1,3}(?:[-\s]?\(?\d{1,4}\)?){2,5})(?![0-9A-Za-z])/g,
				validate: (value) => {
					const digits = value.replace(/[^\d]/g, "");
					return digits.length >= 7 && digits.length <= 15;
				}
			},
			{
				id: "phone.us",
				reason: "shape",
				label: "北美号码",
				category: "phone",
				confidence: "medium",
				defaultChecked: false,
				pattern: /(?<![0-9A-Za-z])\(?([2-9]\d{2})\)?[-\s]?([2-9]\d{2})[-\s]?(\d{4})(?![0-9A-Za-z])/g,
				exclude: (value) => /^\(?(?:400|800|888|999)/.test(value)
			},
			{
				id: "phone.uk",
				reason: "shape",
				label: "英国号码",
				category: "phone",
				confidence: "medium",
				defaultChecked: false,
				pattern: /(?<![0-9A-Za-z])0(?:1\d{3}|2\d|3\d{2}|7\d{3}|8\d{3})[-\s]?\d{3,4}[-\s]?\d{4}(?![0-9A-Za-z])/g
			}
		];
		// src/client/detector/rules/network.ts
		const NETWORK_RULES = [
			{
				id: "net.ipv4",
				label: "IPv4 地址",
				reason: "shape",
				category: "network",
				confidence: "medium",
				defaultChecked: true,
				pattern: /(?<![0-9A-Za-z.])(?:\d{1,3}\.){3}\d{1,3}(?![0-9A-Za-z.])/g,
				validate: (value) => value.split(".").every((part) => Number(part) <= 255 && !/^0\d/.test(part)),
				exclude: (value) => /^(?:0\.0\.0\.0|127\.|255\.255\.255\.255|169\.254\.)/.test(value),
				confidenceFor: (value) => isPrivateIPv4(value) ? "low" : "medium"
			},
			{
				id: "net.mac",
				label: "MAC 地址",
				reason: "shape",
				category: "network",
				confidence: "low",
				defaultChecked: false,
				pattern: /(?<![0-9A-Za-z])(?:[0-9A-Fa-f]{2}[:-]){5}[0-9A-Fa-f]{2}(?![0-9A-Za-z])/g
			},
			{
				id: "net.ipv6",
				label: "IPv6 地址",
				reason: "shape",
				category: "network",
				confidence: "low",
				defaultChecked: false,
				pattern: /(?<![0-9A-Za-z:])(?:[0-9A-Fa-f]{1,4}:){2,7}[0-9A-Fa-f]{0,4}(?![0-9A-Za-z:])/g,
				validate: (value) => {
					if (value.replace(/[^:]/g, "").length < 2) return false;
					if (/^(?:\d{1,2}:){2,3}\d{2}$/.test(value) && !/[A-Fa-f]/.test(value)) return false;
					return true;
				},
				exclude: (value) => /^(?:::1|::|fe80:)/i.test(value)
			},
			{
				id: "dsn",
				label: "数据库连接串",
				reason: "context",
				category: "dsn",
				confidence: "high",
				defaultChecked: true,
				pattern: /(?:mongodb(?:\+srv)?|postgres(?:ql)?|mysql|redis|rediss|amqp|amqps|mssql|clickhouse|kafka|cassandra|elasticsearch|memcached|neo4j|influxdb):\/\/[^\s:@/]+(?::[^\s@/]*)?@/gi
			},
			{
				id: "web.url.credentials",
				label: "URL 内嵌密码",
				reason: "context",
				category: "dsn",
				confidence: "high",
				defaultChecked: true,
				pattern: /(?:https?|ftp|ftps|sftp|smtp|smtps|ldap|ldaps|git|svn):\/\/[^\s:@/]+:[^\s@/]+@[^\s]+/gi
			},
			{
				id: "web.url.query-secret",
				label: "URL 查询参数密钥",
				reason: "context",
				category: "dsn",
				confidence: "high",
				defaultChecked: true,
				pattern: /[?&](?:access[_-]?token|token|api[_-]?key|apikey|key|secret|signature|sig|password|passwd|pwd|auth|code)=([^&\s#]{8,})/gi,
				group: 1
			},
			{
				id: "webhook.wecom",
				reason: "prefix",
				label: "企业微信 webhook",
				category: "dsn",
				confidence: "high",
				defaultChecked: true,
				pattern: /https:\/\/qyapi\.weixin\.qq\.com\/cgi-bin\/webhook\/send\?key=[0-9A-Za-z-]{10,}/gi
			},
			{
				id: "webhook.dingtalk",
				reason: "prefix",
				label: "钉钉 webhook",
				category: "dsn",
				confidence: "high",
				defaultChecked: true,
				pattern: /https:\/\/oapi\.dingtalk\.com\/robot\/send\?access_token=[0-9A-Za-z]{20,}(?:&[^\s]*)?/gi
			},
			{
				id: "webhook.feishu",
				reason: "prefix",
				label: "飞书 webhook",
				category: "dsn",
				confidence: "high",
				defaultChecked: true,
				pattern: /https:\/\/open\.(?:feishu\.cn|larksuite\.com)\/open-apis\/bot\/v2\/hook\/[0-9A-Za-z-]{10,}/gi
			},
			{
				id: "webhook.slack",
				reason: "prefix",
				label: "Slack webhook",
				category: "dsn",
				confidence: "high",
				defaultChecked: true,
				pattern: /https:\/\/hooks\.slack\.com\/services\/[A-Z0-9]{8,}\/[A-Z0-9]{8,}\/[A-Za-z0-9]{20,}/g
			}
		];
		// src/client/detector/rules/personal.ts
		/**
		* 个人身份与联系方式：手机、固话、身份证、其它证件、邮箱。
		*
		* 这一族的共同点：命中的是**人的标识**，所以边界规则比模式本身更重要——
		* 前后不能紧邻字母数字，否则订单号、哈希、长编号都会误报；能用校验位的
		* 一律用校验位（身份证 MOD 11-2、港澳台、统一社会信用代码）。
		*/
		const PERSONAL_RULES = [
			{
				id: "phone.cn",
				reason: "shape",
				label: "大陆手机号",
				category: "phone",
				confidence: "high",
				defaultChecked: true,
				pattern: /(?<![0-9A-Za-z])(?:\+?86[-\s]?)?1[3-9]\d(?:[-\s]?\d{4}){2}(?![0-9A-Za-z])/g
			},
			{
				id: "phone.landline",
				reason: "shape",
				label: "大陆固话",
				category: "phone",
				confidence: "medium",
				defaultChecked: true,
				pattern: /(?<![0-9A-Za-z])0\d{2,3}[-\s]?\d{7,8}(?![0-9A-Za-z])/g,
				validate: (value) => {
					const digits = value.replace(/[-\s]/g, "");
					return CN_AREA_CODES.has(digits.slice(0, 3)) || CN_AREA_CODES.has(digits.slice(0, 4));
				}
			},
			{
				id: "id.cn18",
				label: "18 位身份证",
				category: "idcard",
				confidence: "high",
				defaultChecked: true,
				pattern: /(?<![0-9A-Za-z])\d{17}[0-9Xx](?![0-9A-Za-z])/g,
				validate: (value) => cnIdChecksumOk(value) && cnIdBirthDateOk(value),
				confidenceFor: (value) => cnIdAreaOk(value) ? "high" : "medium"
			},
			{
				id: "id.cn15",
				label: "15 位旧身份证",
				category: "idcard",
				confidence: "medium",
				defaultChecked: false,
				pattern: /(?<![0-9A-Za-z])\d{15}(?![0-9A-Za-z])/g,
				validate: (value) => cnOldIdBirthDateOk(value)
			},
			{
				id: "id.hk",
				label: "香港身份证",
				category: "identity",
				confidence: "high",
				defaultChecked: true,
				pattern: /(?<![0-9A-Za-z])[A-Z]{1,2}\d{6}\(?[\dA]\)?(?![0-9A-Za-z])/g,
				validate: hkIdChecksumOk
			},
			{
				id: "id.tw",
				label: "台湾身份证",
				category: "identity",
				confidence: "high",
				defaultChecked: true,
				pattern: /(?<![0-9A-Za-z])[A-Z][12]\d{8}(?![0-9A-Za-z])/g,
				validate: twIdChecksumOk
			},
			{
				id: "id.uscc",
				label: "统一社会信用代码",
				category: "identity",
				confidence: "medium",
				defaultChecked: false,
				pattern: /(?<![0-9A-Za-z])[0-9A-HJ-NP-RT-Y]{18}(?![0-9A-Za-z])/gi,
				validate: usccChecksumOk
			},
			{
				id: "id.passport.cn",
				reason: "shape",
				label: "中国护照",
				category: "identity",
				confidence: "medium",
				defaultChecked: false,
				pattern: /(?<![0-9A-Za-z])[EGDSP]\d{8}(?![0-9A-Za-z])/g
			},
			{
				id: "id.permits",
				reason: "shape",
				label: "港澳台通行证",
				category: "identity",
				confidence: "medium",
				defaultChecked: false,
				pattern: /(?<![0-9A-Za-z])C\d{8}(?![0-9A-Za-z])/g
			},
			{
				id: "id.driver.cn",
				label: "驾驶证",
				anchored: true,
				category: "identity",
				confidence: "medium",
				defaultChecked: false,
				pattern: /(?:驾驶证|驾照|档案编号)\s*[:：]?\s*(\d{12})(?!\d)/g,
				group: 1
			},
			{
				id: "id.military.cn",
				label: "军官证",
				anchored: true,
				category: "identity",
				confidence: "medium",
				defaultChecked: false,
				pattern: /(?:军官证|士兵证|军人证|警官证)\s*[:：]?\s*([A-Za-z0-9-]{6,20})(?![A-Za-z0-9-])/g,
				group: 1
			},
			{
				id: "id.foreign-permanent",
				reason: "shape",
				label: "外国人永居证",
				category: "identity",
				confidence: "medium",
				defaultChecked: false,
				pattern: /(?<![0-9A-Za-z])[A-Z]{3}\d{12}(?![0-9A-Za-z])/g
			},
			{
				id: "plate.cn",
				reason: "shape",
				label: "车牌",
				category: "identity",
				confidence: "low",
				defaultChecked: false,
				pattern: /(?<![0-9A-Za-z一-龥])[京津沪渝冀豫云辽黑湘皖鲁新苏浙赣鄂桂甘晋蒙陕吉闽贵粤青藏川宁琼][A-HJ-NP-Z][A-HJ-NP-Z0-9]{4,5}[A-HJ-NP-Z0-9挂学警港澳]?(?![0-9A-Za-z])/g
			},
			{
				id: "email",
				reason: "shape",
				label: "邮箱",
				category: "email",
				confidence: "high",
				defaultChecked: true,
				pattern: /(?<![0-9A-Za-z._%+-])[A-Za-z0-9._%+-]{2,}@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}(?![0-9A-Za-z-])/g,
				exclude: (value) => {
					const at = value.lastIndexOf("@");
					const local = value.slice(0, at);
					const domain = value.slice(at + 1);
					if (isPlaceholderEmailDomain(domain)) return true;
					if (isPlaceholderEmailLocal(local)) return true;
					if (isScmAddress(local, domain)) return true;
					return /\.(?:tld|domain|email|host|site|corp)$/i.test(domain);
				}
			}
		];
		// src/client/detector/rules/pii.ts
		/**
		* 带标签的中文 PII 与海外个人标识。
		*
		* 规则方案的边界在这里最清楚：无标签的"张三今天来公司"认不出来，但
		* `姓名：张三` 这类写法几乎没有歧义。所以这一族全部要求标签，宁可漏报
		* 也不误报——误报会让用户关掉整个插件。
		*/
		/** 中文标签 → 值。标签与值之间允许冒号、等号、空格。 */
		function labelled(labels, valuePattern, flags = "") {
			return new RegExp(`(?:${labels})\\s*[:：=]?\\s*(${valuePattern})`, flags);
		}
		const PII_RULES = [
			{
				id: "pii.name.cn",
				label: "中文姓名",
				anchored: true,
				category: "identity",
				confidence: "medium",
				defaultChecked: true,
				pattern: labelled("姓名|名字|真实姓名|联系人|收件人|客户名|用户名|开户名|持卡人", "[\\u4e00-\\u9fa5]{2,4}(?![\\u4e00-\\u9fa5])", "g"),
				group: 1
			},
			{
				id: "pii.address.cn",
				label: "中文地址",
				anchored: true,
				category: "identity",
				confidence: "medium",
				defaultChecked: true,
				pattern: labelled("地址|住址|收货地址|家庭住址|寄件地址|办公地址", "[\\u4e00-\\u9fa5A-Za-z0-9#\\-号栋室楼层单元路街道镇乡村区县市省]{6,60}", "g"),
				group: 1
			},
			{
				id: "pii.wechat",
				label: "微信号",
				anchored: true,
				category: "identity",
				confidence: "medium",
				defaultChecked: true,
				pattern: /(?<![0-9A-Za-z])(?:wxid_[A-Za-z0-9_-]{10,}|(?:微信号|微信)\s*[:：]\s*[A-Za-z][A-Za-z0-9_-]{5,19})(?![0-9A-Za-z])/gi
			},
			{
				id: "pii.qq",
				label: "QQ 号",
				anchored: true,
				category: "identity",
				confidence: "medium",
				defaultChecked: true,
				pattern: /(?:QQ号?|企鹅号)\s*[:：]?\s*(\d{5,11})(?!\d)/gi,
				group: 1
			},
			{
				id: "pii.student-no",
				label: "学号/工号",
				anchored: true,
				category: "identity",
				confidence: "medium",
				defaultChecked: false,
				pattern: /(?:学号|工号|员工号|工牌号|员工编号|员工工号)\s*[:：]?\s*([A-Za-z0-9-]{4,20})(?![A-Za-z0-9-])/g,
				group: 1
			},
			{
				id: "pii.medical",
				label: "病历/医保号",
				anchored: true,
				category: "identity",
				confidence: "medium",
				defaultChecked: false,
				pattern: /(?:病历号|医保卡号?|社保卡号?|就诊卡号?|住院号)\s*[:：]?\s*([A-Za-z0-9-]{6,24})(?![A-Za-z0-9-])/g,
				group: 1
			},
			{
				id: "pii.insurance",
				label: "保单号",
				anchored: true,
				category: "identity",
				confidence: "medium",
				defaultChecked: false,
				pattern: /(?:保单号|保险单号|投保单号)\s*[:：]?\s*([A-Za-z0-9-]{8,24})(?![A-Za-z0-9-])/g,
				group: 1
			},
			{
				id: "pii.securities",
				label: "证券账户",
				anchored: true,
				category: "identity",
				confidence: "medium",
				defaultChecked: false,
				pattern: /(?:证券账户|资金账号|股东代码|证券账号)\s*[:：]?\s*([A-Za-z0-9]{8,20})(?![A-Za-z0-9])/g,
				group: 1
			},
			{
				id: "id.us.ssn",
				label: "美国 SSN",
				anchored: true,
				category: "identity",
				confidence: "medium",
				defaultChecked: false,
				pattern: /(?<![0-9A-Za-z])(\d{3})-(?!00)\d{2}-(?!0000)\d{4}(?![0-9A-Za-z])/g,
				validate: (value) => {
					const area = value.slice(0, 3);
					return area !== "000" && area !== "666" && !area.startsWith("9");
				}
			},
			{
				id: "id.uk.nino",
				label: "英国 NINO",
				anchored: true,
				category: "identity",
				confidence: "medium",
				defaultChecked: false,
				pattern: /(?<![0-9A-Za-z])[A-CEGHJ-PR-TW-Z]{2}\s?\d{2}\s?\d{2}\s?\d{2}\s?[A-D](?![0-9A-Za-z])/gi
			},
			{
				id: "id.jp.mynumber",
				label: "日本个人编号",
				anchored: true,
				category: "identity",
				confidence: "medium",
				defaultChecked: false,
				pattern: /(?:マイナンバー|個人番号|个人编号|My Number)\s*[:：]?\s*(\d{4}\s?\d{4}\s?\d{4})(?!\d)/gi,
				group: 1
			},
			{
				id: "id.kr.rrn",
				label: "韩国居民号",
				anchored: true,
				category: "identity",
				confidence: "medium",
				defaultChecked: false,
				pattern: /(?<![0-9A-Za-z])\d{6}-?[1-4]\d{6}(?![0-9A-Za-z])/g,
				validate: (value) => {
					const digits = value.replace("-", "");
					const month = Number(digits.slice(2, 4));
					const day = Number(digits.slice(4, 6));
					return month >= 1 && month <= 12 && day >= 1 && day <= 31;
				}
			},
			{
				id: "id.eu.vat",
				label: "欧盟 VAT",
				anchored: true,
				category: "identity",
				confidence: "medium",
				defaultChecked: false,
				pattern: /(?<![0-9A-Za-z])(?:AT|BE|BG|CY|CZ|DE|DK|EE|EL|ES|FI|FR|HR|HU|IE|IT|LT|LU|LV|MT|NL|PL|PT|RO|SE|SI|SK)[0-9A-Z]{8,12}(?![0-9A-Za-z])/g
			},
			{
				id: "id.ca.sin",
				label: "加拿大 SIN",
				anchored: true,
				category: "identity",
				confidence: "medium",
				defaultChecked: false,
				pattern: /(?:SIN|Social Insurance Number)\s*[:：]?\s*(\d{3}[ -]?\d{3}[ -]?\d{3})(?!\d)/gi,
				group: 1,
				validate: (value) => luhnValid(value.replace(/[ -]/g, ""))
			}
		];
		// src/client/detector/engine.ts
		/** Every rule the detector runs: hand-written local rules plus gitleaks. */
		const RULES = [...[
			...PERSONAL_RULES,
			...INTERNATIONAL_RULES,
			...FINANCIAL_RULES,
			...NETWORK_RULES,
			...CREDENTIAL_RULES,
			...PII_RULES
		], ...GITLEAKS_AS_RULES];
		/**
		* The reason a rule fires, when the rule does not state one. A rule that
		* validates is explaining a checksum; a labelled rule is explaining its label;
		* everything else is a fixed shape or a vendor prefix, which the id's domain
		* already says.
		*/
		function inferReason(rule) {
			if (rule.reason !== void 0) return rule.reason;
			if (rule.anchored === true) return "label";
			if (rule.validate !== void 0) return "checksum";
			const domain = rule.id.split(".")[0];
			if (domain === "key") return "prefix";
			if (domain === "assign" || domain === "bearer") return "context";
			return "shape";
		}
		const CONFIDENCE_RANK = {
			high: 3,
			medium: 2,
			low: 1
		};
		/** Runs one table rule against the text and returns its validated hits. */
		function runRule(text, rule) {
			const hits = [];
			rule.pattern.lastIndex = 0;
			let match;
			while ((match = rule.pattern.exec(text)) !== null) {
				if (match[0].length === 0) {
					rule.pattern.lastIndex += 1;
					continue;
				}
				let value = (rule.group != null ? match[rule.group] : void 0) ?? match[0];
				let start = match.index + match[0].indexOf(value);
				if (rule.trim === true) {
					const lead = value.length - value.trimStart().length;
					value = value.trim();
					start += lead;
				}
				const end = start + value.length;
				if (value.length === 0) continue;
				if (rule.validate && !rule.validate(value)) continue;
				if (rule.exclude && rule.exclude(value)) continue;
				const confidence = rule.confidenceFor ? rule.confidenceFor(value) : rule.confidence;
				hits.push({
					category: rule.category,
					ruleId: rule.id,
					start,
					end,
					value,
					confidence,
					defaultChecked: rule.defaultChecked && confidence !== "low",
					...rule.anchored === true ? { anchored: true } : {},
					...rule.label !== void 0 ? { label: rule.label } : {},
					reason: inferReason(rule),
					...rule.dictionaryNote !== void 0 ? { dictionaryNote: rule.dictionaryNote } : {},
					...rule.fromDictionary === true ? { fromDictionary: true } : {}
				});
				if (hits.length >= 50) break;
			}
			return hits;
		}
		const ENTROPY_TOKEN = /[A-Za-z0-9_\-+/=]{32,128}/g;
		/** Contexts that make a long token a hash / digest / asset, not a secret. */
		const ENTROPY_EXCLUDE_CONTEXTS = [
			"sha256:",
			"md5:",
			"integrity=",
			"data:image/"
		];
		/** How far before the token the context keywords may sit. */
		const ENTROPY_CONTEXT_WINDOW = 32;
		/**
		* A token can swallow a keyword when `=` belongs to its charset (e.g.
		* `integrity=<blob>`); such a token is an attribute value, not a secret.
		*/
		const ENTROPY_EXCLUDE_TOKEN_PREFIX = /^(?:sha(?:1|224|256|384|512)|md5|integrity)[=:]/i;
		const ENTROPY_MIN_BITS_PER_CHAR = 3.5;
		const ENTROPY_MIN_CHAR_CLASSES = 3;
		const ENTROPY_MAX_HITS = 5;
		/** Shannon entropy in bits per character. */
		function shannonEntropy(value) {
			const counts = /* @__PURE__ */ new Map();
			for (const ch of value) counts.set(ch, (counts.get(ch) ?? 0) + 1);
			let bits = 0;
			for (const count of counts.values()) {
				const p = count / value.length;
				bits -= p * Math.log2(p);
			}
			return bits;
		}
		/**
		* Character classes counted for the entropy gate: ONLY uppercase, lowercase
		* and digits — separators/symbols don't count, so UUIDs (hex + `-`) and
		* 40-char git hashes (hex only) stay at ≤ 2 classes and are never flagged.
		*/
		function alphaDigitClasses(value) {
			let upper = false;
			let lower = false;
			let digit = false;
			for (const ch of value) if (ch >= "A" && ch <= "Z") upper = true;
			else if (ch >= "a" && ch <= "z") lower = true;
			else if (ch >= "0" && ch <= "9") digit = true;
			return Number(upper) + Number(lower) + Number(digit);
		}
		function precedingContextExcluded(text, start, value) {
			const before = text.slice(Math.max(0, start - ENTROPY_CONTEXT_WINDOW), start).toLowerCase();
			if (ENTROPY_EXCLUDE_CONTEXTS.some((keyword) => before.includes(keyword))) return true;
			return ENTROPY_EXCLUDE_TOKEN_PREFIX.test(value);
		}
		function scanEntropy(text, mode) {
			const hits = [];
			ENTROPY_TOKEN.lastIndex = 0;
			let match;
			while ((match = ENTROPY_TOKEN.exec(text)) !== null) {
				if (hits.length >= ENTROPY_MAX_HITS) break;
				const value = match[0];
				if (alphaDigitClasses(value) < ENTROPY_MIN_CHAR_CLASSES) continue;
				if (shannonEntropy(value) < ENTROPY_MIN_BITS_PER_CHAR) continue;
				if (precedingContextExcluded(text, match.index, value)) continue;
				hits.push({
					category: "suspicious",
					ruleId: "entropy",
					start: match.index,
					end: match.index + value.length,
					value,
					confidence: "low",
					defaultChecked: mode === "check",
					reason: "entropy"
				});
			}
			return hits;
		}
		/**
		* For overlapping hits keep the winner: higher confidence first, then the
		* longer match; the loser is dropped.
		*/
		function resolveOverlaps(hits) {
			const ranked = [...hits].sort((a, b) => Number(b.anchored === true) - Number(a.anchored === true) || CONFIDENCE_RANK[b.confidence] - CONFIDENCE_RANK[a.confidence] || b.end - b.start - (a.end - a.start) || a.start - b.start);
			const kept = [];
			for (const hit of ranked) if (!kept.some((k) => hit.start < k.end && k.start < hit.end)) kept.push(hit);
			return kept;
		}
		/**
		* Keyword gate: a rule with keywords only runs when the lowercased draft
		* contains at least one of them. Computed lazily so drafts that match nothing
		* still pay for a single lowercase pass, not one per keyword rule.
		*/
		function keywordGate(text) {
			let lower = null;
			return (rule) => {
				if (rule.keywords === void 0 || rule.keywords.length === 0) return true;
				if (lower === null) lower = text.toLowerCase();
				return rule.keywords.some((keyword) => lower.includes(keyword));
			};
		}
		/**
		* Longest unbroken non-whitespace run a rule is allowed to look at. Real
		* credentials are far shorter; a longer run is a pasted blob (minified code,
		* a base64 body, a wall of `x`). Several gitleaks patterns backtrack
		* quadratically across such a run — a 512KB blob took nine seconds — so the
		* scan view blanks them to spaces.
		*
		* Blanking keeps the length identical, so every offset a rule reports still
		* indexes the real draft; nothing downstream needs to remap.
		*/
		const MAX_TOKEN_RUN = 2048;
		/** The draft as rules see it: over-long runs replaced by equal-length spaces. */
		function scanView(text) {
			if (text.length < MAX_TOKEN_RUN) return text;
			let out = null;
			let runStart = -1;
			const blank = (from, to) => {
				if (to - from <= MAX_TOKEN_RUN) return;
				if (out === null) out = text;
				out = out.slice(0, from) + " ".repeat(to - from) + out.slice(to);
			};
			for (let i = 0; i < text.length; i += 1) {
				const code = text.charCodeAt(i);
				if (code === 32 || code === 9 || code === 10 || code === 13 || code === 12288) {
					if (runStart >= 0) {
						blank(runStart, i);
						runStart = -1;
					}
				} else if (runStart < 0) runStart = i;
			}
			if (runStart >= 0) blank(runStart, text.length);
			return out ?? text;
		}
		/** Scans a draft for sensitive data. Purely local and deterministic. */
		function scanDraft(text, options) {
			const hits = [];
			const view = scanView(text);
			const gate = keywordGate(view);
			const dictionaryRules$1 = options.dictionary !== void 0 && options.dictionary.length > 0 ? dictionaryRules(options.dictionary) : [];
			for (const rule of [...RULES, ...dictionaryRules$1]) {
				if (!options.categories[rule.category]) continue;
				if (!gate(rule)) continue;
				hits.push(...runRule(view, rule));
			}
			if (options.categories.suspicious && options.highEntropy !== "off") hits.push(...scanEntropy(view, options.highEntropy));
			const resolved = resolveOverlaps(hits);
			resolved.sort((a, b) => a.start - b.start || a.end - b.end);
			const perCategory = /* @__PURE__ */ new Map();
			const capped = [];
			for (const hit of resolved) {
				const count = perCategory.get(hit.category) ?? 0;
				if (count >= 50) continue;
				perCategory.set(hit.category, count + 1);
				capped.push(hit);
			}
			return capped;
		}
		// src/client/detector/mask.ts
		function starMask(value, head, tail) {
			const len = value.length;
			if (head + tail >= len) {
				const keep = Math.min(head, len);
				return value.slice(0, keep) + "*".repeat(len - keep);
			}
			return value.slice(0, head) + "*".repeat(len - head - tail) + value.slice(len - tail);
		}
		function headEllipsisTail(value, head, tail) {
			if (value.length <= head + tail) return value.slice(0, head) + "…";
			return value.slice(0, head) + "…" + value.slice(-tail);
		}
		function maskValue(category, value) {
			switch (category) {
				case "phone":
				case "idcard":
				case "identity": return starMask(value, 3, 4);
				case "bankcard": return starMask(value, 4, 4);
				case "crypto": return headEllipsisTail(value, 4, 4);
				case "email": return emailMask(value);
				case "network": return headEllipsisTail(value, 4, 2);
				case "apikey": return value.slice(0, 4) + "…";
				case "secret":
				case "pem":
				case "dsn":
				case "suspicious":
				case "dictionary": return headEllipsisTail(value, 2, 2);
			}
		}
		/** Keeps the first two local chars and the domain's TLD shape, hides the rest. */
		function emailMask(value) {
			const at = value.lastIndexOf("@");
			if (at <= 0) return headEllipsisTail(value, 2, 2);
			const local = value.slice(0, at);
			const domain = value.slice(at);
			return local.slice(0, 2) + "***" + domain;
		}
		// src/client/detector/replace.ts
		/**
		* Placeholder label per category (Global Constraints). The brackets are part
		* of the label: `【手机号】` is what the model sees, so a term can never be
		* confused with the surrounding prose.
		*/
		const PLACEHOLDER_LABEL = {
			phone: "【手机号】",
			idcard: "【身份证号】",
			bankcard: "【银行卡号】",
			crypto: "【加密地址】",
			email: "【邮箱】",
			network: "【网络地址】",
			identity: "【证件号】",
			apikey: "【API Key】",
			secret: "【密钥】",
			pem: "【私钥】",
			dsn: "【连接串】",
			suspicious: "【疑似密钥】",
			dictionary: "【自定义】"
		};
		/**
		* Builds the redacted draft: every hit span is replaced by its preview text
		* (the placeholder, or the masked value in mask style). Numbering applies
		* only to placeholder style, only to categories with more than one hit, and
		* counts in ascending text order within the category. Pure: the input hits
		* and text are never mutated.
		*/
		function buildReplacement(text, hits, options) {
			const labelOf = (hit) => {
				if (hit.fromDictionary === true) return hit.dictionaryNote !== void 0 ? `【自定义：${hit.dictionaryNote}】` : "【自定义】";
				return PLACEHOLDER_LABEL[hit.category];
			};
			const byStart = [...hits].sort((a, b) => a.start - b.start || a.end - b.end);
			const counts = /* @__PURE__ */ new Map();
			for (const hit of byStart) counts.set(hit.category, (counts.get(hit.category) ?? 0) + 1);
			const numbers = /* @__PURE__ */ new Map();
			if (options.style === "placeholder" && options.numberPlaceholders) {
				const next = /* @__PURE__ */ new Map();
				for (const hit of byStart) if ((counts.get(hit.category) ?? 0) > 1) {
					const n = (next.get(hit.category) ?? 0) + 1;
					next.set(hit.category, n);
					numbers.set(hit, n);
				}
			}
			const placeholderOf = (hit) => {
				const label = labelOf(hit);
				const n = numbers.get(hit);
				return n === void 0 ? label : label.slice(0, -1) + `${n}】`;
			};
			const replacements = [];
			const byHit = /* @__PURE__ */ new Map();
			for (const hit of byStart) {
				const replacement = {
					hit,
					placeholder: placeholderOf(hit),
					preview: options.style === "mask" ? maskValue(hit.category, hit.value) : placeholderOf(hit)
				};
				replacements.push(replacement);
				byHit.set(hit, replacement);
			}
			let redacted = text;
			for (const hit of [...byStart].sort((a, b) => b.end - a.end)) {
				const replacement = byHit.get(hit);
				if (!replacement) continue;
				redacted = redacted.slice(0, hit.start) + replacement.preview + redacted.slice(hit.end);
			}
			return {
				text: redacted,
				replacements
			};
		}
		// src/client/ui/SettingsSection.tsx
		/** Detection categories in the fixed order the settings page lists them. */
		const CATEGORIES = CATEGORY_ORDER;
		/** The sample draft the replacement-style preview runs on. */
		const PREVIEW_SAMPLE = "电话 13800138000，邮箱 zhang.san@qq.com";
		/** One card in the settings grid. */
		function SettingsCard({ title, hint, children, wide = false, index = 0 }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
				className: "dshgb-set-card",
				"data-wide": wide ? "true" : void 0,
				style: { ["--i"]: index },
				children: [title !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("header", {
					className: "dshgb-set-cardhead",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", { children: title }), hint !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", { children: hint })]
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: "dshgb-set-cardbody",
					children
				})]
			});
		}
		/** A switch-styled checkbox that keeps the native input for accessibility. */
		function SwitchRow({ label, hint, checked, onChange }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
				className: "dshgb-set-switchrow",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
						type: "checkbox",
						className: "dshgb-set-input",
						"aria-label": label,
						checked,
						onChange: (event) => onChange(event.target.checked)
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "dshgb-set-switch",
						"aria-hidden": "true",
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: "dshgb-set-switch-knob" })
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
						className: "dshgb-set-switchtext",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dshgb-set-switchlabel",
							children: label
						}), hint !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dshgb-set-switchhint",
							children: hint
						})]
					})
				]
			});
		}
		/**
		* The settings page: a grid of cards mirroring the DSHQ/DSHC card language.
		*
		* Every control mirrors the shared `SettingsStore`: changes are written with
		* `store.set(...)` and the rendered state follows the store subscription, so
		* external changes are reflected too. Accessible names are the translated
		* labels, so a screen reader hears the localized copy; an identity translator
		* makes the very same controls findable by locale key in tests. Clearing
		* records takes two clicks: the first flips the button into its confirm state,
		* the second clears and reports how many records were removed.
		*/
		function SettingsSection({ t, store, records, dictionary, update }) {
			const [settings, setSettings] = (0, react.useState)(() => store.get());
			const [confirming, setConfirming] = (0, react.useState)(false);
			const [cleared, setCleared] = (0, react.useState)(null);
			(0, react.useEffect)(() => {
				setSettings(store.get());
				return store.subscribe((next) => {
					setSettings(next);
					setConfirming(false);
				});
			}, [store]);
			const patch = (next) => {
				store.set(next);
			};
			const clearRecords = () => {
				if (records === void 0) return;
				if (!confirming) {
					setConfirming(true);
					setCleared(null);
					return;
				}
				const count = records.count?.();
				records.clear();
				setCleared({ count: count ?? null });
				setConfirming(false);
			};
			const preview = (0, react.useMemo)(() => {
				const hits = scanDraft(PREVIEW_SAMPLE, {
					categories: settings.categories,
					highEntropy: settings.highEntropy
				});
				return buildReplacement(PREVIEW_SAMPLE, hits, {
					style: settings.style,
					numberPlaceholders: settings.numberPlaceholders
				}).text;
			}, [
				settings.categories,
				settings.highEntropy,
				settings.style,
				settings.numberPlaceholders
			]);
			const enabledCount = CATEGORIES.filter((category) => settings.categories[category]).length;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: "dshgb-set dshgb-scope",
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dshgb-set-grid",
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(SettingsCard, {
							index: 0,
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dshgb-set-master",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: "dshgb-set-mastertext",
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h2", { children: t("settings.title") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
										className: "dshgb-set-masterhint",
										children: t("settings.masterHint")
									})]
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
									className: "dshgb-set-masterswitch",
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
											type: "checkbox",
											className: "dshgb-set-input",
											"aria-label": t("settings.enabled"),
											checked: settings.enabled,
											onChange: (event) => patch({ enabled: event.target.checked })
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: "dshgb-set-switch",
											"aria-hidden": "true",
											children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: "dshgb-set-switch-knob" })
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: "dshgb-set-masterlabel",
											children: t("settings.enabled")
										})
									]
								})]
							})
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(SettingsCard, {
							index: 1,
							title: t("settings.categories"),
							hint: t("settings.categoriesHint").replace("{on}", String(enabledCount)).replace("{total}", String(CATEGORIES.length)),
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "dshgb-set-categories",
								children: CATEGORIES.map((category) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
									className: "dshgb-set-cat",
									"data-on": settings.categories[category] ? "true" : "false",
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
											type: "checkbox",
											className: "dshgb-set-input",
											"aria-label": t(`category.${category}`),
											checked: settings.categories[category],
											onChange: (event) => patch({ categories: {
												...settings.categories,
												[category]: event.target.checked
											} })
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: "dshgb-set-cat-tick",
											"aria-hidden": "true",
											children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
												viewBox: "0 0 12 12",
												width: "10",
												height: "10",
												children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
													d: "M2 6.2 4.8 9 10 3.4",
													fill: "none",
													stroke: "currentColor",
													strokeWidth: "1.8",
													strokeLinecap: "round",
													strokeLinejoin: "round"
												})
											})
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: "dshgb-set-cat-label",
											children: t(`category.${category}`)
										})
									]
								}, category))
							})
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)(SettingsCard, {
							index: 2,
							title: t("settings.style"),
							hint: t("settings.styleHint"),
							wide: true,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dshgb-set-styles",
								role: "radiogroup",
								"aria-label": t("settings.style"),
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
										className: "dshgb-set-style",
										"data-on": settings.style === "mask" ? "true" : "false",
										children: [
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
												type: "radio",
												className: "dshgb-set-input",
												name: "dshgb-style",
												"aria-label": t("settings.styleMask"),
												checked: settings.style === "mask",
												onChange: () => patch({ style: "mask" })
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												className: "dshgb-set-style-dot",
												"aria-hidden": "true"
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
												className: "dshgb-set-style-text",
												children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
													className: "dshgb-set-style-title",
													children: t("settings.styleMask")
												}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
													className: "dshgb-set-style-desc",
													children: t("settings.styleMaskHint")
												})]
											})
										]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
										className: "dshgb-set-style",
										"data-on": settings.style === "placeholder" ? "true" : "false",
										children: [
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
												type: "radio",
												className: "dshgb-set-input",
												name: "dshgb-style",
												"aria-label": t("settings.styleTag"),
												checked: settings.style === "placeholder",
												onChange: () => patch({ style: "placeholder" })
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												className: "dshgb-set-style-dot",
												"aria-hidden": "true"
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
												className: "dshgb-set-style-text",
												children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
													className: "dshgb-set-style-title",
													children: t("settings.styleTag")
												}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
													className: "dshgb-set-style-desc",
													children: t("settings.styleTagHint")
												})]
											})
										]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)(SwitchRow, {
										label: t("settings.numberPlaceholders"),
										checked: settings.numberPlaceholders,
										onChange: (next) => patch({ numberPlaceholders: next })
									})
								]
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dshgb-set-preview",
								"aria-live": "polite",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dshgb-set-preview-label",
									children: t("settings.previewLabel")
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: "dshgb-set-preview-rows",
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: "dshgb-set-preview-row",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: "dshgb-set-preview-tag",
											children: t("settings.previewBefore")
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("code", { children: PREVIEW_SAMPLE })]
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: "dshgb-set-preview-row dshgb-set-preview-after",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: "dshgb-set-preview-tag",
											children: t("settings.previewAfter")
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("code", { children: preview })]
									})]
								})]
							})]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(SettingsCard, {
							index: 3,
							title: t("settings.behavior"),
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dshgb-set-fields",
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: "dshgb-set-field",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: "dshgb-set-field-label",
											children: t("settings.highEntropy")
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Select, {
											label: t("settings.highEntropy"),
											value: settings.highEntropy,
											options: [
												{
													value: "off",
													label: t("settings.highEntropyOff")
												},
												{
													value: "hint",
													label: t("settings.highEntropyHint")
												},
												{
													value: "check",
													label: t("settings.highEntropyCheck")
												}
											],
											onChange: (next) => patch({ highEntropy: next })
										})]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: "dshgb-set-field",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: "dshgb-set-field-label",
											children: t("settings.records")
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Select, {
											label: t("settings.records"),
											value: settings.records,
											options: [
												{
													value: "off",
													label: t("settings.recordsOff")
												},
												{
													value: "session",
													label: t("settings.recordsSession")
												},
												{
													value: "persist",
													label: t("settings.recordsPersist")
												}
											],
											onChange: (next) => patch({ records: next })
										})]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)(SwitchRow, {
										label: t("settings.hostObserve"),
										hint: t("settings.hostObserveHint"),
										checked: settings.hostObserve,
										onChange: (next) => patch({ hostObserve: next })
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: "dshgb-set-clear",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											type: "button",
											className: "dshgb-settings-btn dshgb-set-clearbtn",
											"aria-label": t(confirming ? "settings.clearConfirm" : "settings.clearRecords"),
											disabled: records === void 0,
											onClick: clearRecords,
											children: t(confirming ? "settings.clearConfirm" : "settings.clearRecords")
										}), cleared !== null && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
											className: "dshgb-settings-status",
											role: "status",
											"aria-live": "polite",
											children: [t("settings.cleared"), cleared.count !== null ? ` (${cleared.count})` : ""]
										})]
									})
								]
							})
						}),
						update !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SettingsCard, {
							index: 4,
							title: t("about.title"),
							wide: true,
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(AboutSection, {
								t,
								update
							})
						}),
						dictionary !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SettingsCard, {
							index: 5,
							title: t("dictionary.legend"),
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(DictionarySection, {
								t,
								store: dictionary
							})
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(SettingsCard, {
							index: 6,
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dshgb-set-language",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("settings.language") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dshgb-set-language-value",
									children: t("settings.languageHost")
								})]
							})
						})
					]
				})
			});
		}
		/**
		* The About block: version, install kind, a manual check, and the update run
		* with its live percentage. It reads the same controller as the page header, so
		* starting an update in one place is reflected in the other.
		*/
		function AboutSection({ t, update }) {
			const busy = update.checking || update.updating;
			const progress = update.progress;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dshgb-about",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("dl", {
						className: "dshgb-about-rows",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("dt", { children: t("about.version") }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("dd", {
								className: "dshgb-about-version",
								children: [update.current ?? t("about.unknown"), progress?.running === true && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
									className: "dshgb-about-percent",
									"aria-live": "polite",
									children: [Math.round(progress.percent), "%"]
								})]
							})] }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("dt", { children: t("about.install") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("dd", { children: update.installKind === "local" ? t("about.local") : t("about.npm") })] }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("dt", { children: t("about.package") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("dd", { children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("code", { children: "dsh-glassbox" }) })] })
						]
					}),
					progress?.running === true && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dshgb-about-progress",
						role: "status",
						"aria-live": "polite",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dshgb-about-progress-fill",
							style: { width: `${Math.max(2, Math.min(100, progress.percent))}%` },
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dshgb-about-progress-text",
							children: progress.message
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dshgb-about-actions",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: "dshgb-settings-btn",
							disabled: busy,
							"aria-label": t("about.check"),
							onClick: () => {
								update.check();
							},
							children: update.checking ? t("about.checking") : t("about.check")
						}), update.info !== null && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: "dshgb-settings-btn dshgb-about-update",
							disabled: busy,
							"aria-label": t("about.update").replace("{latest}", update.info.latest),
							onClick: () => {
								update.run();
							},
							children: update.updating ? t("about.updating").replace("{percent}", String(Math.round(progress?.percent ?? 0))) : t("about.update").replace("{latest}", update.info.latest)
						})]
					}),
					update.message !== null && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: "dshgb-about-message",
						role: "status",
						"aria-live": "polite",
						children: update.message
					})
				]
			});
		}
		// src/client/store/update.ts
		const BASE = "/dsh-glassbox/api/update";
		/**
		* Ask the host whether a newer version exists.
		*
		* The host answers JSON. A non-JSON 200 means the plugin on disk predates these
		* routes and the page was served by a stale bundle — say so instead of showing
		* an empty panel.
		*/
		async function checkUpdate(force = false) {
			let response;
			try {
				response = await fetch(`${BASE}${force ? "?force=1" : ""}`, { cache: "no-store" });
			} catch (error) {
				return {
					info: null,
					failure: {
						kind: "offline",
						message: error instanceof Error ? error.message : String(error)
					}
				};
			}
			if (!response.ok) return {
				info: null,
				failure: {
					kind: "http",
					message: `HTTP ${response.status}`
				}
			};
			if (!(response.headers.get("content-type") ?? "").includes("application/json")) return {
				info: null,
				failure: {
					kind: "stale-host",
					message: "当前运行的还是旧版插件，重启 DSH 后再试。"
				}
			};
			try {
				return { info: await response.json() };
			} catch (error) {
				return {
					info: null,
					failure: {
						kind: "http",
						message: error instanceof Error ? error.message : String(error)
					}
				};
			}
		}
		async function fetchUpdateProgress() {
			try {
				const response = await fetch(`${BASE}/progress`, { cache: "no-store" });
				if (!response.ok) return null;
				return await response.json();
			} catch {
				return null;
			}
		}
		/** Starts the install; the host answers 202 and reports through `progress`. */
		async function applyUpdate() {
			try {
				const response = await fetch(`${BASE}/apply`, { method: "POST" });
				if (!response.ok) return {
					ok: false,
					message: `更新失败：HTTP ${response.status}`
				};
				return {
					ok: true,
					message: "已开始更新…"
				};
			} catch (error) {
				return {
					ok: false,
					message: error instanceof Error ? error.message : String(error)
				};
			}
		}
		/**
		* Start an update and report progress until it ends.
		*
		* The host runs the install in the background; this polls once a second. A
		* single missing poll is not a restart: `dsh plugin add` rewrites the profile's
		* node_modules while the host serves from it, so the route can blink. Only a
		* run of consecutive misses counts as the host having gone away, and the last
		* progress seen is still reported so the pill never jumps back.
		*/
		async function runUpdateWithProgress(onProgress) {
			const started = await applyUpdate();
			if (!started.ok) return started;
			let last = null;
			let misses = 0;
			for (let index = 0; index < 1200; index += 1) {
				await new Promise((resolve) => setTimeout(resolve, 1e3));
				const progress = await fetchUpdateProgress();
				if (progress === null) {
					misses += 1;
					if (misses >= 8) {
						const message = "已更新，正在重启…";
						onProgress({
							running: true,
							stage: "restart",
							percent: 100,
							message
						});
						return {
							ok: true,
							message,
							restart: true
						};
					}
					continue;
				}
				misses = 0;
				last = progress;
				onProgress(progress);
				if (!progress.running) return progress.result ?? {
					ok: false,
					message: progress.message || "更新失败"
				};
			}
			return last?.result ?? {
				ok: false,
				message: "更新超时"
			};
		}
		/** How often the page asks for a new version while it is visible. */
		const UPDATE_POLL_MS = 18e5;
		// src/client/ui/useUpdateController.ts
		/**
		* The update affordance, shared by the page header and the About tab.
		*
		* One hook owns the whole lifecycle — the periodic check, the manual check,
		* the install run and its live progress — so the header button and the About
		* panel can never disagree about whether an update is available or running.
		*
		* ## Details that matter (learned from DSHQ's rough edges)
		*
		* 1. **The progress must not flash.** Once an install starts the pill stays in
		*    its progress form until the page reloads; it never drops back to "更新"
		*    between the install finishing and the reload starting.
		* 2. **Progress survives the plugin being replaced.** `dsh plugin add` rewrites
		*    this plugin's own files, which remounts the client half; in-memory state
		*    would vanish mid-run and the pill would blink away. The run state is
		*    mirrored into localStorage and restored on mount.
		* 3. **The pill must not come back after an update.** The running bundle is
		*    still the old version until the reload, so the periodic check would keep
		*    answering `hasUpdate: true`. `updatedTo` (also persisted) suppresses
		*    exactly that version until a newer one appears.
		* 4. **The button only exists when there is something to install.** It is
		*    derived from `info`, which is cleared the moment an install succeeds.
		*/
		/** How long the "restarting" pill stays up before the page reloads. */
		const RESTART_MS = 4e3;
		/** A run older than this is stale (the user closed the page mid-install). */
		const RUN_TTL_MS = 6e5;
		const UPDATED_KEY = "dshgb.updatedTo.v1";
		const RUN_KEY = "dshgb.updateRun.v1";
		function readStorage(key) {
			try {
				return localStorage.getItem(key);
			} catch {
				return null;
			}
		}
		function writeStorage(key, value) {
			try {
				if (value === null) localStorage.removeItem(key);
				else localStorage.setItem(key, value);
			} catch {}
		}
		function readRun() {
			const raw = readStorage(RUN_KEY);
			if (raw === null) return null;
			try {
				const parsed = JSON.parse(raw);
				if (typeof parsed.latest !== "string" || typeof parsed.percent !== "number") return null;
				if (typeof parsed.at !== "number" || Date.now() - parsed.at > RUN_TTL_MS) return null;
				if (parsed.phase !== "running" && parsed.phase !== "restarting") return null;
				return {
					latest: parsed.latest,
					phase: parsed.phase,
					stage: typeof parsed.stage === "string" ? parsed.stage : "install",
					percent: parsed.percent,
					message: typeof parsed.message === "string" ? parsed.message : "",
					...typeof parsed.bytesPerSecond === "number" ? { bytesPerSecond: parsed.bytesPerSecond } : {},
					at: parsed.at
				};
			} catch {
				return null;
			}
		}
		function writeRun(run) {
			writeStorage(RUN_KEY, run === null ? null : JSON.stringify(run));
		}
		function useUpdateController(t) {
			const [info, setInfo] = (0, react.useState)(null);
			const [progress, setProgress] = (0, react.useState)(() => {
				const run = readRun();
				if (run === null) return null;
				return {
					running: true,
					stage: run.stage,
					percent: run.percent,
					message: run.message,
					...run.bytesPerSecond !== void 0 ? { bytesPerSecond: run.bytesPerSecond } : {}
				};
			});
			const [phase, setPhase] = (0, react.useState)(() => {
				const run = readRun();
				return run === null ? "idle" : run.phase;
			});
			const [message, setMessage] = (0, react.useState)(() => {
				const run = readRun();
				if (run !== null && run.phase === "restarting" && readStorage(UPDATED_KEY) === run.latest) return t("update.done").replace("{latest}", run.latest);
				return null;
			});
			const [current, setCurrent] = (0, react.useState)(null);
			const [installKind, setInstallKind] = (0, react.useState)(null);
			const updatedTo = (0, react.useRef)(readStorage(UPDATED_KEY));
			const running = (0, react.useRef)(false);
			(0, react.useEffect)(() => {
				const run = readRun();
				if (run !== null && run.phase === "restarting" && updatedTo.current === run.latest) writeRun(null);
			}, []);
			(0, react.useEffect)(() => {
				let cancelled = false;
				let retry;
				const check = async () => {
					if (document.visibilityState === "hidden") return;
					const result = await checkUpdate();
					if (cancelled) return;
					if (result.info !== null) {
						setCurrent(result.info.current);
						setInstallKind(result.info.installKind);
						const suppressed = updatedTo.current !== null && result.info.latest === updatedTo.current;
						setInfo(result.info.hasUpdate && !suppressed ? result.info : null);
					}
					if (result.info?.pending === true) retry = window.setTimeout(() => void check(), 3e3);
				};
				check();
				const timer = window.setInterval(() => void check(), UPDATE_POLL_MS);
				const onVisible = () => {
					if (document.visibilityState === "visible") check();
				};
				document.addEventListener("visibilitychange", onVisible);
				return () => {
					cancelled = true;
					if (retry !== void 0) window.clearTimeout(retry);
					window.clearInterval(timer);
					document.removeEventListener("visibilitychange", onVisible);
				};
			}, []);
			const check = (0, react.useCallback)(async () => {
				setPhase("checking");
				setMessage(null);
				const result = await checkUpdate(true);
				setPhase("idle");
				if (result.info !== null) {
					setCurrent(result.info.current);
					setInstallKind(result.info.installKind);
					const suppressed = updatedTo.current !== null && result.info.latest === updatedTo.current;
					setInfo(result.info.hasUpdate && !suppressed ? result.info : null);
				}
				if (result.info === null) {
					setMessage(`${t("update.failed")}${result.failure?.message ?? ""}`);
					return;
				}
				if (result.info.reason !== void 0) {
					setMessage(`${t("update.failed")}${result.info.reason}`);
					return;
				}
				if (result.info.hasUpdate && updatedTo.current !== result.info.latest) {
					setMessage(t("update.available").replace("{latest}", result.info.latest).replace("{current}", result.info.current));
					return;
				}
				const shown = updatedTo.current ?? result.info.current;
				setMessage(t("update.current").replace("{current}", shown));
			}, [t]);
			const run = (0, react.useCallback)(async () => {
				if (running.current) return;
				running.current = true;
				setPhase("running");
				setMessage(null);
				const latest = info?.latest ?? "";
				const start = {
					running: true,
					stage: "prepare",
					percent: 2,
					message: t("update.preparing")
				};
				setProgress(start);
				writeRun({
					latest,
					phase: "running",
					stage: start.stage,
					percent: start.percent,
					message: start.message,
					at: Date.now()
				});
				const result = await runUpdateWithProgress((next) => {
					setProgress(next);
					writeRun({
						latest,
						phase: next.stage === "restart" ? "restarting" : "running",
						stage: next.stage,
						percent: next.percent,
						message: next.message,
						...next.bytesPerSecond !== void 0 ? { bytesPerSecond: next.bytesPerSecond } : {},
						at: Date.now()
					});
				});
				if (result.ok) {
					if (latest !== "") {
						updatedTo.current = latest;
						writeStorage(UPDATED_KEY, latest);
					}
					setInfo(null);
					setCurrent(updatedTo.current ?? current);
					setPhase("restarting");
					const done = {
						running: true,
						stage: "restart",
						percent: 100,
						message: t("update.restarting")
					};
					setProgress(done);
					writeRun({
						latest,
						phase: "restarting",
						stage: "restart",
						percent: 100,
						message: done.message,
						at: Date.now()
					});
					setMessage(t("update.done").replace("{latest}", latest));
					window.setTimeout(() => window.location.reload(), RESTART_MS);
					return;
				}
				writeRun(null);
				setMessage(result.message);
				setPhase("idle");
				setProgress(null);
				running.current = false;
			}, [
				current,
				info,
				t
			]);
			return {
				info,
				progress,
				phase,
				checking: phase === "checking",
				updating: phase === "running" || phase === "restarting",
				message,
				check,
				run,
				current,
				installKind
			};
		}
		// src/client/ui/GlassboxPage.tsx
		/**
		* The DSHG page: the plugin's first-class sidebar surface.
		*
		* Five tabs, one data set. The page reads the same stores the composer bar
		* uses (settings, masked records, dictionary, seam observations) so there is
		* no second copy of anything. Nothing here can hold a raw value: the record
		* store keeps masked previews only and seam observations carry counts.
		*
		* Records live in localStorage and seam observations are persisted by the host
		* next to its state, so both pages show history after a restart without the
		* user first opening that session.
		*/
		const TABS = [
			"overview",
			"records",
			"flow",
			"dictionary",
			"settings",
			"feedback"
		];
		/** Tab caption keys. */
		const TAB_LABEL = {
			overview: "page.tab.overview",
			records: "page.tab.records",
			flow: "page.tab.flow",
			dictionary: "page.tab.dictionary",
			settings: "page.tab.settings",
			feedback: "page.tab.feedback"
		};
		/** How often the flow tab polls the host seam log while it is open. */
		const FLOW_POLL_MS = 4e3;
		const noSubscribe = () => () => {};
		const noSession = () => void 0;
		/** Follow the settings store so the overview ring and toggles stay live. */
		function useSettings(store) {
			const [settings, setSettings] = (0, react.useState)(() => store.get());
			(0, react.useEffect)(() => {
				setSettings(store.get());
				return store.subscribe(setSettings);
			}, [store]);
			return settings;
		}
		/** Records that were not undone, newest first as the store returns them. */
		function activeRecords(records) {
			return records.filter((record) => record.undone !== true);
		}
		/** The session's records when there is a session, otherwise every kept record. */
		function scopedRecords(records, sessionId) {
			return sessionId === void 0 ? activeRecords(records.listAll()) : activeRecords(records.list(hashSessionId(sessionId)));
		}
		/** Distinct categories across a record list, in the fixed category order. */
		function coveredCategories(records) {
			const seen = /* @__PURE__ */ new Set();
			for (const record of records) for (const item of record.items) seen.add(item.category);
			return CATEGORY_ORDER.filter((category) => seen.has(category));
		}
		/** Total item count across records. */
		function itemCount(records) {
			return records.reduce((sum, record) => sum + record.items.reduce((inner, item) => inner + item.count, 0), 0);
		}
		function TabIcon({ id }) {
			const common = {
				fill: "none",
				stroke: "currentColor",
				strokeWidth: 1.6,
				strokeLinecap: "round",
				strokeLinejoin: "round"
			};
			switch (id) {
				case "overview": return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
					viewBox: "0 0 18 18",
					width: "15",
					height: "15",
					"aria-hidden": "true",
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("rect", {
							x: "2.5",
							y: "2.5",
							width: "5.2",
							height: "5.2",
							rx: "1.4",
							...common
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("rect", {
							x: "10.3",
							y: "2.5",
							width: "5.2",
							height: "5.2",
							rx: "1.4",
							...common
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("rect", {
							x: "2.5",
							y: "10.3",
							width: "5.2",
							height: "5.2",
							rx: "1.4",
							...common
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("rect", {
							x: "10.3",
							y: "10.3",
							width: "5.2",
							height: "5.2",
							rx: "1.4",
							...common
						})
					]
				});
				case "records": return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
					viewBox: "0 0 18 18",
					width: "15",
					height: "15",
					"aria-hidden": "true",
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
						d: "M3 5h12M3 9h12M3 13h8",
						...common
					})
				});
				case "flow": return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
					viewBox: "0 0 18 18",
					width: "15",
					height: "15",
					"aria-hidden": "true",
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
							cx: "4",
							cy: "4",
							r: "1.7",
							...common
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
							cx: "14",
							cy: "7.5",
							r: "1.7",
							...common
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
							cx: "5",
							cy: "14",
							r: "1.7",
							...common
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
							d: "M5.4 5.1 12.4 7M5.1 5.6l-.1 6.7",
							...common
						})
					]
				});
				case "dictionary": return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
					viewBox: "0 0 18 18",
					width: "15",
					height: "15",
					"aria-hidden": "true",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
						d: "M4 3.2h8.2A1.8 1.8 0 0 1 14 5v9.8H5.2A1.2 1.2 0 0 1 4 13.6Z",
						...common
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
						d: "M3.9 13.6a1.2 1.2 0 0 1 1.2-1.2H14M7 6.4h4",
						...common
					})]
				});
				case "settings": return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
					viewBox: "0 0 18 18",
					width: "15",
					height: "15",
					"aria-hidden": "true",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
						cx: "9",
						cy: "9",
						r: "2.2",
						...common
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
						d: "M7.6 2.5h2.8l.4 1.6c.5.2 1 .5 1.3.8l1.5-.5 1.4 2.4-1.2 1.1c.1.6.1 1.1 0 1.7l1.2 1.1-1.4 2.4-1.5-.5c-.4.3-.8.6-1.3.8l-.4 1.6H7.6l-.4-1.6c-.5-.2-1-.5-1.3-.8l-1.5.5-1.4-2.4 1.2-1.1a5.5 5.5 0 0 1 0-1.7L3 6.8l1.4-2.4 1.5.5c.4-.3.8-.6 1.3-.8Z",
						...common
					})]
				});
				case "feedback": return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
					viewBox: "0 0 18 18",
					width: "15",
					height: "15",
					"aria-hidden": "true",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
						d: "M3 3.6h12v8.2H8.2L5 14.4v-2.6H3Z",
						...common
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
						d: "M6.4 6.4h5.2M6.4 9h3.4",
						...common
					})]
				});
			}
		}
		/** Stat-card icons (20px tile glyphs), matching the DSHQ stat-card rhythm. */
		function StatIcon({ kind }) {
			const c = {
				fill: "none",
				stroke: "currentColor",
				strokeWidth: 1.7,
				strokeLinecap: "round",
				strokeLinejoin: "round"
			};
			switch (kind) {
				case "session": return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
					viewBox: "0 0 20 20",
					width: "18",
					height: "18",
					"aria-hidden": "true",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
						d: "M10 2.6 16 5v4.6c0 4-2.5 6.7-6 7.8-3.5-1.1-6-3.8-6-7.8V5Z",
						...c
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
						d: "m7.4 10 1.9 1.9 3.4-3.6",
						...c
					})]
				});
				case "categories": return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
					viewBox: "0 0 20 20",
					width: "18",
					height: "18",
					"aria-hidden": "true",
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("rect", {
							x: "3",
							y: "3",
							width: "5.6",
							height: "5.6",
							rx: "1.4",
							...c
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("rect", {
							x: "11.4",
							y: "3",
							width: "5.6",
							height: "5.6",
							rx: "1.4",
							...c
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("rect", {
							x: "3",
							y: "11.4",
							width: "5.6",
							height: "5.6",
							rx: "1.4",
							...c
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
							d: "M14.2 11.6v5.2M11.6 14.2h5.2",
							...c
						})
					]
				});
				case "records": return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
					viewBox: "0 0 20 20",
					width: "18",
					height: "18",
					"aria-hidden": "true",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
						d: "M5 3.5h7.5L16 7v9.5H5Z",
						...c
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
						d: "M12.3 3.6V7H16M7.6 10.5h5.2M7.6 13.4h3.6",
						...c
					})]
				});
				case "seams": return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
					viewBox: "0 0 20 20",
					width: "18",
					height: "18",
					"aria-hidden": "true",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
						d: "M3 15.5h14M4.6 12.2l3-3.4 2.8 2.2 4.6-5.2",
						...c
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
						cx: "15",
						cy: "5.8",
						r: "1.2",
						...c
					})]
				});
			}
		}
		/** Protection ring: enabled categories over the full set. */
		function ProtectionRing({ t, enabled, total }) {
			const radius = 52;
			const circumference = 2 * Math.PI * radius;
			const filled = total === 0 ? 0 : enabled / total * circumference;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dshgb-page-ring",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
					viewBox: "0 0 132 132",
					role: "img",
					"aria-label": t("page.overview.ring").replace("{on}", String(enabled)).replace("{total}", String(total)),
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
						cx: "66",
						cy: "66",
						r: radius,
						fill: "none",
						stroke: "var(--dshgb-ring-track)",
						strokeWidth: "10"
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
						className: "dshgb-page-ring-arc",
						cx: "66",
						cy: "66",
						r: radius,
						fill: "none",
						stroke: "var(--dshgb-accent)",
						strokeWidth: "10",
						strokeLinecap: "round",
						strokeDasharray: `${filled} ${circumference}`,
						transform: "rotate(-90 66 66)"
					})]
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dshgb-page-ring-value",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
						className: "dshgb-page-ring-num",
						children: [
							enabled,
							"/",
							total
						]
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "dshgb-page-ring-label",
						children: t("page.overview.ringLabel")
					})]
				})]
			});
		}
		function OverviewTab({ t, store, records, seams, sessionId, onNavigate }) {
			const settings = useSettings(store);
			const [observations, setObservations] = (0, react.useState)([]);
			(0, react.useEffect)(() => {
				let alive = true;
				if (sessionId === void 0) {
					setObservations([]);
					return () => {
						alive = false;
					};
				}
				seams.get(sessionId).then((list) => {
					if (alive) setObservations(list);
				});
				return () => {
					alive = false;
				};
			}, [seams, sessionId]);
			const scoped = (0, react.useMemo)(() => scopedRecords(records, sessionId), [records, sessionId]);
			const all = (0, react.useMemo)(() => activeRecords(records.listAll()), [records]);
			const covered = (0, react.useMemo)(() => coveredCategories(scoped), [scoped]);
			const enabled = CATEGORY_ORDER.filter((category) => settings.categories[category]).length;
			const total = CATEGORY_ORDER.length;
			const recent = (scoped.length > 0 ? scoped : all).slice(0, 5);
			const stats = [
				{
					kind: "session",
					label: t("page.stat.session"),
					value: scoped.length,
					hint: t("page.stat.sessionHint"),
					tone: "violet"
				},
				{
					kind: "categories",
					label: t("page.stat.categories"),
					value: covered.length,
					hint: t("page.stat.categoriesHint"),
					tone: "blue"
				},
				{
					kind: "records",
					label: t("page.stat.records"),
					value: records.count(),
					hint: t("page.stat.recordsHint"),
					tone: "teal"
				},
				{
					kind: "seams",
					label: t("page.stat.seams"),
					value: observations.length,
					hint: t("page.stat.seamsHint"),
					tone: "amber"
				}
			];
			const quick = [
				{
					id: "records",
					title: t("page.tab.records"),
					desc: t("page.quick.records")
				},
				{
					id: "flow",
					title: t("page.tab.flow"),
					desc: t("page.quick.flow")
				},
				{
					id: "dictionary",
					title: t("page.tab.dictionary"),
					desc: t("page.quick.dictionary")
				},
				{
					id: "settings",
					title: t("page.tab.settings"),
					desc: t("page.quick.settings")
				}
			];
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dshgb-page-hero dshgb-page-card",
					style: { ["--i"]: 0 },
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(ProtectionRing, {
						t,
						enabled,
						total
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dshgb-page-hero-copy",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
								className: "dshgb-page-eyebrow",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dshgb-page-eyebrow-dot",
									"aria-hidden": "true"
								}), t("page.overview.eyebrow")]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h2", { children: t("page.overview.headline") }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", { children: t("page.overview.note") }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dshgb-page-hero-meta",
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
										className: "dshgb-page-status",
										"data-on": settings.enabled ? "true" : "false",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: "dshgb-page-status-dot",
											"aria-hidden": "true"
										}), settings.enabled ? t("page.overview.on") : t("page.overview.off")]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "dshgb-page-chip",
										children: t("page.overview.metaLocal")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "dshgb-page-chip",
										children: t("page.overview.metaMasked")
									})
								]
							})
						]
					})]
				}),
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: "dshgb-page-stats",
					children: stats.map((stat) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dshgb-page-stat",
						"data-tone": stat.tone,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dshgb-page-stat-icon",
							"aria-hidden": "true",
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(StatIcon, { kind: stat.kind })
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dshgb-page-stat-body",
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dshgb-page-stat-value",
									children: stat.value
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dshgb-page-stat-label",
									children: stat.label
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dshgb-page-stat-hint",
									children: stat.hint
								})
							]
						})]
					}, stat.label))
				}),
				/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dshgb-page-grid",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dshgb-page-card",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dshgb-page-section-head",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", { children: t("page.recent") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: "dshgb-page-section-sub",
								children: t("page.recentHint")
							})] }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "dshgb-page-link",
								onClick: () => {
									onNavigate("records");
								},
								children: [
									t("page.viewAll"),
									" ",
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										"aria-hidden": "true",
										children: "→"
									})
								]
							})]
						}), recent.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(EmptyState, {
							title: t("page.records.empty"),
							hint: t("page.records.emptyHint")
						}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(RecordList, {
							t,
							records: recent
						})]
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dshgb-page-card",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dshgb-page-section-head",
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", { children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", { children: t("page.quick") }) })
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dshgb-page-quick",
							children: quick.map((item) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "dshgb-page-quick-card",
								onClick: () => {
									onNavigate(item.id);
								},
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "dshgb-page-quick-icon",
										"aria-hidden": "true",
										children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(TabIcon, { id: item.id })
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
										className: "dshgb-page-quick-text",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: "dshgb-page-quick-title",
											children: item.title
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: "dshgb-page-quick-desc",
											children: item.desc
										})]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "dshgb-page-quick-arrow",
										"aria-hidden": "true",
										children: "→"
									})
								]
							}, item.id))
						})]
					})]
				})
			] });
		}
		/** An empty-state block shared by the tabs. */
		function EmptyState({ title, hint }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dshgb-page-empty",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "dshgb-page-empty-mark",
						"aria-hidden": "true",
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
							viewBox: "0 0 24 24",
							width: "22",
							height: "22",
							fill: "none",
							stroke: "currentColor",
							strokeWidth: "1.6",
							strokeLinecap: "round",
							strokeLinejoin: "round",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M12 3.2 19 5.8v5.1c0 4.4-2.8 7.4-7 9.6-4.2-2.2-7-5.2-7-9.6V5.8Z" }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M9 12h6" })]
						})
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "dshgb-page-empty-title",
						children: title
					}),
					hint !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "dshgb-page-empty-hint",
						children: hint
					})
				]
			});
		}
		function RecordList({ t, records }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ol", {
				className: "dshgb-page-records",
				children: records.map((record, index) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", {
					className: "dshgb-page-record",
					style: { ["--i"]: index },
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dshgb-page-record-meta",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("time", {
							className: "dshgb-page-record-time",
							children: new Date(record.at).toLocaleString()
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dshgb-page-record-via",
							children: t(`privacy.via.${record.via}`)
						})]
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "dshgb-page-record-items",
						children: record.items.map((item, idx) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
							className: "dshgb-page-record-item",
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dshgb-page-record-cat",
									children: t(`category.${item.category}`)
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dshgb-page-preview",
									children: item.previews[0] ?? ""
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dshgb-page-arrow",
									"aria-hidden": "true",
									children: "→"
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dshgb-page-placeholder",
									children: item.placeholder
								})
							]
						}, `${record.id}-${idx}`))
					})]
				}, record.id))
			});
		}
		function RecordsTab({ t, records, sessionId }) {
			const [filter, setFilter] = (0, react.useState)("all");
			const [scope, setScope] = (0, react.useState)("all");
			const sessionScoped = scope === "session" && sessionId !== void 0;
			const all = (0, react.useMemo)(() => sessionScoped ? activeRecords(records.list(hashSessionId(sessionId))) : activeRecords(records.listAll()), [
				records,
				sessionId,
				sessionScoped
			]);
			const covered = (0, react.useMemo)(() => coveredCategories(all), [all]);
			const list = filter === "all" ? all : all.filter((record) => record.items.some((item) => item.category === filter));
			const items = itemCount(all);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dshgb-page-stats dshgb-page-stats-3",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dshgb-page-stat",
						"data-tone": "violet",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dshgb-page-stat-icon",
							"aria-hidden": "true",
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(StatIcon, { kind: "records" })
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dshgb-page-stat-body",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "dshgb-page-stat-value",
								children: all.length
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "dshgb-page-stat-label",
								children: t("page.records.statRecords")
							})]
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dshgb-page-stat",
						"data-tone": "blue",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dshgb-page-stat-icon",
							"aria-hidden": "true",
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(StatIcon, { kind: "categories" })
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dshgb-page-stat-body",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "dshgb-page-stat-value",
								children: covered.length
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "dshgb-page-stat-label",
								children: t("page.records.statCategories")
							})]
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dshgb-page-stat",
						"data-tone": "teal",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dshgb-page-stat-icon",
							"aria-hidden": "true",
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(StatIcon, { kind: "session" })
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dshgb-page-stat-body",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "dshgb-page-stat-value",
								children: items
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "dshgb-page-stat-label",
								children: t("page.records.statItems")
							})]
						})]
					})
				]
			}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dshgb-page-card",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dshgb-page-section-head",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", { children: t("page.tab.records") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							className: "dshgb-page-section-sub",
							children: t("page.records.note")
						})] }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dshgb-seg",
							role: "group",
							"aria-label": t("page.scope.aria"),
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: "dshgb-seg-btn",
								"aria-pressed": scope === "all",
								"data-active": scope === "all" ? "true" : void 0,
								onClick: () => {
									setScope("all");
								},
								children: t("page.scope.all")
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: "dshgb-seg-btn",
								"aria-pressed": sessionScoped,
								"data-active": sessionScoped ? "true" : void 0,
								disabled: sessionId === void 0,
								onClick: () => {
									setScope("session");
								},
								children: t("page.scope.session")
							})]
						})]
					}),
					all.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dshgb-page-filters",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: "dshgb-page-filter",
							"data-active": filter === "all" ? "true" : void 0,
							"aria-pressed": filter === "all",
							onClick: () => {
								setFilter("all");
							},
							children: t("page.records.all")
						}), covered.map((category) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: "dshgb-page-filter",
							"data-active": filter === category ? "true" : void 0,
							"aria-pressed": filter === category,
							onClick: () => {
								setFilter(category);
							},
							children: t(`category.${category}`)
						}, category))]
					}),
					list.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(EmptyState, {
						title: all.length === 0 ? t("page.records.empty") : t("page.records.emptyFilter"),
						hint: all.length === 0 ? t("page.records.emptyHint") : void 0
					}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(RecordList, {
						t,
						records: list
					})
				]
			})] });
		}
		/**
		* The label for a session row.
		*
		* The host summarises every conversation with a title, which is what a user
		* recognises in the sidebar; an opaque id is only the fallback for a session
		* the host has not titled yet (or an older host).
		*/
		function sessionLabel(item) {
			if (item.title !== void 0 && item.title !== "") return item.title;
			return item.session.length > 10 ? `…${item.session.slice(-8)}` : item.session;
		}
		function FlowTab({ t, store, seams, sessionId }) {
			const settings = useSettings(store);
			const [observations, setObservations] = (0, react.useState)([]);
			const [sessions, setSessions] = (0, react.useState)([]);
			const [picked, setPicked] = (0, react.useState)(void 0);
			const [autoRefresh, setAutoRefresh] = (0, react.useState)(true);
			const [tick, setTick] = (0, react.useState)(0);
			const effective = (0, react.useMemo)(() => {
				if (picked !== void 0) return picked;
				if (sessionId !== void 0 && sessions.some((item) => item.session === sessionId)) return sessionId;
				return sessions[0]?.session ?? sessionId;
			}, [
				picked,
				sessionId,
				sessions
			]);
			(0, react.useEffect)(() => {
				let alive = true;
				const load = async () => {
					if (!settings.hostObserve) {
						if (alive) {
							setObservations([]);
							setSessions([]);
						}
						return;
					}
					const list = await seams.sessions();
					if (alive) setSessions(list);
					const target = effective;
					if (target === void 0) {
						if (alive) setObservations([]);
						return;
					}
					const obs = await seams.get(target);
					if (alive) setObservations(obs);
				};
				load();
				if (!autoRefresh) return () => {
					alive = false;
				};
				const timer = setInterval(() => {
					load();
				}, FLOW_POLL_MS);
				return () => {
					alive = false;
					clearInterval(timer);
				};
			}, [
				seams,
				effective,
				settings.hostObserve,
				autoRefresh,
				tick
			]);
			const totalItems = observations.reduce((sum, item) => sum + item.total, 0);
			const categories = /* @__PURE__ */ new Set();
			for (const obs of observations) for (const cat of Object.keys(obs.counts)) categories.add(cat);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dshgb-page-stats dshgb-page-stats-3",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dshgb-page-stat",
						"data-tone": "violet",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dshgb-page-stat-icon",
							"aria-hidden": "true",
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(StatIcon, { kind: "seams" })
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dshgb-page-stat-body",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "dshgb-page-stat-value",
								children: observations.length
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "dshgb-page-stat-label",
								children: t("page.flow.statSteps")
							})]
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dshgb-page-stat",
						"data-tone": "amber",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dshgb-page-stat-icon",
							"aria-hidden": "true",
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(StatIcon, { kind: "session" })
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dshgb-page-stat-body",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "dshgb-page-stat-value",
								children: totalItems
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "dshgb-page-stat-label",
								children: t("page.flow.statItems")
							})]
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dshgb-page-stat",
						"data-tone": "blue",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dshgb-page-stat-icon",
							"aria-hidden": "true",
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(StatIcon, { kind: "categories" })
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dshgb-page-stat-body",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "dshgb-page-stat-value",
								children: categories.size
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "dshgb-page-stat-label",
								children: t("page.flow.statCategories")
							})]
						})]
					})
				]
			}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dshgb-page-card",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dshgb-page-section-head",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", { children: t("flow.title") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							className: "dshgb-page-section-sub",
							children: t("flow.note")
						})] }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dshgb-page-flow-actions",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
								type: "button",
								role: "switch",
								"aria-checked": autoRefresh,
								"aria-label": t("privacy.autoRefresh"),
								className: "dshgb-switch",
								onClick: () => {
									setAutoRefresh((value) => !value);
								},
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dshgb-switch-track",
									"aria-hidden": "true",
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: "dshgb-switch-knob" })
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dshgb-switch-label",
									children: t("privacy.autoRefresh")
								})]
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: "dshgb-btn dshgb-page-refresh",
								"aria-label": t("privacy.refresh"),
								onClick: () => {
									setTick((value) => value + 1);
								},
								children: t("privacy.refresh")
							})]
						})]
					}),
					settings.hostObserve && sessions.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dshgb-page-sessions",
						role: "group",
						"aria-label": t("page.flow.sessionPick"),
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dshgb-page-sessions-label",
							children: t("page.flow.sessionPick")
						}), sessions.slice(0, 12).map((item) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "dshgb-page-filter dshgb-page-session",
							"data-active": item.session === effective ? "true" : void 0,
							"aria-pressed": item.session === effective,
							title: item.session,
							onClick: () => {
								setPicked(item.session);
							},
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "dshgb-page-session-title",
								children: sessionLabel(item)
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "dshgb-page-session-count",
								children: item.count
							})]
						}, item.session))]
					}),
					!settings.hostObserve ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(EmptyState, {
						title: t("page.flow.observeOff"),
						hint: t("page.flow.observeOffHint")
					}) : effective === void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(EmptyState, {
						title: t("page.flow.noSession"),
						hint: t("page.flow.noSessionHint")
					}) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [observations.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dshgb-flow-alert",
						role: "alert",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: t("privacy.alert.title") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", { children: t("privacy.alert.body").replace("{n}", String(observations.length)) })]
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(PrivacyFlow, {
						observations,
						t
					})] })
				]
			})] });
		}
		/**
		* The DSHG page.
		* @param props - translator, the four stores and the host session bridge.
		*/
		function GlassboxPage({ t, store, records, dictionary, seams, sessionSource }) {
			const [page, setPage] = (0, react.useState)("overview");
			const update = useUpdateController(t);
			const sessionId = (0, react.useSyncExternalStore)(sessionSource?.subscribe ?? noSubscribe, sessionSource?.get ?? noSession, sessionSource?.get ?? noSession);
			const navigate = (next) => {
				setPage(next);
			};
			const content = (() => {
				switch (page) {
					case "overview": return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(OverviewTab, {
						t,
						store,
						records,
						seams,
						sessionId,
						onNavigate: navigate
					});
					case "records": return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(RecordsTab, {
						t,
						records,
						sessionId
					});
					case "flow": return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(FlowTab, {
						t,
						store,
						seams,
						sessionId
					});
					case "dictionary": return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dshgb-page-card dshgb-page-card-dictionary",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dshgb-page-section-head",
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", { children: t("page.tab.dictionary") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: "dshgb-page-section-sub",
								children: t("page.dictionary.note")
							})] })
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(DictionarySection, {
							t,
							store: dictionary
						})]
					});
					case "settings": return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SettingsSection, {
						t,
						store,
						records,
						update
					});
					case "feedback": return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(FeedbackTab, {
						t,
						fromPage: page
					});
				}
			})();
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dshgb-page dshgb-scope",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("header", {
					className: "dshgb-page-head",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dshgb-page-headtop",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dshgb-page-brand",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "dshgb-page-mark",
								"aria-hidden": "true",
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(GlassboxLogo, { size: 26 })
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dshgb-page-titlewrap",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h1", {
									className: "dshgb-page-title",
									children: t("page.title")
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dshgb-page-sub",
									children: t("page.subtitle")
								})]
							})]
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(UpdateButton, {
							t,
							update
						})]
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("nav", {
						className: "dshgb-page-tabs",
						role: "tablist",
						"aria-label": t("page.title"),
						children: TABS.map((id) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
							type: "button",
							role: "tab",
							className: "dshgb-page-tab",
							"data-active": id === page ? "true" : void 0,
							"aria-selected": id === page,
							onClick: () => {
								navigate(id);
							},
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(TabIcon, { id }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t(TAB_LABEL[id]) })]
						}, id))
					})]
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: "dshgb-page-body",
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "dshgb-page-pane",
						role: "tabpanel",
						children: content
					}, page)
				})]
			});
		}
		/**
		* The header's update affordance.
		*
		* Three states, and never a fourth:
		* - nothing newer → nothing rendered, so an up-to-date install has a quiet header;
		* - a newer version exists → the "更新" pill;
		* - an install is running → a live pill that stays until the page reloads,
		*   carrying the stage's own copy, the measured percentage and the transfer rate.
		*/
		function UpdateButton({ t, update }) {
			const progress = update.progress;
			if (update.updating && progress !== null) {
				const percent = Math.max(4, Math.min(100, Math.round(progress.percent)));
				const stage = progress.stage;
				const label = stage === "restart" ? t("update.restarting") : stage === "install" ? `${t("update.installing")} ${percent}%` : stage === "verify" ? `${t("update.verifying")} ${percent}%` : `${t("update.downloading")} ${percent}%`;
				const rate = stage === "download" && progress.bytesPerSecond !== void 0 ? ` · ${formatRate(progress.bytesPerSecond)}` : "";
				return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dshgb-update dshgb-update-busy",
					role: "status",
					"aria-live": "polite",
					title: progress.message,
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dshgb-update-fill",
							style: { width: `${percent}%` },
							"aria-hidden": "true"
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dshgb-update-spin",
							"aria-hidden": "true"
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
							className: "dshgb-update-label",
							children: [label, rate]
						})
					]
				});
			}
			if (update.info === null) return null;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "dshgb-update",
				onClick: () => {
					update.run();
				},
				title: t("update.tip").replace("{latest}", update.info.latest),
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
					viewBox: "0 0 16 16",
					width: "13",
					height: "13",
					"aria-hidden": "true",
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
						d: "M8 12.5V4M8 4 4.6 7.4M8 4l3.4 3.4",
						fill: "none",
						stroke: "currentColor",
						strokeWidth: "1.6",
						strokeLinecap: "round",
						strokeLinejoin: "round"
					})
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("update.button") })]
			});
		}
		/** Bytes per second as KB/s or MB/s. */
		function formatRate(bytes) {
			if (bytes >= 1048576) return `${(bytes / 1024 / 1024).toFixed(1)} MB/s`;
			return `${Math.max(1, Math.round(bytes / 1024))} KB/s`;
		}
		// src/client/detector/group.ts
		/**
		* Merges hits that share the same category + rule + value into one display
		* row (with `count` and a masked preview), preserving first-seen order.
		*/
		function groupHits(hits) {
			const groups = /* @__PURE__ */ new Map();
			for (const hit of hits) {
				const key = `${hit.category}\u0000${hit.ruleId}\u0000${hit.value}`;
				const existing = groups.get(key);
				if (existing) {
					existing.count += 1;
					existing.hits.push(hit);
					continue;
				}
				groups.set(key, {
					category: hit.category,
					ruleId: hit.ruleId,
					value: hit.value,
					preview: maskValue(hit.category, hit.value),
					count: 1,
					hits: [hit],
					confidence: hit.confidence,
					defaultChecked: hit.defaultChecked,
					...hit.label !== void 0 ? { label: hit.label } : {},
					...hit.reason !== void 0 ? { reason: hit.reason } : {},
					...hit.dictionaryNote !== void 0 ? { dictionaryNote: hit.dictionaryNote } : {}
				});
			}
			return [...groups.values()];
		}
		// src/client/ui/ItemRow.tsx
		/** Locale key for each reason, so the tooltip is translated. */
		const REASON_KEY = {
			checksum: "reason.checksum",
			label: "reason.label",
			prefix: "reason.prefix",
			context: "reason.context",
			entropy: "reason.entropy",
			shape: "reason.shape",
			dictionary: "reason.dictionary"
		};
		/**
		* One row per hit group: checkbox, category, masked preview, and a rule name
		* whose tooltip explains *why* the rule fired — the checksum it verified, the
		* label it matched, the prefix it recognised. Only `group.preview` is ever
		* rendered; the raw hit value stays out of the DOM.
		*/
		function ItemRow({ group, t, defaultChecked, onToggle, onIgnore }) {
			const label = `${t(`category.${group.category}`)} ${group.preview}`;
			const ruleName = group.label ?? group.ruleId;
			const reason = group.reason === void 0 ? void 0 : t(REASON_KEY[group.reason]);
			const tooltip = reason === void 0 ? group.ruleId : `${group.ruleId} · ${reason}`;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dshgb-item",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
					className: "dshgb-item-main",
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
							type: "checkbox",
							defaultChecked,
							"aria-label": label,
							onChange: (event) => onToggle?.(event.target.checked)
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dshgb-item-cat",
							children: t(`category.${group.category}`)
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dshgb-item-value",
							children: group.preview
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dshgb-item-rule",
							title: tooltip,
							children: ruleName
						})
					]
				}), onIgnore !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
					type: "button",
					className: "dshgb-item-ignore",
					title: t("dock.ignoreItemHint"),
					"aria-label": `${t("dock.ignoreItem")} ${label}`,
					onClick: onIgnore,
					children: t("dock.ignoreItem")
				})]
			});
		}
		// src/client/ui/ReceiptCard.tsx
		/**
		* The floating card behind "已脱敏 n 项 · 查看": one table per receipt, each
		* row `masked → placeholder`. Every value on the card is masked or a
		* placeholder — the raw value never reaches this surface (it left the draft
		* the moment the replacement happened).
		*/
		function ReceiptCard({ receipts, t, onClose }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dshgb-receipt",
				role: "dialog",
				"aria-label": t("receipt.title"),
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dshgb-receipt-head",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dshgb-receipt-title",
							children: t("receipt.title")
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: "dshgb-btn",
							onClick: onClose,
							"aria-label": t("dock.collapse"),
							children: t("dock.collapse")
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: "dshgb-receipt-note",
						children: t("receipt.note")
					}),
					receipts.length === 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: "dshgb-receipt-empty",
						children: t("receipt.empty")
					}),
					receipts.map((receipt) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dshgb-receipt-entry",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dshgb-receipt-time",
							children: new Date(receipt.at).toLocaleTimeString()
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("table", {
							className: "dshgb-receipt-table",
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("tbody", { children: receipt.items.map((item, index) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("td", {
									className: "dshgb-receipt-masked",
									children: item.masked
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("td", {
									className: "dshgb-receipt-arrow",
									"aria-hidden": "true",
									children: "→"
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("td", {
									className: "dshgb-receipt-placeholder",
									children: item.placeholder
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("td", {
									className: "dshgb-receipt-cat",
									children: t(`category.${item.category}`)
								})
							] }, index)) })
						})]
					}, receipt.id))
				]
			});
		}
		// src/client/ui/styles.ts
		/**
		* Plugin stylesheet, injected once at load and removed on unload.
		*
		* The bar lives in the composer's input dock as a zero-height seat (like
		* dsh-cost's whale), so it never pushes the composer down and never detaches
		* dsh-cost's edge light from the card's top edge. Tokens fall back to the
		* plugin's own palette when dsh-cost's `--dc-*` tokens are absent, and follow
		* the host's dark-theme attribute.
		*/
		/** Style element marker; one per page. */
		const STYLE_ATTR = "data-dshgb-styles";
		/** The plugin's complete CSS. */
		const GLASSBOX_CSS = `
.dshgb-scope {
  --dshgb-gap: var(--dsh-composer-stack-gap, 6px);
  --dshgb-accent: var(--dc-accent, #4f46e5);
  --dshgb-surface: #ffffff;
  --dshgb-ink: #17181c;
  --dshgb-muted: #8b93a1;
  --dshgb-line: rgba(23, 24, 28, 0.10);
  --dshgb-hover: rgba(23, 24, 28, 0.055);
  --dshgb-shadow: 0 10px 30px rgba(15, 23, 42, 0.12), 0 1px 2px rgba(15, 23, 42, 0.06);
  --dshgb-accent-ink: color-mix(in oklch, var(--dshgb-accent) 78%, var(--dshgb-ink));
  --dshgb-tint: color-mix(in oklch, var(--dshgb-accent) 11%, transparent);
  font-family: inherit;
}
body[data-ds-dark-theme] .dshgb-scope {
  --dshgb-surface: #1b1d24;
  --dshgb-ink: #e9ebf1;
  --dshgb-muted: #878e9c;
  --dshgb-line: rgba(233, 235, 241, 0.12);
  --dshgb-hover: rgba(233, 235, 241, 0.07);
  --dshgb-shadow: 0 10px 30px rgba(0, 0, 0, 0.45), 0 1px 2px rgba(0, 0, 0, 0.3);
}

/* ---- The composer seat ------------------------------------------------- */
.dshgb-seat {
  /* Out of flow: contributes no flex item, so dsh-cost's whale seat and edge
     light stay flush with the card. The bar itself is fixed and anchored by JS. */
  position: absolute;
  left: 0;
  top: 0;
  width: 0;
  height: 0;
  pointer-events: none;
}

.dshgb-bar {
  /* Width comes from the measured composer card: keep padding inside it so the
     bar's edges land exactly on the card's edges. */
  box-sizing: border-box;
  position: fixed;
  /* Fallback before the first measurement; inline styles take over. */
  left: 16px;
  right: 16px;
  bottom: 96px;
  z-index: 4;
  display: flex;
  flex-direction: column;
  padding: 7px 10px 7px 8px;
  border: 1px solid var(--dshgb-line);
  border-radius: 14px;
  background: var(--dshgb-surface);
  box-shadow: 0 12px 32px rgba(15, 23, 42, 0.10), 0 2px 6px rgba(15, 23, 42, 0.05);
  color: var(--dshgb-ink);
  font-size: 12.5px;
  line-height: 1.45;
  pointer-events: auto;
  overflow: hidden;
  backdrop-filter: saturate(1.2) blur(12px);
  animation: dshgb-rise 0.18s cubic-bezier(0.22, 1, 0.36, 1);
}
body[data-ds-dark-theme] .dshgb-bar {
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.45), 0 2px 6px rgba(0, 0, 0, 0.3);
}
.dshgb-bar[data-whale="true"] { padding-right: 64px; }
@keyframes dshgb-rise {
  from { opacity: 0; transform: translateY(6px) scale(0.995); }
  to { opacity: 1; transform: none; }
}
@media (prefers-reduced-motion: reduce) {
  .dshgb-bar { animation: none; }
}

.dshgb-row {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 24px;
}
.dshgb-shield {
  flex: none;
  width: 24px;
  height: 24px;
  display: grid;
  place-items: center;
  border-radius: 8px;
  background: var(--dshgb-tint);
  color: var(--dshgb-accent);
}
.dshgb-shield svg { width: 15px; height: 15px; display: block; }

.dshgb-head {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px 8px;
}
.dshgb-title { font-weight: 600; white-space: nowrap; }
.dshgb-chips { display: inline-flex; flex-wrap: wrap; gap: 4px; }
.dshgb-chip {
  display: inline-flex;
  align-items: center;
  padding: 1px 7px;
  border-radius: 999px;
  background: var(--dshgb-tint);
  color: var(--dshgb-accent-ink);
  font-size: 11px;
  white-space: nowrap;
}
.dshgb-muted { color: var(--dshgb-muted); }
.dshgb-body {
  margin: 8px 0 2px 34px;
  padding-top: 8px;
  border-top: 1px solid var(--dshgb-line);
}
.dshgb-hint { margin-top: 3px; color: var(--dshgb-muted); font-size: 11.5px; }
.dshgb-hint.is-notice { color: var(--dshgb-accent-ink); }

.dshgb-actions { display: flex; align-items: center; gap: 4px; flex: none; }
.dshgb-btn {
  height: 24px;
  padding: 0 9px;
  border: 1px solid transparent;
  border-radius: 7px;
  background: transparent;
  color: var(--dshgb-muted);
  font: inherit;
  font-size: 11.5px;
  line-height: 1;
  cursor: pointer;
  white-space: nowrap;
}
.dshgb-btn:hover { background: var(--dshgb-hover); color: var(--dshgb-ink); }
.dshgb-btn:focus-visible {
  outline: 2px solid var(--dshgb-accent);
  outline-offset: 1px;
}
.dshgb-btn[disabled] { opacity: 0.45; cursor: default; }
.dshgb-btn[disabled]:hover { background: transparent; color: var(--dshgb-muted); }
.dshgb-btn-primary {
  background: var(--dshgb-accent);
  color: #fff;
  font-weight: 600;
}
.dshgb-btn-primary:hover {
  background: color-mix(in oklch, var(--dshgb-accent) 88%, #000);
  color: #fff;
}

.dshgb-list {
  margin-top: 6px;
  display: flex;
  flex-direction: column;
  gap: 1px;
  max-height: 176px;
  overflow-y: auto;
}
.dshgb-item {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 2px 4px 2px 6px;
  border-radius: 7px;
}
.dshgb-item:hover { background: var(--dshgb-hover); }
.dshgb-item-main {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 2px 0;
  cursor: pointer;
}
.dshgb-item input {
  flex: none;
  width: 13px;
  height: 13px;
  margin: 0;
  accent-color: var(--dshgb-accent);
  cursor: pointer;
}
.dshgb-item-cat { font-weight: 600; }
.dshgb-item-value {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 11.5px;
  color: var(--dshgb-muted);
}
.dshgb-item-rule {
  margin-left: auto;
  font-size: 10.5px;
  color: color-mix(in oklch, var(--dshgb-muted) 70%, transparent);
  cursor: help;
  text-decoration: underline dotted transparent;
  text-underline-offset: 2px;
}
.dshgb-item-rule:hover {
  color: var(--dshgb-muted);
  text-decoration-color: color-mix(in oklch, var(--dshgb-muted) 50%, transparent);
}
/* Per-item ignore: quiet until the row is hovered, then a small ghost button. */
.dshgb-item-ignore {
  flex: none;
  height: 20px;
  padding: 0 7px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: color-mix(in oklch, var(--dshgb-muted) 80%, transparent);
  font: inherit;
  font-size: 10.5px;
  line-height: 1;
  cursor: pointer;
  opacity: 0;
  transition: opacity 0.12s ease;
}
.dshgb-item:hover .dshgb-item-ignore,
.dshgb-item-ignore:focus-visible { opacity: 1; }
.dshgb-item-ignore:hover { background: var(--dshgb-hover); color: var(--dshgb-ink); }
.dshgb-item-ignore:focus-visible { outline: 2px solid var(--dshgb-accent); outline-offset: 1px; }
.dshgb-apply-inline { margin-top: 6px; align-self: flex-start; }

/* ---- Composer badge (beside the send button) ---------------------------- */
.dshgb-badge {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  height: 24px;
  padding: 0 5px;
  border-radius: 7px;
  color: color-mix(in oklch, var(--dshgb-muted) 85%, transparent);
  font-size: 11px;
  font-weight: 600;
  line-height: 1;
  cursor: default;
  user-select: none;
}
.dshgb-badge svg { width: 15px; height: 15px; display: block; }
.dshgb-badge[data-risky="true"] {
  color: var(--dshgb-accent-ink);
  background: var(--dshgb-tint);
}
.dshgb-badge-count {
  font-variant-numeric: tabular-nums;
  min-width: 9px;
  text-align: center;
}

/* ---- Privacy flow (dependency-graph canvas) ------------------------------ */
.dshgb-flow {
  margin-top: 18px;
  border: 1px solid var(--dshgb-line);
  border-radius: 12px;
  background: var(--dshgb-surface);
  overflow: hidden;
}
.dshgb-flow-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  padding: 14px 16px 12px;
}
.dshgb-flow-head h4 { margin: 0; font-size: 13.5px; font-weight: 600; }
.dshgb-flow-meta {
  flex: none;
  color: var(--dshgb-muted);
  font-size: 11px;
  font-variant-numeric: tabular-nums;
  padding-top: 2px;
}
.dshgb-flow-note { margin: 4px 0 0; color: var(--dshgb-muted); font-size: 11.5px; }

/* The canvas: dot grid, drag-to-pan, wheel-zoom with Ctrl/Meta, clipped. */
.dshgb-flow-canvas {
  position: relative;
  height: 420px;
  overflow: hidden;
  border-top: 1px solid var(--dshgb-line);
  background-color: var(--dshgb-surface-subtle, #fbfcfe);
  background-image: radial-gradient(circle, #d9ddea 1px, transparent 1px);
  background-size: 18px 18px;
  cursor: grab;
  touch-action: none;
  user-select: none;
}
.dshgb-flow-canvas:active { cursor: grabbing; }
.dshgb-flow-stage {
  position: absolute;
  left: 0;
  top: 0;
  transform-origin: 0 0;
  will-change: transform;
}
/* A short graph is centred by the component's own offset; a wide one starts
   at the top-left so the first lane label is never clipped. */
.dshgb-flow-edges { position: absolute; left: 0; top: 0; overflow: visible; }
/* Lane labels live in a fixed overlay, not in the pannable SVG: an SVG label
   moves with the graph and gets clipped at the stage edge. */
.dshgb-flow-lanelabel {
  position: absolute;
  left: 0;
  width: 66px;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 1px;
  padding-right: 6px;
  pointer-events: none;
  text-align: right;
}
.dshgb-flow-lanename {
  font-size: 9.5px;
  font-weight: 600;
  color: var(--dshgb-muted);
  white-space: nowrap;
}
.dshgb-flow-lanemeta {
  font-size: 8.5px;
  color: color-mix(in oklch, var(--dshgb-muted) 70%, transparent);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.dshgb-flow-edgelabel {
  font-size: 9px;
  fill: #98a2b3;
  font-family: inherit;
  pointer-events: none;
}

/* Node card: white, soft border, tinted glyph square, kind over name — the
   shape the dependency graph uses for a plugin or service. */
.dshgb-flow-node {
  position: absolute;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 10px 0 9px;
  border: 1px solid var(--dshgb-line);
  border-radius: 10px;
  background: var(--dshgb-surface);
  box-shadow: 0 1px 2px rgba(16, 24, 40, 0.06);
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition: box-shadow 0.16s ease, border-color 0.16s ease;
}
.dshgb-flow-node:hover { box-shadow: 0 2px 8px rgba(16, 24, 40, 0.1); }
.dshgb-flow-node:focus-visible { outline: 2px solid var(--dshgb-accent); outline-offset: 2px; }
.dshgb-flow-glyph {
  display: grid;
  place-items: center;
  flex: none;
  width: 26px;
  height: 26px;
  border-radius: 8px;
}
.dshgb-flow-glyph svg { width: 14px; height: 14px; display: block; }
.dshgb-flow-glyph-sm { width: 22px; height: 22px; border-radius: 6px; }
.dshgb-flow-glyph-sm svg { width: 12px; height: 12px; }
.dshgb-flow-body { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 1px; }
.dshgb-flow-kind {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 9.5px;
  font-weight: 600;
  letter-spacing: 0.02em;
  white-space: nowrap;
}
.dshgb-flow-badge {
  padding: 0 4px;
  border-radius: 4px;
  background: #ffe4e6;
  color: #be123c;
  font-size: 8.5px;
}
.dshgb-flow-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 11px;
  color: var(--dshgb-ink);
}
.dshgb-flow-count {
  flex: none;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: var(--dshgb-muted);
  font-size: 10px;
  font-variant-numeric: tabular-nums;
}
.dshgb-flow-dot { width: 6px; height: 6px; border-radius: 50%; flex: none; display: inline-block; }

/* Legend pills, top-left, exactly the dependency graph's shape. */
.dshgb-flow-legend {
  position: absolute;
  left: 12px;
  top: 12px;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  pointer-events: none;
  max-width: calc(100% - 24px);
}
.dshgb-flow-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 8px;
  border: 1px solid var(--dshgb-line);
  border-radius: 999px;
  background: color-mix(in oklch, var(--dshgb-surface) 88%, transparent);
  backdrop-filter: blur(6px);
  font-size: 9.5px;
  font-weight: 500;
  letter-spacing: 0.02em;
}
.dshgb-flow-pilldot { width: 5px; height: 5px; border-radius: 50%; flex: none; }

/* Controls, bottom-left: a vertical stack of three square buttons. */
.dshgb-flow-controls {
  position: absolute;
  left: 12px;
  bottom: 12px;
  display: flex;
  flex-direction: column;
  border: 1px solid var(--dshgb-line);
  border-radius: 9px;
  background: var(--dshgb-surface);
  box-shadow: 0 1px 3px rgba(16, 24, 40, 0.08);
  overflow: hidden;
}
.dshgb-flow-controls button {
  width: 26px;
  height: 26px;
  border: 0;
  background: transparent;
  color: var(--dshgb-muted);
  font: inherit;
  font-size: 14px;
  line-height: 1;
  cursor: pointer;
  display: grid;
  place-items: center;
}
.dshgb-flow-controls button + button { border-top: 1px solid var(--dshgb-line); }
.dshgb-flow-controls button:hover { background: var(--dshgb-hover); color: var(--dshgb-ink); }
.dshgb-flow-controls button:focus-visible { outline: 2px solid var(--dshgb-accent); outline-offset: -2px; }
.dshgb-flow-fit svg { width: 13px; height: 13px; }

/* Selected-node card, top-right under the legend: bottom-right is where the
   newest steps are, and the card would cover them. */
.dshgb-flow-detail {
  position: absolute;
  right: 12px;
  top: 52px;
  width: min(300px, calc(100% - 24px));
  padding: 10px 12px 12px;
  border: 1px solid var(--dshgb-line);
  border-radius: 11px;
  background: color-mix(in oklch, var(--dshgb-surface) 97%, transparent);
  backdrop-filter: blur(14px);
  box-shadow: 0 8px 24px rgba(16, 24, 40, 0.14);
}
.dshgb-flow-detailhead {
  display: flex;
  align-items: center;
  gap: 8px;
  padding-bottom: 7px;
  border-bottom: 1px solid var(--dshgb-line);
}
.dshgb-flow-detailtitle {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 11.5px;
  font-weight: 600;
}
.dshgb-flow-close {
  flex: none;
  width: 18px;
  height: 18px;
  border: 0;
  border-radius: 5px;
  background: transparent;
  color: var(--dshgb-muted);
  font-size: 14px;
  line-height: 1;
  cursor: pointer;
}
.dshgb-flow-close:hover { background: var(--dshgb-hover); color: var(--dshgb-ink); }
.dshgb-flow-props { margin: 9px 0 0; display: grid; gap: 4px; }
.dshgb-flow-props > div {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
  font-size: 10.5px;
}
.dshgb-flow-props dt { color: var(--dshgb-muted); }
.dshgb-flow-props dd { margin: 0; font-variant-numeric: tabular-nums; text-align: right; }
.dshgb-flow-props dd[data-error="true"] { color: #be123c; font-weight: 600; }
.dshgb-flow-breakdown { margin-top: 10px; display: grid; gap: 5px; }
.dshgb-flow-bar {
  display: grid;
  grid-template-columns: minmax(50px, auto) 1fr 28px;
  align-items: center;
  gap: 7px;
  font-size: 10.5px;
}
.dshgb-flow-barlabel { white-space: nowrap; }
.dshgb-flow-bartrack {
  height: 5px;
  border-radius: 999px;
  background: color-mix(in oklch, var(--dshgb-muted) 14%, transparent);
  overflow: hidden;
}
.dshgb-flow-barfill { display: block; height: 100%; border-radius: 999px; }
.dshgb-flow-barvalue { text-align: right; color: var(--dshgb-muted); font-variant-numeric: tabular-nums; }

/* Totals under the canvas: what crossed this session, by category. */
.dshgb-flow-totals {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 16px;
  margin: 0;
  padding: 10px 16px 12px;
  border-top: 1px solid var(--dshgb-line);
  font-size: 11px;
}
.dshgb-flow-totals > div { display: flex; align-items: center; gap: 6px; }
.dshgb-flow-totals dt {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: var(--dshgb-muted);
}
.dshgb-flow-totals dd { margin: 0; font-variant-numeric: tabular-nums; }

/* ---- Privacy workflow (waterfall + detail pane) -------------------------- */
.dshgb-workflow {
  margin-top: 18px;
  border: 1px solid var(--dshgb-line);
  border-radius: 12px;
  background: var(--dshgb-surface);
  overflow: hidden;
}
.dshgb-workflow-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  padding: 14px 16px 0;
}
.dshgb-workflow-head h4 { margin: 0; font-size: 13.5px; font-weight: 600; }
.dshgb-workflow-meta {
  flex: none;
  color: var(--dshgb-muted);
  font-size: 11px;
  font-variant-numeric: tabular-nums;
  padding-top: 2px;
}
.dshgb-workflow-note { margin: 4px 0 0; color: var(--dshgb-muted); font-size: 11.5px; }

.dshgb-workflow-filters {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  padding: 12px 16px;
  border-bottom: 1px solid var(--dshgb-line);
}
.dshgb-workflow-filter {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 10px;
  border: 1px solid var(--dshgb-line);
  border-radius: 999px;
  background: transparent;
  color: var(--dshgb-muted);
  font: inherit;
  font-size: 11px;
  cursor: pointer;
  transition: background 0.12s ease, color 0.12s ease, border-color 0.12s ease;
}
.dshgb-workflow-filter:hover { color: var(--dshgb-ink); border-color: var(--dshgb-muted); }
.dshgb-workflow-filter[data-active="true"] {
  background: var(--dshgb-accent);
  border-color: var(--dshgb-accent);
  color: #fff;
}
.dshgb-workflow-filter[data-active="true"] .dshgb-workflow-dot { background: #fff !important; }
.dshgb-workflow-dot { width: 7px; height: 7px; border-radius: 50%; flex: none; }

/* Two panes on a wide tab, stacked on a narrow one. The list keeps its own
   scroll so the detail pane stays put while you walk the timeline. */
.dshgb-workflow-body { display: flex; align-items: stretch; min-height: 0; }
.dshgb-workflow-list { flex: 1 1 auto; min-width: 0; padding: 8px 12px 12px; }
.dshgb-workflow-body[data-has-detail="true"] .dshgb-workflow-list {
  border-right: 1px solid var(--dshgb-line);
}
@media (max-width: 860px) {
  .dshgb-workflow-body { flex-direction: column; }
  .dshgb-workflow-body[data-has-detail="true"] .dshgb-workflow-list {
    border-right: 0;
    border-bottom: 1px solid var(--dshgb-line);
  }
}

.dshgb-workflow-turn { margin-top: 8px; }
.dshgb-workflow-turn:first-child { margin-top: 0; }
.dshgb-workflow-turnhead {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 2px 4px 4px;
  color: var(--dshgb-ink);
  font-size: 11px;
  font-weight: 600;
}
.dshgb-workflow-turnmeta { color: var(--dshgb-muted); font-weight: 400; }
.dshgb-workflow-turnline {
  flex: 1 1 auto;
  height: 1px;
  background: var(--dshgb-line);
}

.dshgb-workflow-rows { list-style: none; margin: 0; padding: 0; }
.dshgb-workflow-row { border-radius: 8px; }
.dshgb-workflow-row[data-open="true"] {
  background: color-mix(in oklch, var(--dshgb-accent) 9%, transparent);
  box-shadow: inset 2px 0 0 var(--dshgb-accent);
}
.dshgb-workflow-line {
  display: grid;
  grid-template-columns: 62px auto minmax(0, 88px) minmax(60px, 1fr) 34px 58px;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 5px 6px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--dshgb-ink);
  font: inherit;
  font-size: 11.5px;
  text-align: left;
  cursor: pointer;
}
.dshgb-workflow-line:hover { background: var(--dshgb-hover); }
.dshgb-workflow-line:focus-visible { outline: 2px solid var(--dshgb-accent); outline-offset: -2px; }
.dshgb-workflow-time {
  color: var(--dshgb-muted);
  font-variant-numeric: tabular-nums;
  font-size: 10.5px;
}
.dshgb-workflow-kind {
  justify-self: start;
  padding: 1px 7px;
  border-radius: 5px;
  font-size: 10.5px;
  font-weight: 600;
  white-space: nowrap;
  color: var(--kind, #5b6275);
  background: color-mix(in oklch, var(--kind, #98a0b3) 14%, transparent);
}
.dshgb-workflow-kind[data-error="true"] {
  color: #a82445;
  background: #fde5ea;
}
.dshgb-workflow-tool {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 10.5px;
  color: var(--dshgb-muted);
}
/* The time axis: a hairline with a marker at the step's real offset. */
.dshgb-workflow-axis {
  position: relative;
  height: 14px;
  min-width: 0;
}
.dshgb-workflow-axis::before {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  top: 50%;
  height: 1px;
  background: color-mix(in oklch, var(--dshgb-muted) 22%, transparent);
}
.dshgb-workflow-marker {
  position: absolute;
  top: 50%;
  width: 9px;
  height: 9px;
  margin-left: -4.5px;
  margin-top: -4.5px;
  border-radius: 50%;
  box-shadow: 0 0 0 2px var(--dshgb-surface);
}
.dshgb-workflow-count {
  text-align: right;
  font-variant-numeric: tabular-nums;
  font-weight: 600;
  font-size: 11px;
}
.dshgb-workflow-gap {
  text-align: right;
  color: var(--dshgb-muted);
  font-variant-numeric: tabular-nums;
  font-size: 10px;
}
.dshgb-workflow-empty { color: var(--dshgb-muted); font-size: 11.5px; padding: 8px 4px; }

/* Detail pane: the selected step, its properties, and the category breakdown. */
.dshgb-workflow-detail {
  flex: 0 0 clamp(240px, 38%, 380px);
  min-width: 0;
  padding: 12px 14px 16px;
  background: color-mix(in oklch, var(--dshgb-muted) 4%, transparent);
  overflow-y: auto;
}
.dshgb-workflow-detailhead {
  display: flex;
  align-items: center;
  gap: 8px;
  padding-bottom: 8px;
  border-bottom: 1px solid var(--dshgb-line);
}
.dshgb-workflow-detailtitle {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 11.5px;
  font-weight: 600;
}
.dshgb-workflow-detailclose {
  flex: none;
  width: 20px;
  height: 20px;
  border: 0;
  border-radius: 5px;
  background: transparent;
  color: var(--dshgb-muted);
  font-size: 15px;
  line-height: 1;
  cursor: pointer;
}
.dshgb-workflow-detailclose:hover { background: var(--dshgb-hover); color: var(--dshgb-ink); }
.dshgb-workflow-props {
  margin: 10px 0 0;
  display: grid;
  gap: 5px;
}
.dshgb-workflow-props > div {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
  font-size: 11px;
}
.dshgb-workflow-props dt { color: var(--dshgb-muted); }
.dshgb-workflow-props dd {
  margin: 0;
  font-variant-numeric: tabular-nums;
  text-align: right;
}
.dshgb-workflow-props dd[data-error="true"] { color: #a82445; font-weight: 600; }

.dshgb-workflow-breakdown { margin-top: 14px; }
.dshgb-workflow-breakdownhead {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
  font-size: 11px;
  font-weight: 600;
  padding-bottom: 6px;
  border-bottom: 1px solid var(--dshgb-line);
}
.dshgb-workflow-breakdownsum { color: var(--dshgb-muted); font-weight: 400; }
.dshgb-workflow-bar {
  display: grid;
  grid-template-columns: minmax(52px, auto) 1fr 32px;
  align-items: center;
  gap: 8px;
  padding-top: 6px;
  font-size: 11px;
}
.dshgb-workflow-barlabel { color: var(--dshgb-ink); white-space: nowrap; }
.dshgb-workflow-bartrack {
  height: 6px;
  border-radius: 999px;
  background: color-mix(in oklch, var(--dshgb-muted) 14%, transparent);
  overflow: hidden;
}
.dshgb-workflow-barfill { display: block; height: 100%; border-radius: 999px; }
.dshgb-workflow-barvalue {
  text-align: right;
  color: var(--dshgb-muted);
  font-variant-numeric: tabular-nums;
}
.dshgb-workflow-detailnote {
  margin: 14px 0 0;
  padding-top: 10px;
  border-top: 1px solid var(--dshgb-line);
  color: var(--dshgb-muted);
  font-size: 10.5px;
  line-height: 1.5;
}

/* ---- Privacy view (session tab) ------------------------------------------ */
.dshgb-privacy-view {
  /* The host's view area is a flex column that fills the tab; the view has to
     take that height and own its scrolling, or short content floats at the top
     of a tall pane and long content overflows without a scrollbar. */
  flex: 1 1 0;
  min-height: 0;
  overflow-y: auto;
  /* Symmetric padding so a wide pane centres the column and a narrow one keeps
     breathing room; the host's views use the same 24px rhythm. */
  padding: 20px 24px 32px;
  box-sizing: border-box;
  color: var(--dshgb-ink);
  font-size: 13px;
  line-height: 1.55;
}
/* No max-width: the host's own views (轨迹) fill the pane at any width, and a
   centred fixed column reads as a different product bolted into the tab. The
   inner box exists only to group content; it inherits the full width. */
.dshgb-privacy-inner {
  width: 100%;
}
.dshgb-privacy-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.dshgb-privacy-head h3 { margin: 0; font-size: 15px; font-weight: 600; }
.dshgb-privacy-empty { color: var(--dshgb-muted); }
.dshgb-privacy-summary { margin: 6px 0 0; color: var(--dshgb-muted); font-size: 12px; }
.dshgb-privacy-chips { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
.dshgb-privacy-timeline {
  list-style: none;
  margin: 14px 0 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.dshgb-privacy-entry {
  padding: 10px 12px;
  border: 1px solid var(--dshgb-line);
  border-radius: 10px;
  background: var(--dshgb-surface);
}
.dshgb-privacy-time { color: var(--dshgb-muted); font-size: 11px; }
.dshgb-privacy-via {
  margin-left: 8px;
  color: var(--dshgb-muted);
  font-size: 11px;
}
.dshgb-privacy-items { list-style: none; margin: 6px 0 0; padding: 0; display: flex; flex-direction: column; gap: 3px; }
.dshgb-privacy-items li { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.dshgb-privacy-cat { font-weight: 600; font-size: 12px; }
.dshgb-privacy-preview {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 11.5px;
  color: var(--dshgb-muted);
}
.dshgb-privacy-arrow { color: var(--dshgb-muted); }
.dshgb-privacy-placeholder { font-size: 12px; font-weight: 600; }

/* ---- Privacy view: alert, seam state, auto-refresh ---------------------- */
.dshgb-privacy-actions { display: flex; align-items: center; gap: 10px; }
/* A switch, not a checkbox: the native box reads as "form field" and its
   platform styling is the one thing that never matches the surrounding UI. */
.dshgb-switch {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 2px;
  border: 0;
  background: none;
  color: var(--dshgb-muted);
  font: inherit;
  font-size: 11.5px;
  cursor: pointer;
  user-select: none;
  border-radius: 6px;
}
.dshgb-switch:hover .dshgb-switch-label { color: var(--dshgb-ink); }
.dshgb-switch:focus-visible { outline: 2px solid var(--dshgb-accent); outline-offset: 2px; }
.dshgb-switch-track {
  position: relative;
  flex: none;
  width: 26px;
  height: 15px;
  border-radius: 999px;
  background: color-mix(in oklch, var(--dshgb-muted) 32%, transparent);
  transition: background 0.16s ease;
}
.dshgb-switch-knob {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 11px;
  height: 11px;
  border-radius: 50%;
  background: var(--dshgb-surface);
  box-shadow: 0 1px 2px color-mix(in oklch, #000 22%, transparent);
  transition: transform 0.16s ease;
}
.dshgb-switch[aria-checked="true"] .dshgb-switch-track {
  background: var(--dshgb-accent);
}
.dshgb-switch[aria-checked="true"] .dshgb-switch-knob {
  transform: translateX(11px);
}
.dshgb-switch[aria-checked="true"] .dshgb-switch-label { color: var(--dshgb-ink); }
.dshgb-privacy-alert {
  margin-top: 12px;
  padding: 10px 12px;
  border: 1px solid color-mix(in oklch, var(--dshgb-accent) 35%, transparent);
  border-radius: 10px;
  background: color-mix(in oklch, var(--dshgb-accent) 8%, transparent);
}
.dshgb-privacy-alert strong { display: block; font-size: 12.5px; }
.dshgb-privacy-alert p { margin: 4px 0 0; color: var(--dshgb-muted); font-size: 11.5px; }
.dshgb-privacy-seam {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  padding: 4px 6px;
  border-radius: 7px;
}
.dshgb-privacy-seam[data-unhandled="true"] {
  background: color-mix(in oklch, var(--dshgb-accent) 7%, transparent);
}
.dshgb-privacy-seamcount { color: var(--dshgb-muted); font-size: 11.5px; }
.dshgb-privacy-seamstate {
  margin-left: auto;
  font-size: 10.5px;
  padding: 1px 6px;
  border-radius: 999px;
}
.dshgb-privacy-seamstate[data-bound="true"] {
  color: var(--dshgb-muted);
  background: color-mix(in oklch, var(--dshgb-muted) 12%, transparent);
}
.dshgb-privacy-seamstate[data-bound="false"] {
  color: var(--dshgb-accent-ink);
  background: var(--dshgb-tint);
  font-weight: 600;
}
.dshgb-privacy-bound {
  margin-left: 8px;
  font-size: 10.5px;
  color: var(--dshgb-muted);
  border-bottom: 1px dotted currentColor;
  cursor: help;
}

/* ---- Receipt card -------------------------------------------------------- */
.dshgb-receipt {
  margin-top: 8px;
  padding: 10px 12px;
  border: 1px solid var(--dshgb-line);
  border-radius: 10px;
  background: color-mix(in oklch, var(--dshgb-surface) 96%, var(--dshgb-ink));
}
.dshgb-receipt-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.dshgb-receipt-title { font-weight: 600; }
.dshgb-receipt-note {
  margin: 4px 0 0;
  color: var(--dshgb-muted);
  font-size: 11px;
}
.dshgb-receipt-empty { margin: 6px 0 0; color: var(--dshgb-muted); font-size: 12px; }
.dshgb-receipt-entry { margin-top: 8px; }
.dshgb-receipt-time { color: var(--dshgb-muted); font-size: 10.5px; margin-bottom: 3px; }
.dshgb-receipt-table { width: 100%; border-collapse: collapse; font-size: 11.5px; }
.dshgb-receipt-table td { padding: 2px 4px; }
.dshgb-receipt-masked {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  color: var(--dshgb-muted);
}
.dshgb-receipt-arrow { color: var(--dshgb-muted); width: 16px; text-align: center; }
.dshgb-receipt-placeholder { font-weight: 600; }
.dshgb-receipt-cat {
  text-align: right;
  color: color-mix(in oklch, var(--dshgb-muted) 75%, transparent);
  font-size: 10.5px;
}

/* ---- Dictionary manager ------------------------------------------------- */
.dshgb-dictionary { display: flex; flex-direction: column; gap: 8px; }
.dshgb-dictionary-list {
  list-style: none;
  margin: 0;
  padding: 0;
  max-height: 160px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.dshgb-dictionary-list li {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 3px 6px;
  border-radius: 6px;
}
.dshgb-dictionary-list li:hover { background: var(--dshgb-hover); }
.dshgb-dictionary-value { font-weight: 600; }
.dshgb-dictionary-cat { color: var(--dshgb-muted); font-size: 11px; }
.dshgb-dictionary-note {
  color: color-mix(in oklch, var(--dshgb-muted) 80%, transparent);
  font-size: 11px;
}
.dshgb-dictionary-remove {
  margin-left: auto;
  width: 18px;
  height: 18px;
  border: 0;
  border-radius: 5px;
  background: transparent;
  color: var(--dshgb-muted);
  font-size: 13px;
  line-height: 1;
  cursor: pointer;
}
.dshgb-dictionary-remove:hover { background: var(--dshgb-hover); color: var(--dshgb-ink); }
.dshgb-dictionary-empty { margin: 0; color: var(--dshgb-muted); font-size: 12px; }
.dshgb-dictionary-add { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.dshgb-dictionary-input, .dshgb-dictionary-note, .dshgb-dictionary-cat-select {
  height: 26px;
  padding: 0 8px;
  border: 1px solid var(--dshgb-line);
  border-radius: 7px;
  background: var(--dshgb-surface);
  color: var(--dshgb-ink);
  font: inherit;
  font-size: 12px;
}
.dshgb-dictionary-input { flex: 1 1 140px; }
.dshgb-dictionary-note { flex: 1 1 110px; }
.dshgb-dictionary-cat-select { flex: 0 0 auto; }
.dshgb-dictionary-error { margin: 0; color: var(--dshgb-accent-ink); font-size: 11.5px; }
.dshgb-dictionary-io { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.dshgb-dictionary-count { margin-left: auto; color: var(--dshgb-muted); font-size: 11px; }

/* ---- Header update affordance ------------------------------------------- */
.dshgb-page-headtop {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  min-width: 0;
}
/* Nothing renders without a newer version, so the pill is only ever visible
   when it has something to say. */
.dshgb-update {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  flex: none;
  height: 26px;
  padding: 0 11px;
  border: 1px solid color-mix(in oklch, var(--dshgb-accent) 30%, transparent);
  border-radius: 999px;
  background: var(--dshgb-tint);
  color: var(--dshgb-accent-ink);
  font: inherit;
  font-size: 11.5px;
  font-weight: 600;
  line-height: 1;
  white-space: nowrap;
  cursor: pointer;
  overflow: hidden;
  transition: border-color 0.15s ease, background 0.15s ease;
}
.dshgb-update:hover { border-color: var(--dshgb-accent); }
.dshgb-update:focus-visible { outline: 2px solid var(--dshgb-accent); outline-offset: 2px; }
.dshgb-update svg { display: block; flex: none; }
.dshgb-update-busy { cursor: default; }
.dshgb-update-busy:hover { border-color: color-mix(in oklch, var(--dshgb-accent) 30%, transparent); }
/* The fill sits behind the label so the percentage stays readable. */
.dshgb-update-fill {
  position: absolute;
  inset: 0 auto 0 0;
  background: var(--dshgb-accent);
  opacity: 0.18;
  transition: width 0.5s ease;
  pointer-events: none;
}
.dshgb-update-label { position: relative; font-variant-numeric: tabular-nums; }

/* ---- About block --------------------------------------------------------- */
.dshgb-about { position: relative; }
.dshgb-about-rows { margin: 0 0 10px; display: grid; gap: 6px; }
.dshgb-about-rows > div {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  font-size: 12.5px;
}
.dshgb-about-rows dt { color: var(--dshgb-muted); }
.dshgb-about-rows dd { margin: 0; text-align: right; }
.dshgb-about-version { display: inline-flex; align-items: baseline; gap: 8px; font-variant-numeric: tabular-nums; font-weight: 600; }
.dshgb-about-percent { color: var(--dshgb-accent-ink); font-size: 10.5px; font-weight: 700; }
.dshgb-about-progress {
  position: relative;
  margin-bottom: 10px;
  height: 22px;
  border-radius: 6px;
  background: color-mix(in oklch, var(--dshgb-muted) 12%, transparent);
  overflow: hidden;
}
.dshgb-about-progress-fill {
  position: absolute;
  inset: 0 auto 0 0;
  background: color-mix(in oklch, var(--dshgb-accent) 35%, transparent);
  transition: width 0.5s ease;
}
.dshgb-about-progress-text {
  position: relative;
  display: block;
  padding: 4px 8px;
  font-size: 11px;
  line-height: 14px;
  color: var(--dshgb-ink);
}
.dshgb-about-actions { display: flex; flex-wrap: wrap; gap: 8px; }
.dshgb-about-update {
  border-color: var(--dshgb-accent);
  background: var(--dshgb-accent);
  color: #fff;
  font-weight: 600;
}
.dshgb-about-update:hover { background: color-mix(in oklch, var(--dshgb-accent) 88%, #000); }
.dshgb-about-update[disabled] { opacity: 0.6; }
.dshgb-about-message { margin: 8px 0 0; color: var(--dshgb-muted); font-size: 11.5px; }

/* ---- Settings section -------------------------------------------------- */
.dshgb-settings {
  display: flex;
  flex-direction: column;
  gap: 14px;
  max-width: 640px;
  color: var(--dshgb-ink);
  font-size: 13px;
  line-height: 1.5;
}
.dshgb-settings h2 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  letter-spacing: -0.01em;
}
.dshgb-settings fieldset {
  margin: 0;
  padding: 10px 12px;
  border: 1px solid var(--dshgb-line);
  border-radius: 10px;
  background: color-mix(in oklch, var(--dshgb-surface) 96%, var(--dshgb-ink));
}
.dshgb-settings legend {
  padding: 0 4px;
  color: var(--dshgb-muted);
  font-size: 11.5px;
  font-weight: 600;
}
.dshgb-settings label {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 3px 0;
  cursor: pointer;
}
.dshgb-settings input[type="checkbox"],
.dshgb-settings input[type="radio"] {
  width: 14px;
  height: 14px;
  margin: 0;
  accent-color: var(--dshgb-accent);
  cursor: pointer;
}
.dshgb-settings select {
  margin-left: auto;
  min-width: 160px;
  padding: 4px 8px;
  border: 1px solid var(--dshgb-line);
  border-radius: 7px;
  background: var(--dshgb-surface);
  color: var(--dshgb-ink);
  font: inherit;
  font-size: 12.5px;
}
.dshgb-settings-btn {
  height: 28px;
  padding: 0 12px;
  border: 1px solid var(--dshgb-line);
  border-radius: 8px;
  background: var(--dshgb-surface);
  color: var(--dshgb-ink);
  font: inherit;
  font-size: 12.5px;
  cursor: pointer;
}
.dshgb-settings-btn:hover { background: var(--dshgb-hover); }
.dshgb-settings-btn[disabled] { opacity: 0.45; cursor: default; }
.dshgb-settings-status { color: var(--dshgb-muted); font-size: 12px; }

/* ---- DSHG page --------------------------------------------------------- */
.dshgb-page {
  --dshgb-page-bg: #f5f6fa;
  --dshgb-ease: cubic-bezier(0.2, 0.9, 0.25, 1);
  --dshgb-ring-track: color-mix(in oklch, var(--dshgb-ink) 8%, transparent);
  --dshgb-shadow-card: 0 1px 2px rgba(16, 24, 40, 0.04), 0 10px 28px -12px rgba(16, 24, 40, 0.10);
  --dshgb-shadow-lift: 0 18px 40px -18px rgba(16, 24, 40, 0.28), 0 2px 6px rgba(16, 24, 40, 0.05);
  --dshgb-tone-violet: var(--dshgb-accent);
  --dshgb-tone-blue: #2f6bd8;
  --dshgb-tone-teal: #0e9384;
  --dshgb-tone-amber: #b54708;
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  background-color: var(--dshgb-page-bg);
  background-image:
    linear-gradient(to right, rgba(23, 24, 28, 0.028) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(23, 24, 28, 0.028) 1px, transparent 1px);
  background-size: 22px 22px;
  color: var(--dshgb-ink);
  font-size: 13px;
  line-height: 1.5;
}
body[data-ds-dark-theme] .dshgb-page {
  --dshgb-page-bg: #101218;
  --dshgb-ring-track: rgba(233, 235, 241, 0.10);
  --dshgb-shadow-card: 0 1px 2px rgba(0, 0, 0, 0.35), 0 10px 28px -12px rgba(0, 0, 0, 0.35);
  --dshgb-shadow-lift: 0 18px 40px -18px rgba(0, 0, 0, 0.6), 0 2px 6px rgba(0, 0, 0, 0.3);
  --dshgb-tone-blue: #6f9bff;
  --dshgb-tone-teal: #3ccfb5;
  --dshgb-tone-amber: #f0a43c;
  background-image:
    linear-gradient(to right, rgba(255, 255, 255, 0.03) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(255, 255, 255, 0.03) 1px, transparent 1px);
}

.dshgb-page-head { flex: none; padding: 22px clamp(18px, 2.4vw, 34px) 0; }
.dshgb-page-headtop { display: flex; align-items: center; justify-content: space-between; gap: 14px; min-width: 0; }
.dshgb-page-brand { display: flex; align-items: center; gap: 11px; min-width: 0; }
/* The header tile matches DSHC's lockup: a neutral card square with a hairline,
   holding the mark at 26px. The mark itself is transparent, so the tile reads
   as a slot, not a sticker. */
.dshgb-page-mark {
  display: grid;
  place-items: center;
  flex: none;
  width: 38px;
  height: 38px;
  border-radius: 12px;
  background: var(--dshgb-surface);
  box-shadow: inset 0 0 0 1px var(--dshgb-line), 0 1px 2px rgba(16, 24, 40, 0.06);
}
.dshgb-page-titlewrap { min-width: 0; }
.dshgb-page-title { margin: 0; font-size: 19px; font-weight: 600; letter-spacing: -0.02em; }
.dshgb-page-sub {
  display: block;
  margin-top: 1px;
  color: var(--dshgb-muted);
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}
.dshgb-page-tabs {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-top: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--dshgb-line);
  overflow-x: auto;
  scrollbar-width: none;
}
.dshgb-page-tabs::-webkit-scrollbar { display: none; }
.dshgb-page-tab {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex: none;
  height: 32px;
  padding: 0 12px;
  border: 1px solid transparent;
  border-radius: 9px;
  background: transparent;
  color: var(--dshgb-muted);
  font: inherit;
  font-size: 12.5px;
  white-space: nowrap;
  cursor: pointer;
  transition: color 0.2s var(--dshgb-ease), background 0.2s var(--dshgb-ease), border-color 0.2s var(--dshgb-ease);
}
.dshgb-page-tab:hover { color: var(--dshgb-ink); background: var(--dshgb-hover); }
.dshgb-page-tab:focus-visible { outline: 2px solid var(--dshgb-accent); outline-offset: 1px; }
.dshgb-page-tab[data-active="true"] {
  color: var(--dshgb-accent-ink);
  background: var(--dshgb-tint);
  border-color: color-mix(in oklch, var(--dshgb-accent) 24%, transparent);
  font-weight: 600;
}
.dshgb-page-tab svg { width: 15px; height: 15px; display: block; }

.dshgb-page-body {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  padding: 20px clamp(18px, 2.4vw, 34px) 40px;
}
.dshgb-page-pane {
  max-width: 1180px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* Cards: the DSHQ/DSHC material — hairline border, layered shadow, and a
   gentle hover lift with a light sheen sweeping across. The lift is skipped
   for users who prefer reduced motion. */
.dshgb-page-card {
  position: relative;
  padding: 20px 22px;
  border: 1px solid var(--dshgb-line);
  border-radius: 18px;
  background: var(--dshgb-surface);
  box-shadow: var(--dshgb-shadow-card);
  overflow: hidden;
  animation: dshgb-page-in 0.45s var(--dshgb-ease) both;
  animation-delay: calc(var(--i, 0) * 60ms);
  transition: transform 0.32s var(--dshgb-ease), box-shadow 0.32s var(--dshgb-ease), border-color 0.32s var(--dshgb-ease);
}
.dshgb-page-card::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: linear-gradient(115deg, transparent 0%, rgba(255, 255, 255, 0.42) 45%, rgba(255, 255, 255, 0.55) 50%, rgba(255, 255, 255, 0.42) 55%, transparent 100%);
  transform: translateX(-120%);
  transition: transform 0.9s cubic-bezier(0.4, 0, 0.2, 1);
  pointer-events: none;
  opacity: 0;
}
body[data-ds-dark-theme] .dshgb-page-card::after {
  background: linear-gradient(115deg, transparent 0%, rgba(255, 255, 255, 0.05) 45%, rgba(255, 255, 255, 0.08) 50%, rgba(255, 255, 255, 0.05) 55%, transparent 100%);
}
.dshgb-page-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--dshgb-shadow-lift);
  border-color: color-mix(in oklch, var(--dshgb-ink) 14%, transparent);
}
.dshgb-page-card:hover::after {
  transform: translateX(120%);
  opacity: 1;
}
@keyframes dshgb-page-in {
  from { opacity: 0; transform: translateY(12px); }
  to { opacity: 1; transform: none; }
}

.dshgb-page-hero {
  display: grid;
  grid-template-columns: auto 1fr;
  align-items: center;
  gap: clamp(20px, 3vw, 38px);
  overflow: hidden;
}
.dshgb-page-hero::before {
  content: '';
  position: absolute;
  inset: 0;
  background:
    radial-gradient(ellipse 55% 90% at 0% 0%, color-mix(in oklch, var(--dshgb-accent) 14%, transparent), transparent 70%),
    radial-gradient(ellipse 40% 60% at 100% 100%, color-mix(in oklch, var(--dshgb-accent) 8%, transparent), transparent 70%);
  pointer-events: none;
}
.dshgb-page-hero > * { position: relative; }
.dshgb-page-hero-copy { min-width: 0; }
.dshgb-page-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 10px;
  color: var(--dshgb-accent-ink);
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.10em;
  text-transform: uppercase;
}
.dshgb-page-eyebrow-dot { width: 5px; height: 5px; border-radius: 50%; background: var(--dshgb-accent); box-shadow: 0 0 0 3px var(--dshgb-tint); }
.dshgb-page-hero h2 { margin: 0; font-size: 23px; font-weight: 650; letter-spacing: -0.025em; }
.dshgb-page-hero p { margin: 7px 0 0; max-width: 46em; color: var(--dshgb-muted); font-size: 12.5px; }
.dshgb-page-hero-meta { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-top: 14px; }
.dshgb-page-chip {
  display: inline-flex;
  align-items: center;
  padding: 3px 10px;
  border: 1px solid var(--dshgb-line);
  border-radius: 999px;
  color: var(--dshgb-muted);
  font-size: 11px;
  font-weight: 500;
}
.dshgb-page-ring { position: relative; flex: none; width: 132px; height: 132px; }
.dshgb-page-ring svg { display: block; width: 132px; height: 132px; }
.dshgb-page-ring-arc { transition: stroke-dasharray 1.2s var(--dshgb-ease); }
.dshgb-page-ring-value {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
}
.dshgb-page-ring-num { font-size: 26px; font-weight: 650; letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
.dshgb-page-ring-label { margin-top: 2px; color: var(--dshgb-muted); font-size: 9.5px; letter-spacing: 0.06em; }
.dshgb-page-status {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 11px;
  border-radius: 999px;
  background: var(--dshgb-tint);
  color: var(--dshgb-accent-ink);
  font-size: 11px;
  font-weight: 600;
}
.dshgb-page-status[data-on="false"] {
  background: color-mix(in oklch, var(--dshgb-muted) 14%, transparent);
  color: var(--dshgb-muted);
}
.dshgb-page-status-dot { width: 6px; height: 6px; border-radius: 50%; background: currentColor; flex: none; }

.dshgb-page-stats { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; }
.dshgb-page-stats-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
.dshgb-page-stat {
  position: relative;
  display: flex;
  align-items: flex-start;
  gap: 13px;
  padding: 16px 16px 14px;
  border: 1px solid var(--dshgb-line);
  border-radius: 16px;
  background: var(--dshgb-surface);
  box-shadow: var(--dshgb-shadow-card);
  animation: dshgb-page-in 0.45s var(--dshgb-ease) both;
  transition: transform 0.32s var(--dshgb-ease), box-shadow 0.32s var(--dshgb-ease), border-color 0.32s var(--dshgb-ease);
}
.dshgb-page-stat:hover {
  transform: translateY(-2px);
  box-shadow: var(--dshgb-shadow-lift);
  border-color: color-mix(in oklch, var(--dshgb-ink) 14%, transparent);
}
.dshgb-page-stat-icon {
  display: grid;
  place-items: center;
  flex: none;
  width: 34px;
  height: 34px;
  border-radius: 10px;
  color: var(--tone, var(--dshgb-tone-violet));
  background: color-mix(in oklch, var(--tone, var(--dshgb-tone-violet)) 12%, transparent);
}
.dshgb-page-stat[data-tone="violet"] { --tone: var(--dshgb-tone-violet); }
.dshgb-page-stat[data-tone="blue"] { --tone: var(--dshgb-tone-blue); }
.dshgb-page-stat[data-tone="teal"] { --tone: var(--dshgb-tone-teal); }
.dshgb-page-stat[data-tone="amber"] { --tone: var(--dshgb-tone-amber); }
.dshgb-page-stat-body { min-width: 0; display: flex; flex-direction: column; }
.dshgb-page-stat-value {
  font-size: 27px;
  font-weight: 650;
  line-height: 1.1;
  letter-spacing: -0.03em;
  font-variant-numeric: tabular-nums;
}
.dshgb-page-stat-label {
  margin-top: 5px;
  color: var(--dshgb-muted);
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.07em;
  text-transform: uppercase;
}
.dshgb-page-stat-hint { margin-top: 3px; color: color-mix(in oklch, var(--dshgb-muted) 80%, transparent); font-size: 10.5px; }

.dshgb-page-grid { display: grid; grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr); gap: 16px; align-items: start; }
.dshgb-page-section-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
}
.dshgb-page-section-head h3 { margin: 0; font-size: 14px; font-weight: 600; letter-spacing: -0.01em; }
.dshgb-page-section-sub { margin: 3px 0 0; color: var(--dshgb-muted); font-size: 11.5px; }
.dshgb-page-link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 0;
  border: 0;
  background: none;
  color: var(--dshgb-accent-ink);
  font: inherit;
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
}
.dshgb-page-link span { transition: transform 0.25s var(--dshgb-ease); }
.dshgb-page-link:hover span { transform: translateX(3px); }
.dshgb-page-link:hover { text-decoration: underline; }
.dshgb-page-scope { color: var(--dshgb-muted); font-size: 11px; }
.dshgb-page-note { margin: 0 0 12px; color: var(--dshgb-muted); font-size: 11.5px; }

.dshgb-page-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 26px 12px;
  color: var(--dshgb-muted);
  font-size: 12.5px;
  text-align: center;
}
.dshgb-page-empty-mark {
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  margin-bottom: 4px;
  border-radius: 12px;
  background: var(--dshgb-tint);
  color: var(--dshgb-accent);
}
.dshgb-page-empty-title { color: var(--dshgb-ink); font-weight: 500; }
.dshgb-page-empty-hint { font-size: 11.5px; }

.dshgb-page-records { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 6px; }
.dshgb-page-record {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 10px 12px;
  border: 1px solid transparent;
  border-radius: 12px;
  animation: dshgb-page-in 0.4s var(--dshgb-ease) both;
  animation-delay: calc(var(--i, 0) * 40ms);
  transition: background 0.2s var(--dshgb-ease), border-color 0.2s var(--dshgb-ease);
}
.dshgb-page-record:hover { background: var(--dshgb-hover); border-color: var(--dshgb-line); }
.dshgb-page-record-meta { display: flex; align-items: center; gap: 8px; }
.dshgb-page-record-time { color: var(--dshgb-muted); font-size: 10.5px; font-variant-numeric: tabular-nums; }
.dshgb-page-record-via { color: var(--dshgb-muted); font-size: 10.5px; padding: 1px 7px; border-radius: 999px; background: color-mix(in oklch, var(--dshgb-muted) 10%, transparent); }
.dshgb-page-record-items { display: flex; flex-wrap: wrap; gap: 4px 14px; font-size: 11.5px; }
.dshgb-page-record-item { display: inline-flex; align-items: center; gap: 6px; }
.dshgb-page-record-cat { font-weight: 600; }
.dshgb-page-preview {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 11px;
  color: var(--dshgb-muted);
}
.dshgb-page-arrow { color: var(--dshgb-muted); }
.dshgb-page-placeholder { font-weight: 600; }

.dshgb-seg {
  display: inline-flex;
  padding: 3px;
  border: 1px solid var(--dshgb-line);
  border-radius: 10px;
  background: color-mix(in oklch, var(--dshgb-muted) 7%, transparent);
}
.dshgb-seg-btn {
  height: 26px;
  padding: 0 11px;
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: var(--dshgb-muted);
  font: inherit;
  font-size: 11.5px;
  cursor: pointer;
  transition: background 0.2s var(--dshgb-ease), color 0.2s var(--dshgb-ease), box-shadow 0.2s var(--dshgb-ease);
}
.dshgb-seg-btn:hover:not([disabled]) { color: var(--dshgb-ink); }
.dshgb-seg-btn[data-active="true"] {
  color: var(--dshgb-ink);
  background: var(--dshgb-surface);
  font-weight: 600;
  box-shadow: 0 1px 2px rgba(16, 24, 40, 0.08);
}
.dshgb-seg-btn[disabled] { opacity: 0.45; cursor: default; }

.dshgb-page-filters { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 12px; }
.dshgb-page-filter {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 10px;
  border: 1px solid var(--dshgb-line);
  border-radius: 999px;
  background: transparent;
  color: var(--dshgb-muted);
  font: inherit;
  font-size: 11px;
  cursor: pointer;
  transition: background 0.15s var(--dshgb-ease), color 0.15s var(--dshgb-ease), border-color 0.15s var(--dshgb-ease);
}
.dshgb-page-filter:hover { color: var(--dshgb-ink); border-color: var(--dshgb-muted); }
.dshgb-page-filter[data-active="true"] {
  background: var(--dshgb-accent);
  border-color: var(--dshgb-accent);
  color: #fff;
}
.dshgb-page-sessions { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin-bottom: 12px; }
.dshgb-page-sessions-label { color: var(--dshgb-muted); font-size: 11px; margin-right: 2px; }
.dshgb-page-session { max-width: min(340px, 100%); }
.dshgb-page-session-title { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dshgb-page-session-count {
  padding-left: 6px;
  border-left: 1px solid color-mix(in oklch, currentColor 25%, transparent);
  font-size: 10px;
  opacity: 0.75;
  font-variant-numeric: tabular-nums;
}
.dshgb-page-flow-actions { display: flex; align-items: center; gap: 10px; }
.dshgb-page-refresh { border: 1px solid var(--dshgb-line); }
.dshgb-flow-alert {
  margin-bottom: 12px;
  padding: 10px 12px;
  border: 1px solid color-mix(in oklch, var(--dshgb-accent) 35%, transparent);
  border-radius: 10px;
  background: color-mix(in oklch, var(--dshgb-accent) 8%, transparent);
}
.dshgb-flow-alert strong { display: block; font-size: 12.5px; }
.dshgb-flow-alert p { margin: 4px 0 0; color: var(--dshgb-muted); font-size: 11.5px; }

.dshgb-page-quick { display: grid; grid-template-columns: 1fr; gap: 8px; }
.dshgb-page-quick-card {
  display: flex;
  align-items: center;
  gap: 11px;
  width: 100%;
  padding: 11px 12px;
  border: 1px solid var(--dshgb-line);
  border-radius: 12px;
  background: var(--dshgb-surface);
  color: var(--dshgb-ink);
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition: transform 0.28s var(--dshgb-ease), box-shadow 0.28s var(--dshgb-ease), border-color 0.28s var(--dshgb-ease), background 0.28s var(--dshgb-ease);
}
.dshgb-page-quick-card:hover {
  transform: translateY(-2px);
  border-color: color-mix(in oklch, var(--dshgb-accent) 32%, transparent);
  box-shadow: var(--dshgb-shadow-lift);
  background: var(--dshgb-surface);
}
.dshgb-page-quick-card:focus-visible { outline: 2px solid var(--dshgb-accent); outline-offset: 2px; }
.dshgb-page-quick-icon {
  display: grid;
  place-items: center;
  flex: none;
  width: 30px;
  height: 30px;
  border-radius: 9px;
  background: var(--dshgb-tint);
  color: var(--dshgb-accent);
}
.dshgb-page-quick-text { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 1px; }
.dshgb-page-quick-title { font-size: 12.5px; font-weight: 600; }
.dshgb-page-quick-desc { color: var(--dshgb-muted); font-size: 11px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dshgb-page-quick-arrow { flex: none; color: var(--dshgb-muted); transition: transform 0.28s var(--dshgb-ease), color 0.28s var(--dshgb-ease); }
.dshgb-page-quick-card:hover .dshgb-page-quick-arrow { transform: translateX(3px); color: var(--dshgb-accent-ink); }

.dshgb-page .dshgb-settings { max-width: none; }
.dshgb-page .dshgb-dictionary { padding: 0; border: 0; }

/* ---- Feedback ----------------------------------------------------------- */
.dshgb-fb { display: flex; flex-direction: column; gap: 16px; }
.dshgb-fb-hero { display: flex; align-items: flex-start; gap: 14px; }
.dshgb-fb-hero::before {
  content: '';
  position: absolute;
  inset: 0;
  background:
    radial-gradient(ellipse 55% 120% at 0% 0%, color-mix(in oklch, var(--dshgb-accent) 13%, transparent), transparent 70%),
    radial-gradient(ellipse 45% 90% at 100% 0%, color-mix(in oklch, var(--dshgb-tone-blue) 9%, transparent), transparent 70%);
  pointer-events: none;
}
.dshgb-fb-hero > * { position: relative; }
.dshgb-fb-hero-mark {
  display: grid;
  place-items: center;
  flex: none;
  width: 40px;
  height: 40px;
  border-radius: 12px;
  background: var(--dshgb-accent);
  color: #fff;
  box-shadow: 0 10px 24px -12px color-mix(in oklch, var(--dshgb-accent) 70%, transparent);
}
.dshgb-fb-hero-copy { min-width: 0; }
.dshgb-fb-hero-copy h2 { margin: 0; font-size: 21px; font-weight: 650; letter-spacing: -0.025em; }
.dshgb-fb-hero-copy p { margin: 7px 0 0; max-width: 62em; color: var(--dshgb-muted); font-size: 12.5px; }
.dshgb-fb-hero-meta { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }

.dshgb-fb-grid { display: grid; grid-template-columns: minmax(0, 1fr) 400px; gap: 16px; align-items: start; }
.dshgb-fb-col { display: flex; flex-direction: column; gap: 16px; min-width: 0; }
.dshgb-fb-side { display: flex; flex-direction: column; gap: 16px; position: sticky; top: 0; align-self: start; }

.dshgb-fb-cats { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
.dshgb-fb-cat {
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding: 12px;
  border: 1px solid var(--dshgb-line);
  border-radius: 13px;
  background: var(--dshgb-surface);
  color: var(--dshgb-ink);
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition: transform 0.2s var(--dshgb-ease), border-color 0.2s var(--dshgb-ease), background 0.2s var(--dshgb-ease), box-shadow 0.2s var(--dshgb-ease);
}
.dshgb-fb-cat:hover { transform: translateY(-1px); border-color: color-mix(in oklch, var(--dshgb-ink) 20%, transparent); }
.dshgb-fb-cat[data-on="true"] {
  border-color: color-mix(in oklch, var(--dshgb-accent) 55%, transparent);
  background: var(--dshgb-tint);
  box-shadow: 0 0 0 3px color-mix(in oklch, var(--dshgb-accent) 10%, transparent);
}
.dshgb-fb-cat-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 6px; }
.dshgb-fb-cat-icon {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  border-radius: 9px;
  color: var(--kind, var(--dshgb-accent));
  background: color-mix(in oklch, var(--kind, var(--dshgb-accent)) 12%, transparent);
  transition: background 0.2s var(--dshgb-ease), color 0.2s var(--dshgb-ease);
}
.dshgb-fb-cat[data-kind="bug"] { --kind: #c0392b; }
.dshgb-fb-cat[data-kind="feature"] { --kind: var(--dshgb-accent); }
.dshgb-fb-cat[data-kind="question"] { --kind: var(--dshgb-tone-blue); }
.dshgb-fb-cat[data-on="true"] .dshgb-fb-cat-icon { background: var(--dshgb-accent); color: #fff; }
.dshgb-fb-cat-tick {
  display: grid;
  place-items: center;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: var(--dshgb-accent);
  color: #fff;
}
.dshgb-fb-cat-label { font-size: 12.5px; font-weight: 600; }
.dshgb-fb-cat-hint { color: var(--dshgb-muted); font-size: 11px; line-height: 1.4; }

.dshgb-fb-field { display: block; margin-top: 14px; }
.dshgb-fb-field:first-of-type { margin-top: 0; }
.dshgb-fb-fieldhead { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; font-size: 11.5px; font-weight: 500; }
.dshgb-fb-count { color: var(--dshgb-muted); font-size: 10px; font-variant-numeric: tabular-nums; }
.dshgb-fb-input, .dshgb-fb-textarea {
  width: 100%;
  margin-top: 6px;
  padding: 8px 11px;
  border: 1px solid var(--dshgb-line);
  border-radius: 9px;
  background: var(--dshgb-surface);
  color: var(--dshgb-ink);
  font: inherit;
  font-size: 12.5px;
  outline: none;
  transition: border-color 0.18s var(--dshgb-ease), box-shadow 0.18s var(--dshgb-ease);
}
.dshgb-fb-input { height: 36px; }
.dshgb-fb-textarea { min-height: 150px; resize: vertical; line-height: 1.6; }
.dshgb-fb-input:focus, .dshgb-fb-textarea:focus {
  border-color: var(--dshgb-accent);
  box-shadow: 0 0 0 3px color-mix(in oklch, var(--dshgb-accent) 14%, transparent);
}
.dshgb-fb-hint { margin: 8px 0 0; color: var(--dshgb-muted); font-size: 11px; }
.dshgb-fb-warn {
  margin: 8px 0 0;
  padding: 8px 10px;
  border: 1px solid color-mix(in oklch, var(--dshgb-tone-amber) 35%, transparent);
  border-radius: 9px;
  background: color-mix(in oklch, var(--dshgb-tone-amber) 8%, transparent);
  color: var(--dshgb-tone-amber);
  font-size: 11px;
}
.dshgb-fb-switch { display: inline-flex; align-items: center; gap: 9px; cursor: pointer; flex: none; }
.dshgb-fb-switchlabel { font-size: 11.5px; color: var(--dshgb-muted); white-space: nowrap; }
.dshgb-fb-diag { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px; transition: opacity 0.2s var(--dshgb-ease); }
.dshgb-fb-diag[data-dim="true"] { opacity: 0.45; }
.dshgb-fb-diagrow {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
  padding: 6px 10px;
  border: 1px solid var(--dshgb-line);
  border-radius: 8px;
  background: color-mix(in oklch, var(--dshgb-muted) 4%, transparent);
  min-width: 0;
}
.dshgb-fb-diaglabel { flex: none; color: var(--dshgb-muted); font-size: 10px; }
.dshgb-fb-diagvalue {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 10.5px;
  text-align: right;
}

.dshgb-fb-preview { padding: 0; }
.dshgb-fb-preview-head {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  border-bottom: 1px solid var(--dshgb-line);
  font-size: 12px;
  font-weight: 600;
}
.dshgb-fb-badge {
  margin-left: auto;
  padding: 2px 8px;
  border-radius: 999px;
  background: color-mix(in oklch, var(--dshgb-muted) 12%, transparent);
  color: var(--dshgb-muted);
  font-size: 10px;
  font-weight: 500;
}
.dshgb-fb-preview-body { padding: 12px 16px 4px; }
.dshgb-fb-preview-label { color: var(--dshgb-muted); font-size: 10px; }
.dshgb-fb-preview-title { margin-top: 3px; font-size: 12.5px; font-weight: 600; min-height: 18px; }
.dshgb-fb-placeholder { color: var(--dshgb-muted); font-weight: 400; }
.dshgb-fb-preview-subhead { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-top: 12px; }
.dshgb-fb-preview-text {
  width: 100%;
  min-height: 220px;
  margin-top: 6px;
  padding: 9px 10px;
  border: 1px solid var(--dshgb-line);
  border-radius: 9px;
  background: color-mix(in oklch, var(--dshgb-muted) 4%, transparent);
  color: var(--dshgb-ink);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 10.5px;
  line-height: 1.6;
  outline: none;
  resize: vertical;
}
.dshgb-fb-preview-text:focus { border-color: var(--dshgb-accent); }
.dshgb-fb-actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px 16px 14px;
  border-top: 1px solid var(--dshgb-line);
  background: color-mix(in oklch, var(--dshgb-muted) 4%, transparent);
}
.dshgb-fb-submit, .dshgb-fb-copy {
  height: 34px;
  border-radius: 9px;
  font: inherit;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.18s var(--dshgb-ease), border-color 0.18s var(--dshgb-ease), opacity 0.18s var(--dshgb-ease);
}
.dshgb-fb-submit {
  border: 1px solid var(--dshgb-accent);
  background: var(--dshgb-accent);
  color: #fff;
}
.dshgb-fb-submit:hover:not([disabled]) { background: color-mix(in oklch, var(--dshgb-accent) 88%, #000); }
.dshgb-fb-submit[disabled] { opacity: 0.55; cursor: default; }
.dshgb-fb-copy {
  border: 1px solid var(--dshgb-line);
  background: var(--dshgb-surface);
  color: var(--dshgb-ink);
}
.dshgb-fb-copy:hover { border-color: color-mix(in oklch, var(--dshgb-ink) 22%, transparent); }
.dshgb-fb-footnote { margin: 0; text-align: center; color: var(--dshgb-muted); font-size: 9.5px; line-height: 1.5; }
.dshgb-fb-status { margin: 0; font-size: 11px; text-align: center; }
.dshgb-fb-status[data-kind="ok"] { color: var(--dshgb-tone-teal); }
.dshgb-fb-status[data-kind="error"] { color: #c0392b; }

.dshgb-fb-safety { display: flex; align-items: flex-start; gap: 10px; }
.dshgb-fb-safety-mark {
  display: grid;
  place-items: center;
  flex: none;
  width: 26px;
  height: 26px;
  border-radius: 8px;
  background: color-mix(in oklch, var(--dshgb-tone-teal) 12%, transparent);
  color: var(--dshgb-tone-teal);
}
.dshgb-fb-safety-title { font-size: 12px; font-weight: 600; }
.dshgb-fb-safety p { margin: 4px 0 0; color: var(--dshgb-muted); font-size: 11px; line-height: 1.6; }

@media (max-width: 1080px) {
  .dshgb-fb-grid { grid-template-columns: 1fr; }
  .dshgb-fb-side { position: static; }
  .dshgb-fb-cats { grid-template-columns: 1fr; }
  .dshgb-fb-diag { grid-template-columns: 1fr; }
}

/* ---- Settings cards ----------------------------------------------------- */
.dshgb-set { width: 100%; }
.dshgb-set-grid { display: flex; flex-direction: column; gap: 16px; }
.dshgb-set-card {
  position: relative;
  padding: 18px 20px;
  border: 1px solid var(--dshgb-line);
  border-radius: 18px;
  background: var(--dshgb-surface);
  box-shadow: var(--dshgb-shadow-card);
  animation: dshgb-page-in 0.45s var(--dshgb-ease) both;
  animation-delay: calc(var(--i, 0) * 50ms);
  transition: transform 0.32s var(--dshgb-ease), box-shadow 0.32s var(--dshgb-ease), border-color 0.32s var(--dshgb-ease);
}
.dshgb-set-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--dshgb-shadow-lift);
  border-color: color-mix(in oklch, var(--dshgb-ink) 12%, transparent);
}
.dshgb-set-cardhead { margin-bottom: 14px; }
.dshgb-set-cardhead h3 { margin: 0; font-size: 14px; font-weight: 600; letter-spacing: -0.01em; }
.dshgb-set-cardhead p { margin: 4px 0 0; color: var(--dshgb-muted); font-size: 11.5px; }
.dshgb-set-cardbody { min-width: 0; }
.dshgb-set-input {
  position: absolute;
  width: 1px;
  height: 1px;
  opacity: 0;
  margin: 0;
  pointer-events: none;
}

.dshgb-set-master { display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
.dshgb-set-mastertext h2 { margin: 0; font-size: 18px; font-weight: 600; letter-spacing: -0.02em; }
.dshgb-set-masterhint { margin: 5px 0 0; color: var(--dshgb-muted); font-size: 11.5px; }
.dshgb-set-masterswitch { position: relative; display: inline-flex; align-items: center; gap: 10px; cursor: pointer; }
.dshgb-set-masterlabel { font-size: 12.5px; font-weight: 600; }
.dshgb-set-switch {
  position: relative;
  flex: none;
  width: 36px;
  height: 20px;
  border-radius: 999px;
  background: color-mix(in oklch, var(--dshgb-muted) 30%, transparent);
  transition: background 0.2s var(--dshgb-ease);
}
.dshgb-set-switch-knob {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 1px 3px rgba(16, 24, 40, 0.25);
  transition: transform 0.2s var(--dshgb-ease);
}
.dshgb-set-input:checked + .dshgb-set-switch { background: var(--dshgb-accent); }
.dshgb-set-input:checked + .dshgb-set-switch .dshgb-set-switch-knob { transform: translateX(16px); }
.dshgb-set-input:focus-visible + .dshgb-set-switch { outline: 2px solid var(--dshgb-accent); outline-offset: 2px; }

.dshgb-set-switchrow { position: relative; display: flex; align-items: center; gap: 10px; cursor: pointer; padding: 6px 0; }
.dshgb-set-switchtext { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
.dshgb-set-switchlabel { font-size: 12.5px; }
.dshgb-set-switchhint { color: var(--dshgb-muted); font-size: 11px; }

.dshgb-set-categories { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 8px; }
.dshgb-set-cat {
  position: relative;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 9px 11px;
  border: 1px solid var(--dshgb-line);
  border-radius: 11px;
  background: var(--dshgb-surface);
  cursor: pointer;
  font-size: 12.5px;
  transition: border-color 0.2s var(--dshgb-ease), background 0.2s var(--dshgb-ease), transform 0.2s var(--dshgb-ease);
}
.dshgb-set-cat:hover { border-color: color-mix(in oklch, var(--dshgb-accent) 40%, transparent); transform: translateY(-1px); }
.dshgb-set-cat-tick {
  display: grid;
  place-items: center;
  flex: none;
  width: 16px;
  height: 16px;
  border: 1.5px solid var(--dshgb-line-strong, color-mix(in oklch, var(--dshgb-ink) 22%, transparent));
  border-radius: 5px;
  color: transparent;
  transition: background 0.18s var(--dshgb-ease), border-color 0.18s var(--dshgb-ease), color 0.18s var(--dshgb-ease);
}
.dshgb-set-cat[data-on="true"] { background: var(--dshgb-tint); border-color: color-mix(in oklch, var(--dshgb-accent) 28%, transparent); }
.dshgb-set-cat[data-on="true"] .dshgb-set-cat-tick { background: var(--dshgb-accent); border-color: var(--dshgb-accent); color: #fff; }
.dshgb-set-input:focus-visible ~ .dshgb-set-cat-tick { outline: 2px solid var(--dshgb-accent); outline-offset: 2px; }
.dshgb-set-cat-label { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

.dshgb-set-styles { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; align-items: stretch; }
.dshgb-set-styles > .dshgb-set-switchrow { grid-column: 1 / -1; }
.dshgb-set-style {
  position: relative;
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 13px 14px;
  border: 1px solid var(--dshgb-line);
  border-radius: 13px;
  background: var(--dshgb-surface);
  cursor: pointer;
  transition: border-color 0.2s var(--dshgb-ease), background 0.2s var(--dshgb-ease), box-shadow 0.2s var(--dshgb-ease), transform 0.2s var(--dshgb-ease);
}
.dshgb-set-style:hover { transform: translateY(-1px); border-color: color-mix(in oklch, var(--dshgb-accent) 40%, transparent); }
.dshgb-set-style[data-on="true"] {
  border-color: color-mix(in oklch, var(--dshgb-accent) 55%, transparent);
  background: var(--dshgb-tint);
  box-shadow: 0 0 0 3px color-mix(in oklch, var(--dshgb-accent) 10%, transparent);
}
.dshgb-set-style-dot {
  flex: none;
  width: 16px;
  height: 16px;
  margin-top: 1px;
  border: 1.5px solid color-mix(in oklch, var(--dshgb-ink) 24%, transparent);
  border-radius: 50%;
  transition: border-color 0.18s var(--dshgb-ease), box-shadow 0.18s var(--dshgb-ease);
}
.dshgb-set-style[data-on="true"] .dshgb-set-style-dot {
  border-color: var(--dshgb-accent);
  box-shadow: inset 0 0 0 4px var(--dshgb-accent);
}
.dshgb-set-input:focus-visible ~ .dshgb-set-style-dot { outline: 2px solid var(--dshgb-accent); outline-offset: 2px; }
.dshgb-set-style-text { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.dshgb-set-style-title { font-size: 12.5px; font-weight: 600; }
.dshgb-set-style-desc { color: var(--dshgb-muted); font-size: 11px; }

.dshgb-set-preview {
  margin-top: 12px;
  padding: 12px 14px;
  border: 1px solid var(--dshgb-line);
  border-radius: 13px;
  background: color-mix(in oklch, var(--dshgb-muted) 5%, transparent);
}
.dshgb-set-preview-label { display: block; margin-bottom: 7px; color: var(--dshgb-muted); font-size: 10.5px; font-weight: 600; letter-spacing: 0.07em; text-transform: uppercase; }
.dshgb-set-preview-rows { display: flex; flex-direction: column; gap: 6px; }
.dshgb-set-preview-row { display: flex; align-items: baseline; gap: 10px; min-width: 0; }
.dshgb-set-preview-tag { flex: none; width: 52px; color: var(--dshgb-muted); font-size: 11px; }
.dshgb-set-preview-row code {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 12px;
  word-break: break-all;
}
.dshgb-set-preview-after code { color: var(--dshgb-accent-ink); font-weight: 600; }

.dshgb-set-fields { display: flex; flex-direction: column; gap: 2px; }
.dshgb-set-field { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 8px 0; font-size: 12.5px; border-bottom: 1px solid var(--dshgb-line); }
.dshgb-set-field-label { color: var(--dshgb-ink); }
.dshgb-set-select {
  min-width: 160px;
  height: 30px;
  padding: 0 8px;
  border: 1px solid var(--dshgb-line);
  border-radius: 8px;
  background: var(--dshgb-surface);
  color: var(--dshgb-ink);
  font: inherit;
  font-size: 12px;
}
.dshgb-set-clear { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; padding-top: 10px; }
.dshgb-set-clearbtn { border: 1px solid var(--dshgb-line); transition: border-color 0.2s var(--dshgb-ease), background 0.2s var(--dshgb-ease); }
.dshgb-set-clearbtn:hover:not([disabled]) { border-color: color-mix(in oklch, var(--dshgb-accent) 45%, transparent); }
.dshgb-set-language { display: flex; align-items: center; justify-content: space-between; gap: 10px; font-size: 12.5px; }
.dshgb-set-language-value { color: var(--dshgb-muted); font-size: 11.5px; }

/* The dictionary card keeps its natural size. Its dropdown is portalled and
   opens upward when the room below is tight, so no reserved height is needed. */
/* ---- Select ------------------------------------------------------------- */
.dshgb-select { position: relative; display: inline-flex; min-width: 0; }
.dshgb-select-trigger {
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  min-width: 150px;
  height: 30px;
  padding: 0 10px;
  border: 1px solid var(--dshgb-line);
  border-radius: 8px;
  background: var(--dshgb-surface);
  color: var(--dshgb-ink);
  font: inherit;
  font-size: 12px;
  text-align: left;
  cursor: pointer;
  transition: border-color 0.18s var(--dshgb-ease), box-shadow 0.18s var(--dshgb-ease);
}
.dshgb-select-trigger:hover { border-color: color-mix(in oklch, var(--dshgb-ink) 22%, transparent); }
.dshgb-select-trigger:focus-visible {
  outline: none;
  border-color: var(--dshgb-accent);
  box-shadow: 0 0 0 3px color-mix(in oklch, var(--dshgb-accent) 16%, transparent);
}
.dshgb-select-trigger[aria-expanded="true"] {
  border-color: var(--dshgb-accent);
  box-shadow: 0 0 0 3px color-mix(in oklch, var(--dshgb-accent) 14%, transparent);
}
.dshgb-select-value { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dshgb-select-chevron { flex: none; color: var(--dshgb-muted); transition: transform 0.18s var(--dshgb-ease); }
.dshgb-select-trigger[aria-expanded="true"] .dshgb-select-chevron { transform: rotate(180deg); }
.dshgb-select-list {
  position: fixed;
  z-index: 2147483000;
  min-width: 150px;
  max-height: 260px;
  overflow-y: auto;
  padding: 5px;
  border: 1px solid var(--dshgb-line);
  border-radius: 11px;
  background: var(--dshgb-surface);
  box-shadow: 0 18px 40px -18px rgba(16, 24, 40, 0.28), 0 2px 6px rgba(16, 24, 40, 0.06);
  outline: none;
  animation: dshgb-select-in 0.14s var(--dshgb-ease);
}
body[data-ds-dark-theme] .dshgb-select-list {
  box-shadow: 0 18px 40px -18px rgba(0, 0, 0, 0.6), 0 2px 6px rgba(0, 0, 0, 0.35);
}
@keyframes dshgb-select-in {
  from { opacity: 0; transform: translateY(-4px); }
  to { opacity: 1; transform: none; }
}
.dshgb-select-option {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 7px 9px;
  border-radius: 7px;
  color: var(--dshgb-ink);
  font-size: 12px;
  white-space: nowrap;
  cursor: pointer;
  transition: background 0.12s var(--dshgb-ease), color 0.12s var(--dshgb-ease);
}
.dshgb-select-option[data-active="true"] {
  background: color-mix(in oklch, var(--dshgb-ink) 7%, transparent);
}
.dshgb-select-option[data-selected="true"] {
  color: var(--dshgb-accent-ink);
  font-weight: 600;
  background: var(--dshgb-tint);
}
.dshgb-select-option[data-selected="true"][data-active="true"] {
  background: color-mix(in oklch, var(--dshgb-accent) 16%, transparent);
}
.dshgb-select-tick { flex: none; color: var(--dshgb-accent); }

/* ---- Dictionary on the DSHG page ---------------------------------------- */
.dshgb-dict-head { display: flex; align-items: baseline; gap: 6px; margin-bottom: 4px; }
.dshgb-dict-count-num { font-size: 24px; font-weight: 650; letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
.dshgb-dict-count-max { color: var(--dshgb-muted); font-size: 11px; }
.dshgb-dict-count-label { color: var(--dshgb-muted); font-size: 11px; margin-left: 4px; }
.dshgb-dict-empty {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px 14px;
  margin-bottom: 4px;
  border: 1px dashed color-mix(in oklch, var(--dshgb-ink) 18%, transparent);
  border-radius: 12px;
  color: var(--dshgb-muted);
  font-size: 12px;
}
.dshgb-dict-empty-mark { display: grid; place-items: center; flex: none; width: 32px; height: 32px; border-radius: 9px; background: var(--dshgb-tint); color: var(--dshgb-accent); }
.dshgb-dict-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 10px;
  border-radius: 10px;
  transition: background 0.15s var(--dshgb-ease);
}
.dshgb-dict-row:hover { background: var(--dshgb-hover); }
.dshgb-dict-badge {
  padding: 1px 8px;
  border-radius: 999px;
  background: var(--dshgb-tint);
  color: var(--dshgb-accent-ink);
  font-size: 10.5px;
  font-weight: 600;
}
.dshgb-dictionary-add {
  display: grid;
  grid-template-columns: minmax(140px, 1.6fr) minmax(110px, 0.9fr) minmax(110px, 1fr) auto;
  gap: 8px;
  align-items: center;
  margin-top: 12px;
  padding: 12px;
  border: 1px solid var(--dshgb-line);
  border-radius: 12px;
  background: color-mix(in oklch, var(--dshgb-muted) 4%, transparent);
}
.dshgb-dictionary-add .dshgb-select-trigger { height: 32px; width: 100%; min-width: 0; }
.dshgb-dictionary-add .dshgb-select { display: flex; min-width: 0; }
.dshgb-dictionary-input, .dshgb-dictionary-note-input, .dshgb-dictionary-cat-select {
  height: 32px;
  padding: 0 10px;
  border: 1px solid var(--dshgb-line);
  border-radius: 8px;
  background: var(--dshgb-surface);
  color: var(--dshgb-ink);
  font: inherit;
  font-size: 12px;
  min-width: 0;
  transition: border-color 0.2s var(--dshgb-ease), box-shadow 0.2s var(--dshgb-ease);
}
.dshgb-dictionary-input:focus, .dshgb-dictionary-note-input:focus, .dshgb-dictionary-cat-select:focus {
  outline: none;
  border-color: var(--dshgb-accent);
  box-shadow: 0 0 0 3px color-mix(in oklch, var(--dshgb-accent) 14%, transparent);
}
.dshgb-dict-addbtn { height: 32px; background: var(--dshgb-accent); border-color: var(--dshgb-accent); color: #fff; font-weight: 600; }
.dshgb-dict-addbtn:hover:not([disabled]) { background: color-mix(in oklch, var(--dshgb-accent) 88%, #000); }
.dshgb-dictionary-io { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; margin-top: 12px; }
.dshgb-dictionary-io .dshgb-settings-btn { border: 1px solid var(--dshgb-line); border-radius: 8px; height: 30px; padding: 0 11px; font-size: 11.5px; transition: border-color 0.2s var(--dshgb-ease), background 0.2s var(--dshgb-ease); }
.dshgb-dictionary-io .dshgb-settings-btn:hover:not([disabled]) { border-color: color-mix(in oklch, var(--dshgb-accent) 45%, transparent); }
.dshgb-dict-clearbtn { color: var(--dshgb-muted); }

@media (prefers-reduced-motion: reduce) {
  .dshgb-page-card, .dshgb-page-stat, .dshgb-page-record, .dshgb-set-card { animation: none; }
  .dshgb-page-card:hover, .dshgb-page-stat:hover, .dshgb-page-quick-card:hover, .dshgb-set-card:hover, .dshgb-set-cat:hover, .dshgb-set-style:hover { transform: none; }
  .dshgb-page-card::after { display: none; }
  .dshgb-page-card, .dshgb-page-stat, .dshgb-set-card, .dshgb-page-quick-card, .dshgb-set-cat, .dshgb-set-style { transition: none; }
}

@media (max-width: 980px) {
  .dshgb-page-stats { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .dshgb-page-grid { grid-template-columns: 1fr; }
  .dshgb-set-styles { grid-template-columns: 1fr; }
  .dshgb-dictionary-add { grid-template-columns: 1fr 1fr; }
}
@media (max-width: 680px) {
  .dshgb-page-hero { grid-template-columns: 1fr; }
  .dshgb-page-stats, .dshgb-page-stats-3 { grid-template-columns: 1fr; }
  .dshgb-dictionary-add { grid-template-columns: 1fr; }
}
`;
		/** Inject the stylesheet once; safe to call from every mount. */
		function ensureStyles() {
			if (typeof document === "undefined") return;
			if (document.querySelector(`style[${STYLE_ATTR}]`) !== null) return;
			const style = document.createElement("style");
			style.setAttribute(STYLE_ATTR, "");
			style.textContent = GLASSBOX_CSS;
			document.head.appendChild(style);
		}
		/** Remove the stylesheet (plugin unload). */
		function removeStyles() {
			if (typeof document === "undefined") return;
			for (const style of document.querySelectorAll(`style[${STYLE_ATTR}]`)) style.remove();
		}
		// src/client/ui/RedactBar.tsx
		/** Drafts longer than this are never auto-scanned (design §7.4). */
		const MAX_AUTO_SCAN_CHARS$1 = 524288;
		/** Vertical gap between the bar's bottom edge and the composer card's top edge. */
		const BAR_GAP = 10;
		/** dsh-cost's whale rises ~30px above the card; clear it when its seat exists. */
		const BAR_GAP_WITH_WHALE = 42;
		/**
		* The clipboard an action writes to: the injected sink wins; otherwise the
		* host page's `navigator.clipboard` (guarded — insecure contexts and jsdom may
		* not expose it). The production registration also injects it explicitly.
		*/
		function resolveClipboard(explicit) {
			if (explicit !== void 0) return explicit;
			try {
				return typeof navigator === "undefined" ? void 0 : navigator.clipboard;
			} catch {
				return;
			}
		}
		/** Debounce window for draft scans. */
		const DEBOUNCE_MS$1 = 250;
		/** Stable identity of one display group (category + rule + exact value). */
		function groupKey(group) {
			return `${group.category}\u0000${group.ruleId}\u0000${group.value}`;
		}
		/**
		* The composer card the bar should sit on: the visible card closest to the
		* viewport bottom (the resident composer in a conversation, the hero card
		* otherwise). Sidebars and the right panel move/resize it; callers remeasure.
		*/
		function findComposerCard() {
			if (typeof document === "undefined") return null;
			const cards = Array.from(document.querySelectorAll("[data-composer-card]"));
			let best = null;
			let bestBottom = -Infinity;
			for (const card of cards) {
				const rect = card.getBoundingClientRect();
				if (rect.width <= 0 || rect.height <= 0) continue;
				if (rect.bottom <= 0 || rect.top >= window.innerHeight) continue;
				if (getComputedStyle(card).visibility === "hidden") continue;
				if (rect.bottom > bestBottom) {
					bestBottom = rect.bottom;
					best = card;
				}
			}
			return best;
		}
		/** Shield glyph matching the host's line-icon language. */
		function ShieldIcon() {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
				viewBox: "0 0 24 24",
				fill: "none",
				"aria-hidden": "true",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
					d: "M12 3l7 3v5.4c0 4.2-2.9 7.4-7 8.6-4.1-1.2-7-4.4-7-8.6V6l7-3z",
					stroke: "currentColor",
					strokeWidth: "1.8",
					strokeLinejoin: "round"
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
					d: "M9 12l2 2 4-4",
					stroke: "currentColor",
					strokeWidth: "1.8",
					strokeLinecap: "round",
					strokeLinejoin: "round"
				})]
			});
		}
		/** Applied-state glyph: the same line weight, no emoji. */
		function CheckIcon() {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
				viewBox: "0 0 24 24",
				fill: "none",
				"aria-hidden": "true",
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
					d: "M5 12.5l4.2 4.2L19 7",
					stroke: "currentColor",
					strokeWidth: "2",
					strokeLinecap: "round",
					strokeLinejoin: "round"
				})
			});
		}
		/**
		* Builds the persisted items for one action: masked previews only (up to three
		* distinct values per group) and the placeholder of the group's first hit.
		*/
		function recordItems(groups, replacements) {
			const byHit = /* @__PURE__ */ new Map();
			for (const replacement of replacements) byHit.set(replacement.hit, replacement);
			const items = [];
			for (const group of groups) {
				const first = group.hits[0];
				const replacement = first === void 0 ? void 0 : byHit.get(first);
				if (replacement === void 0) continue;
				const previews = [];
				for (const hit of group.hits) {
					const preview = maskValue(group.category, hit.value);
					if (!previews.includes(preview)) previews.push(preview);
					if (previews.length >= 3) break;
				}
				items.push({
					category: group.category,
					ruleId: group.ruleId,
					count: group.count,
					previews,
					placeholder: replacement.placeholder
				});
			}
			return items;
		}
		/**
		* The detection bar above the composer.
		*
		* Reads the composer state through the slot's `useInput`, debounces 250ms,
		* and scans only while `phase === 'plain'`. Drafts above `MAX_AUTO_SCAN_CHARS`
		* are never auto-scanned; they get a manual-scan button instead. "Dismiss"
		* hides the bar until the draft revision changes; a settings change clears
		* the dismissal and rescans.
		*
		* Applying reads the freshest composer snapshot from a ref and refuses to act
		* on hits scanned from a different draft/revision: it rescans and shows a
		* notice instead, so a stale replacement can never write to the draft. When
		* the draft carries file references (`occurrences`), replacing the whole
		* draft would drop them — the bar copies the redacted text to the clipboard
		* instead. Every replace/copy writes at most one masked record.
		*/
		function RedactBar(props) {
			const { t, store } = props;
			const state = props.useInput?.((s) => s);
			const [groups, setGroups] = (0, react.useState)([]);
			/** The draft content the current groups were scanned from (staleness guard). */
			const [scannedFor, setScannedFor] = (0, react.useState)(null);
			/** The draft revision scanned with `scannedFor` (staleness guard). */
			const [scannedRev, setScannedRev] = (0, react.useState)(null);
			const [dismissedRev, setDismissedRev] = (0, react.useState)(null);
			const [expanded, setExpanded] = (0, react.useState)(false);
			/** Checkbox state per group, re-seeded from `defaultChecked` at each scan. */
			const [selection, setSelection] = (0, react.useState)({});
			/**
			* Groups the user dismissed for this session ("this is a false positive").
			* Keyed by rule + value, so the same value stays hidden across rescans but a
			* different value of the same rule still reports.
			*/
			const [ignored, setIgnored] = (0, react.useState)(() => /* @__PURE__ */ new Set());
			/** Bumped on every scan/settings change so rows remount with fresh defaults. */
			const [version, setVersion] = (0, react.useState)(0);
			/** The result of the last successful replacement, kept for the summary + undo. */
			const [applied, setApplied] = (0, react.useState)(null);
			/** A transient translated-key notice (`dock.stale`, `dock.copied`). */
			const [notice, setNotice] = (0, react.useState)(null);
			/** Whether the receipt card is open. */
			const [receiptOpen, setReceiptOpen] = (0, react.useState)(false);
			const latest = (0, react.useRef)(void 0);
			const timer = (0, react.useRef)(null);
			const fallbackRecords = (0, react.useMemo)(() => {
				const options = {};
				if (props.now !== void 0) options.now = props.now;
				if (props.id !== void 0) options.id = props.id;
				return createRecordStore(null, options);
			}, [props.now, props.id]);
			(0, react.useEffect)(() => {
				latest.current = state;
			});
			(0, react.useEffect)(() => {
				ensureStyles();
			}, []);
			const [anchor, setAnchor] = (0, react.useState)(null);
			const [hasWhale, setHasWhale] = (0, react.useState)(false);
			(0, react.useEffect)(() => {
				if (typeof window === "undefined" || typeof document === "undefined") return;
				let frame = 0;
				let observed = null;
				const observer = typeof ResizeObserver === "function" ? new ResizeObserver(() => schedule()) : null;
				const measure = () => {
					frame = 0;
					const card = findComposerCard();
					if (observer !== null && observed !== card) {
						observer.disconnect();
						if (card !== null) observer.observe(card);
						observed = card;
					}
					if (card === null) {
						setAnchor(null);
						return;
					}
					const rect = card.getBoundingClientRect();
					const left = Math.max(0, rect.left);
					const width = Math.max(240, Math.min(rect.width, window.innerWidth - left));
					const whale = document.querySelector(".dshCostWhaleSeat") !== null;
					setHasWhale(whale);
					const next = {
						left,
						width,
						bottom: window.innerHeight - rect.top + (whale ? BAR_GAP_WITH_WHALE : BAR_GAP),
						gap: whale ? BAR_GAP_WITH_WHALE : BAR_GAP
					};
					setAnchor((prev) => prev !== null && prev.left === next.left && prev.width === next.width && prev.bottom === next.bottom ? prev : next);
				};
				const schedule = () => {
					if (frame !== 0) return;
					frame = typeof requestAnimationFrame === "function" ? requestAnimationFrame(measure) : window.setTimeout(measure, 16);
				};
				schedule();
				const poll = window.setInterval(measure, 200);
				window.addEventListener("resize", schedule);
				window.addEventListener("scroll", schedule, true);
				const mutations = new MutationObserver(schedule);
				mutations.observe(document.body, {
					childList: true,
					subtree: true
				});
				return () => {
					if (frame !== 0) {
						if (typeof cancelAnimationFrame === "function") cancelAnimationFrame(frame);
						else window.clearTimeout(frame);
					}
					window.clearInterval(poll);
					window.removeEventListener("resize", schedule);
					window.removeEventListener("scroll", schedule, true);
					observer?.disconnect();
					mutations.disconnect();
				};
			}, []);
			const barStyle = anchor === null ? void 0 : {
				left: `${anchor.left}px`,
				width: `${anchor.width}px`,
				right: "auto",
				bottom: `${anchor.bottom}px`
			};
			/**
			* The store an action writes to: an injected facade wins; otherwise a
			* session-only fallback unless the user chose `records: 'off'`.
			*/
			const recordsForAction = () => props.records ?? (store.get().records === "off" ? null : fallbackRecords);
			const runScan = (draft, draftRev) => {
				const settings = store.get();
				const nextGroups = groupHits(scanDraft(draft, {
					categories: settings.categories,
					highEntropy: settings.highEntropy,
					...props.dictionary !== void 0 && props.dictionary.get().length > 0 ? { dictionary: props.dictionary.get() } : {}
				})).filter((group) => !ignored.has(groupKey(group)));
				const nextSelection = {};
				for (const group of nextGroups) nextSelection[groupKey(group)] = group.defaultChecked;
				setGroups(nextGroups);
				setScannedFor(draft);
				setScannedRev(draftRev);
				setSelection(nextSelection);
				setVersion((v) => v + 1);
			};
			const debouncedScan = () => {
				const snapshot = latest.current;
				if (snapshot === void 0) return;
				if (!store.get().enabled || snapshot.phase !== "plain") return;
				if (snapshot.draft.length > 524288) return;
				runScan(snapshot.draft, snapshot.draftRev);
			};
			const scheduleScan = () => {
				if (timer.current !== null) clearTimeout(timer.current);
				timer.current = setTimeout(() => {
					timer.current = null;
					debouncedScan();
				}, DEBOUNCE_MS$1);
			};
			(0, react.useEffect)(() => {
				scheduleScan();
				return () => {
					if (timer.current !== null) {
						clearTimeout(timer.current);
						timer.current = null;
					}
				};
			}, [
				state?.draft,
				state?.draftRev,
				state?.phase
			]);
			(0, react.useEffect)(() => {
				return store.subscribe(() => {
					setDismissedRev(null);
					setVersion((v) => v + 1);
					scheduleScan();
				});
			}, [store]);
			(0, react.useEffect)(() => {
				if (applied === null) return;
				if (state === void 0 || state.draft === applied.after) return;
				setApplied(null);
				setNotice("dock.undoUnavailable");
			}, [state?.draft, applied]);
			/**
			* Shared handler for both apply buttons. Uses the latest composer snapshot,
			* refuses stale hits, and writes exactly one record per action.
			*/
			const applySelected = () => {
				const snapshot = latest.current;
				if (snapshot === void 0) return;
				const latestDraft = snapshot.draft;
				const latestRev = snapshot.draftRev;
				if (groups.length === 0 || scannedFor !== latestDraft || scannedRev !== latestRev) {
					runScan(latestDraft, latestRev);
					setNotice("dock.stale");
					return;
				}
				const selectedGroups = groups.filter((group) => selection[groupKey(group)] ?? group.defaultChecked);
				if (selectedGroups.length === 0) return;
				const selectedHits = selectedGroups.flatMap((group) => group.hits).sort((a, b) => a.start - b.start || a.end - b.end);
				const settings = store.get();
				const { text, replacements } = buildReplacement(latestDraft, selectedHits, {
					style: settings.style,
					numberPlaceholders: settings.numberPlaceholders
				});
				const session = hashSessionId(props.sessionId ?? "");
				const target = recordsForAction();
				const items = recordItems(selectedGroups, replacements);
				if (snapshot.occurrences.length > 0) {
					const clipboard = resolveClipboard(props.clipboard);
					if (clipboard === void 0) {
						setNotice("dock.copyUnavailable");
						return;
					}
					let pending;
					try {
						pending = clipboard.writeText(text);
					} catch {
						setNotice("dock.copyUnavailable");
						return;
					}
					pending.then(() => {
						target?.append({
							session,
							via: "copy",
							items
						});
						setNotice("dock.copied");
					}, () => setNotice("dock.copyUnavailable"));
					return;
				}
				props.inputActions?.setDraft(text);
				const fingerprint = textFingerprint(text);
				const record = target?.append({
					session,
					via: "replace",
					items,
					fingerprint
				});
				const receiptItems = items.map((item) => {
					const group = selectedGroups.find((candidate) => candidate.category === item.category && candidate.ruleId === item.ruleId);
					return {
						category: item.category,
						masked: item.previews[0] ?? "",
						placeholder: item.placeholder,
						...group?.label !== void 0 ? { label: group.label } : {}
					};
				});
				const receipt = props.receipts?.append(props.sessionId ?? "", receiptItems, fingerprint) ?? null;
				const remaining = groups.filter((group) => !(selection[groupKey(group)] ?? group.defaultChecked));
				setApplied({
					before: latestDraft,
					after: text,
					recordId: record?.id ?? "",
					count: selectedGroups.length,
					remaining,
					hasReceipt: receipt !== null
				});
				setNotice(null);
			};
			/**
			* Hide one group for the rest of the session. The next scan re-runs and the
			* filter above drops it, so the bar reflects the user's judgement rather
			* than re-asking about the same value on every keystroke.
			*/
			const ignoreGroup = (group) => {
				const key = groupKey(group);
				setIgnored((prev) => {
					const next = new Set(prev);
					next.add(key);
					return next;
				});
				setGroups((prev) => prev.filter((candidate) => groupKey(candidate) !== key));
			};
			const undo = () => {
				if (applied === null) return;
				const snapshot = latest.current;
				if (snapshot === void 0 || snapshot.draft !== applied.after) return;
				props.inputActions?.setDraft(applied.before);
				if (applied.recordId !== "") recordsForAction()?.markUndone(applied.recordId);
				setApplied(null);
				setNotice(null);
			};
			if (props.useInput === void 0 || props.inputActions === void 0) return null;
			if (state === void 0) return null;
			if (!store.get().enabled) return null;
			const { draft, draftRev, phase } = state;
			if (phase !== "plain") return null;
			if (dismissedRev !== null && dismissedRev === draftRev) return null;
			const oversized = draft.length > MAX_AUTO_SCAN_CHARS$1;
			const host = typeof document === "undefined" ? null : document.body;
			const seat = /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: "dshgb-seat",
				"aria-hidden": "true"
			});
			if (oversized && scannedFor !== draft && applied === null) {
				const manual = /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: "dshgb-scope",
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "dshgb-bar",
						role: "status",
						"aria-live": "polite",
						style: barStyle,
						"data-whale": hasWhale ? "true" : void 0,
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dshgb-row",
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dshgb-shield",
									"aria-hidden": "true",
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ShieldIcon, {})
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: "dshgb-head",
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "dshgb-title",
										children: t("dock.long")
									})
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: "dshgb-actions",
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										className: "dshgb-btn dshgb-btn-primary",
										onClick: () => {
											const snapshot = latest.current;
											if (snapshot !== void 0 && snapshot.phase === "plain") runScan(snapshot.draft, snapshot.draftRev);
										},
										children: t("dock.scan")
									})
								})
							]
						})
					})
				});
				return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [seat, host === null ? manual : (0, react_dom.createPortal)(manual, host)] });
			}
			if (groups.length === 0 && applied === null && notice === null) return null;
			const chips = groups.map((group) => `${t(`category.${group.category}`)} ×${group.count}`);
			const hasOccurrences = state.occurrences.length > 0;
			const undoAvailable = applied !== null && draft === applied.after;
			const displayGroups = applied === null ? groups : applied.remaining;
			const appliedNow = applied !== null;
			const card = /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: "dshgb-scope",
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dshgb-bar",
					role: "status",
					"aria-live": "polite",
					style: barStyle,
					"data-whale": hasWhale ? "true" : void 0,
					"data-expanded": expanded ? "true" : void 0,
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dshgb-row",
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dshgb-shield",
									"aria-hidden": "true",
									children: appliedNow ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(CheckIcon, {}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ShieldIcon, {})
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: "dshgb-head",
									children: appliedNow ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
										className: "dshgb-title",
										children: [
											t("dock.applied"),
											" ",
											applied.count,
											" ",
											t("dock.itemsUnit")
										]
									}), applied.remaining.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
										className: "dshgb-muted",
										children: [
											t("dock.remaining"),
											" ",
											applied.remaining.length,
											" ",
											t("dock.itemsUnit")
										]
									})] }) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "dshgb-title",
										children: t("dock.summary")
									}), chips.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "dshgb-chips",
										children: chips.map((chip) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: "dshgb-chip",
											children: chip
										}, chip))
									})] })
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: "dshgb-actions",
									children: [
										!appliedNow && groups.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											type: "button",
											className: "dshgb-btn dshgb-btn-primary",
											onClick: applySelected,
											children: hasOccurrences ? t("dock.copy") : t("dock.applyOne")
										}),
										!appliedNow && groups.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											type: "button",
											className: "dshgb-btn",
											onClick: () => setExpanded((v) => !v),
											children: expanded ? t("dock.collapse") : t("dock.view")
										}),
										!appliedNow && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											type: "button",
											className: "dshgb-btn",
											onClick: () => setDismissedRev(latest.current?.draftRev ?? null),
											children: t("dock.dismiss")
										}),
										appliedNow && applied.hasReceipt && props.receipts !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											type: "button",
											className: "dshgb-btn",
											onClick: () => setReceiptOpen((v) => !v),
											children: receiptOpen ? t("dock.collapse") : t("receipt.view")
										}),
										appliedNow && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											type: "button",
											className: "dshgb-btn",
											onClick: undo,
											disabled: !undoAvailable,
											children: t("dock.undo")
										})
									]
								})
							]
						}),
						appliedNow && receiptOpen && props.receipts !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dshgb-body",
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ReceiptCard, {
								receipts: props.receipts.list(props.sessionId ?? ""),
								t,
								onClose: () => setReceiptOpen(false)
							})
						}),
						(hasOccurrences || notice !== null || expanded && displayGroups.length > 0) && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dshgb-body",
							children: [
								hasOccurrences && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: "dshgb-hint",
									children: t("dock.chipsHint")
								}),
								notice !== null && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: "dshgb-hint is-notice",
									children: t(notice)
								}),
								expanded && displayGroups.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: "dshgb-list",
									children: [displayGroups.map((group) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ItemRow, {
										group,
										t,
										defaultChecked: selection[groupKey(group)] ?? group.defaultChecked,
										onToggle: (checked) => setSelection((prev) => ({
											...prev,
											[groupKey(group)]: checked
										})),
										onIgnore: () => ignoreGroup(group)
									}, `${version}\u0000${groupKey(group)}`)), !appliedNow && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										className: "dshgb-btn dshgb-btn-primary dshgb-apply-inline",
										onClick: applySelected,
										children: hasOccurrences ? t("dock.copy") : t("dock.apply")
									})]
								})
							]
						})
					]
				})
			});
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [seat, host === null ? card : (0, react_dom.createPortal)(card, host)] });
		}
		// src/client/ui/PrivacyView.tsx
		/** How often the seam list is re-read while the tab is open. */
		const POLL_MS = 4e3;
		/** Category counts across the session's records, most frequent first. */
		function categoryTotals(records) {
			const counts = /* @__PURE__ */ new Map();
			for (const record of records) {
				if (record.undone === true) continue;
				for (const item of record.items) counts.set(item.category, (counts.get(item.category) ?? 0) + item.count);
			}
			return [...counts.entries()].sort((a, b) => b[1] - a[1]);
		}
		/**
		* The session's privacy timeline.
		*
		* Three things it answers, in the order a user asks them:
		*
		* 1. **What did I redact?** — the timeline of redaction actions, each with the
		*    masked value and the placeholder it became.
		* 2. **What crossed the wire anyway?** — seam observations from the host half,
		*    refreshed on a timer while the tab is open rather than behind a button.
		* 3. **Which message was it?** — a seam observation carries a fingerprint of
		*    the text it saw, and a receipt carries the fingerprint of the redacted
		*    draft it produced; a match means "this is the message you redacted".
		*    Observations with no matching receipt are the ones worth acting on: text
		*    left the machine without passing through the bar.
		*
		* Every value here is masked. The records store never holds a raw value and
		* the seam log never holds text at all, so this view cannot leak one.
		*/
		function PrivacyView({ t, records, seams, store, sessionId }) {
			const [records_, setRecords] = (0, react.useState)([]);
			const [observations, setObservations] = (0, react.useState)([]);
			const [tick, setTick] = (0, react.useState)(0);
			const [autoRefresh, setAutoRefresh] = (0, react.useState)(true);
			const mounted = (0, react.useRef)(true);
			(0, react.useEffect)(() => {
				mounted.current = true;
				return () => {
					mounted.current = false;
				};
			}, []);
			(0, react.useEffect)(() => {
				if (records === void 0 || sessionId === void 0) {
					setRecords([]);
					return;
				}
				setRecords(records.list(hashSessionId(sessionId)));
			}, [
				records,
				sessionId,
				tick
			]);
			const loadSeams = (0, react.useCallback)(async () => {
				if (seams === void 0 || sessionId === void 0) {
					setObservations([]);
					return;
				}
				if (store !== void 0 && !store.get().hostObserve) {
					setObservations([]);
					return;
				}
				const list = await seams.get(sessionId);
				if (mounted.current) setObservations(list);
			}, [
				seams,
				sessionId,
				store
			]);
			(0, react.useEffect)(() => {
				loadSeams();
				if (!autoRefresh) return;
				const timer = setInterval(() => {
					loadSeams();
				}, POLL_MS);
				return () => clearInterval(timer);
			}, [
				loadSeams,
				autoRefresh,
				tick
			]);
			if (records === void 0) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: "dshgb-privacy-view dshgb-scope",
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
					className: "dshgb-privacy-empty",
					children: t("privacy.disabled")
				})
			});
			const totals = categoryTotals(records_);
			const actions = records_.filter((record) => record.undone !== true);
			const items = totals.reduce((sum, [, count]) => sum + count, 0);
			const unhandled = observations;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: "dshgb-privacy-view dshgb-scope",
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dshgb-privacy-inner",
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("header", {
							className: "dshgb-privacy-head",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", { children: t("privacy.title") }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dshgb-privacy-actions",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
									type: "button",
									role: "switch",
									"aria-checked": autoRefresh,
									"aria-label": t("privacy.autoRefresh"),
									className: "dshgb-switch",
									onClick: () => setAutoRefresh((value) => !value),
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "dshgb-switch-track",
										"aria-hidden": "true",
										children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: "dshgb-switch-knob" })
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "dshgb-switch-label",
										children: t("privacy.autoRefresh")
									})]
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									className: "dshgb-btn",
									onClick: () => setTick((value) => value + 1),
									"aria-label": t("privacy.refresh"),
									children: t("privacy.refresh")
								})]
							})]
						}),
						unhandled.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dshgb-privacy-alert",
							role: "alert",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: t("privacy.alert.title") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", { children: t("privacy.alert.body").replace("{n}", String(unhandled.length)) })]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(PrivacyFlow, {
							observations,
							t
						}),
						actions.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							className: "dshgb-privacy-empty",
							children: t("privacy.empty")
						}) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: "dshgb-privacy-summary",
								children: t("privacy.summary").replace("{actions}", String(actions.length)).replace("{items}", String(items))
							}),
							totals.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "dshgb-privacy-chips",
								children: totals.map(([category, count]) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
									className: "dshgb-chip",
									children: [
										t(`category.${category}`),
										" ×",
										count
									]
								}, category))
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("ol", {
								className: "dshgb-privacy-timeline",
								children: actions.map((record) => {
									return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", {
										className: "dshgb-privacy-entry",
										children: [
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("time", {
												className: "dshgb-privacy-time",
												children: new Date(record.at).toLocaleString()
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												className: "dshgb-privacy-via",
												children: t(`privacy.via.${record.via}`)
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
												className: "dshgb-privacy-items",
												children: record.items.map((item, index) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", { children: [
													/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
														className: "dshgb-privacy-cat",
														children: t(`category.${item.category}`)
													}),
													/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
														className: "dshgb-privacy-preview",
														children: item.previews[0] ?? ""
													}),
													/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
														className: "dshgb-privacy-arrow",
														"aria-hidden": "true",
														children: "→"
													}),
													/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
														className: "dshgb-privacy-placeholder",
														children: item.placeholder
													})
												] }, index))
											})
										]
									}, record.id);
								})
							})
						] })
					]
				})
			});
		}
		// src/client/ui/ShieldBadge.tsx
		/** Debounce for the badge's own scan; matches the bar's rhythm. */
		const DEBOUNCE_MS = 250;
		/** Drafts above this are never scanned automatically (same rule as the bar). */
		const MAX_AUTO_SCAN_CHARS = 524288;
		/**
		* The composer's risk indicator: a small shield beside the send button that
		* says how many unhandled items the draft still carries.
		*
		* It exists because the bar's own "apply" button is easy to ignore — a user
		* finishes writing, presses Enter, and the sensitive value goes out. The badge
		* makes the outstanding count visible at the exact moment of sending, without
		* blocking anything: the public contract has no send interception, so this is
		* a nudge, not a gate.
		*
		* Rendering rules, in order:
		*  - nothing when the plugin is off, the phase is not `plain`, or the draft is
		*    empty (an empty draft has nothing to leak);
		*  - a muted shield with no count when the draft is clean;
		*  - an amber shield with the count when items are outstanding.
		*/
		function ShieldBadge(props) {
			const { t, store } = props;
			const state = props.useInput?.((s) => s);
			const [count, setCount] = (0, react.useState)(0);
			const latest = (0, react.useRef)(void 0);
			const timer = (0, react.useRef)(null);
			(0, react.useEffect)(() => {
				latest.current = state;
			});
			(0, react.useEffect)(() => {
				latest.current;
				if (timer.current !== null) clearTimeout(timer.current);
				timer.current = setTimeout(() => {
					timer.current = null;
					const current = latest.current;
					if (current === void 0) return;
					const settings = store.get();
					if (!settings.enabled || current.phase !== "plain" || current.draft === "") {
						setCount(0);
						return;
					}
					if (current.draft.length > MAX_AUTO_SCAN_CHARS) return;
					const hits = scanDraft(current.draft, {
						categories: settings.categories,
						highEntropy: settings.highEntropy
					});
					setCount(hits.filter((hit) => hit.defaultChecked).length);
				}, DEBOUNCE_MS);
				return () => {
					if (timer.current !== null) {
						clearTimeout(timer.current);
						timer.current = null;
					}
				};
			}, [
				state?.draft,
				state?.draftRev,
				state?.phase,
				store
			]);
			if (props.useInput === void 0) return null;
			if (state === void 0 || state.draft === "") return null;
			if (state.phase !== "plain") return null;
			if (!store.get().enabled) return null;
			const risky = count > 0;
			const label = risky ? t("badge.outstanding").replace("{n}", String(count)) : t("badge.clean");
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
				className: "dshgb-badge",
				"data-risky": risky ? "true" : void 0,
				role: "status",
				"aria-live": "polite",
				title: label,
				"aria-label": label,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
					viewBox: "0 0 24 24",
					fill: "none",
					"aria-hidden": "true",
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
						d: "M12 3l7 3v5.4c0 4.2-2.9 7.4-7 8.6-4.1-1.2-7-4.4-7-8.6V6l7-3z",
						stroke: "currentColor",
						strokeWidth: "2",
						strokeLinejoin: "round"
					})
				}), risky && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: "dshgb-badge-count",
					children: count
				})]
			});
		}
		// src/client/index.ts
		/** Slot services this client plugin cannot work without. */
		const inject = ["slots", "locale"];
		/** The composer dock slot the detection bar lives in. */
		const DOCK = "conversation.input.dock";
		/** The page identity: sidebar entry id and the keyed `main` key. */
		const PANEL_ID = "dsh-glassbox";
		/** The composer toolbar slot just before the send action. */
		const INPUT_RIGHT = "conversation.input.right";
		/** The session's view-tab roster. */
		const CONVERSATION_VIEW = "conversation.view";
		/** localStorage access can throw (sandboxed webviews); degradation is in-memory. */
		function safeLocalStorage() {
			try {
				return typeof localStorage === "undefined" ? null : localStorage;
			} catch {
				return null;
			}
		}
		/**
		* The host page clipboard for the copy-only fallback. Guarded: insecure
		* contexts and test environments may not expose `navigator.clipboard`.
		*/
		function safeClipboard() {
			try {
				return typeof navigator === "undefined" ? void 0 : navigator.clipboard;
			} catch {
				return;
			}
		}
		/**
		* A records facade whose destination follows `settings.records` at call time,
		* so changing the setting takes effect immediately without rebuilding the
		* plugin. `'off'` appends to an unreachable store: callers still get a record
		* object back, but nothing is persisted or listed. Undo/clear reach both real
		* stores so a mode switch never strands a record.
		*/
		function createRecordsFacade(store, storage) {
			const persistent = createRecordStore(storage);
			const session = createRecordStore(null);
			const ephemeral = createRecordStore(null);
			return {
				append(record) {
					const mode = store.get().records;
					if (mode === "persist") return persistent.append(record);
					if (mode === "session") return session.append(record);
					return ephemeral.append(record);
				},
				list(sessionHash) {
					const mode = store.get().records;
					if (mode === "persist") return persistent.list(sessionHash);
					if (mode === "session") return session.list(sessionHash);
					return [];
				},
				listAll() {
					const mode = store.get().records;
					if (mode === "persist") return persistent.listAll();
					if (mode === "session") return session.listAll();
					return [];
				},
				markUndone(recordId) {
					persistent.markUndone(recordId);
					session.markUndone(recordId);
					ephemeral.markUndone(recordId);
				},
				clear() {
					persistent.clear();
					session.clear();
					ephemeral.clear();
				},
				count() {
					return persistent.count() + session.count();
				}
			};
		}
		/**
		* Client plugin entry. Registration runs inside one `ctx.effect`, so plugin
		* unload disposes every contribution. Undeclared slots simply never fire —
		* `slots.inject` waits for the declaration instead of failing.
		*/
		function apply(ctx) {
			ctx.effect(() => {
				const disposers = [];
				ensureStyles();
				disposers.push(removeStyles);
				if (ctx.locale !== void 0) disposers.push(ctx.locale.register(NS, {
					zh: zh_default,
					en: en_default
				}));
				const t = ctx.locale?.bind("glassbox") ?? ((key) => key);
				const storage = safeLocalStorage();
				const store = createSettingsStore(storage);
				const records = createRecordsFacade(store, storage);
				const dictionary = createDictionaryStore(storage);
				const receipts = createReceiptStore();
				const seams = createSeamClient();
				const clipboard = safeClipboard();
				disposers.push(ctx.slots.inject(DOCK, () => ctx.slots.register({
					name: DOCK,
					id: "glassbox",
					order: 20
				}, (props) => (0, react.createElement)(RedactBar, {
					...props,
					t,
					store,
					records,
					dictionary,
					receipts,
					...clipboard === void 0 ? {} : { clipboard }
				}))));
				disposers.push(ctx.slots.inject(INPUT_RIGHT, () => ctx.slots.register({
					name: INPUT_RIGHT,
					id: "glassbox-badge",
					order: 20
				}, (props) => (0, react.createElement)(ShieldBadge, {
					...props,
					t,
					store
				}))));
				disposers.push(ctx.slots.inject(CONVERSATION_VIEW, () => ctx.slots.register({
					name: CONVERSATION_VIEW,
					id: "glassbox-privacy",
					order: 60,
					label: () => t("privacy.tab")
				}, (props) => (0, react.createElement)(PrivacyView, {
					...props,
					t,
					records,
					seams,
					store
				}))));
				disposers.push(ctx.slots.inject("sidebar.panellist", () => ctx.slots.register({
					name: "sidebar.panellist",
					id: PANEL_ID,
					order: 40,
					label: () => t("nav")
				}, GlassboxIcon)));
				const sessions = ctx.get?.("sessions");
				const sessionSource = createSessionSource(sessions);
				disposers.push(ctx.slots.inject("main", () => ctx.slots.register({
					name: "main",
					key: PANEL_ID,
					label: () => t("nav")
				}, () => (0, react.createElement)(GlassboxPage, {
					t,
					store,
					records,
					dictionary,
					seams,
					sessionSource
				}))));
				return () => {
					for (const dispose of disposers) dispose();
				};
			}, "dsh-glassbox: client registration");
		}
		exports.apply = apply;
		exports.inject = inject;
		return module.exports;
	}
});

//# sourceMappingURL=client.js.map