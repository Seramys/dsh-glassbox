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

export const FEEDBACK_REPO = 'Seramys/dsh-glassbox'
export const ISSUE_NEW_URL = `https://github.com/${FEEDBACK_REPO}/issues/new`

export interface FeedbackCategoryDef {
  readonly key: FeedbackCategory
  readonly label: string
  readonly hint: string
  readonly placeholder: string
}

export type FeedbackCategory = 'bug' | 'feature' | 'question'

export const FEEDBACK_CATEGORIES: readonly FeedbackCategoryDef[] = [
  {
    key: 'bug',
    label: 'Bug 报告',
    hint: '检测不准、替换出错、界面异常',
    placeholder: '发生了什么？期望是什么？可以附上复现步骤…',
  },
  {
    key: 'feature',
    label: '功能建议',
    hint: '新的能力或改进想法',
    placeholder: '想解决什么问题？你期待它怎么工作？',
  },
  {
    key: 'question',
    label: '问题咨询',
    hint: '使用方式、配置疑问',
    placeholder: '你想了解什么？已经试过哪些做法？',
  },
]

/** The facts the diagnostics block carries; all of them are safe to publish. */
export interface FeedbackDiagnostics {
  version: string
  dshVersion: string
  profile: string
  system: string
  page: string
  lastError: string
}

export function formatDiagnostics(d: FeedbackDiagnostics): string {
  return [
    '### 诊断信息',
    '',
    `- dsh-glassbox：${d.version}`,
    `- DSH：${d.dshVersion}`,
    `- 系统：${d.system}`,
    `- Profile：${d.profile}`,
    `- 当前页：${d.page}`,
    `- 最近错误：${d.lastError}`,
  ].join('\n')
}

/** The final Markdown body: description, then the optional diagnostics. */
export function composeIssueBody(
  description: string,
  diagnostics: FeedbackDiagnostics | null,
): string {
  const text = description.trim()
  if (diagnostics === null) return text
  const block = formatDiagnostics(diagnostics)
  return text === '' ? block : `${text}\n\n---\n\n${block}`
}

/**
 * Builds the prefilled `issues/new` URL.
 *
 * The repository uses YAML issue forms, and GitHub ignores a generic `body=`
 * parameter for those: the prefill has to target the form field's `id`, which
 * every template here names `details`. The template file is the category name.
 */
export function buildIssueUrl(category: FeedbackCategory, title: string, body: string): string {
  const params = new URLSearchParams()
  params.set('template', `${category}.yml`)
  if (title.trim() !== '') params.set('title', title.trim())
  if (body.trim() !== '') params.set('details', body.trim())
  return `${ISSUE_NEW_URL}?${params.toString()}`
}

/** Shortens a diagnostic value to one line. */
export function truncate(value: string, max: number): string {
  const text = value.replace(/\s+/g, ' ').trim()
  return text.length > max ? `${text.slice(0, max - 1)}…` : text
}
