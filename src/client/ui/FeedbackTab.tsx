/**
 * The feedback tab: compose a GitHub issue in the glassbox design language.
 *
 * The flow is DSHQ's, reproduced: pick a category, write a title and a
 * description, optionally attach a diagnostics block, review (and edit) the
 * exact Markdown that will be filed, then either copy it or open the prefilled
 * `issues/new` URL in a new tab. The plugin sends nothing itself.
 */
import { useEffect, useMemo, useState } from 'react'
import type { Translator } from '../kit.ts'
import {
  buildIssueUrl,
  composeIssueBody,
  FEEDBACK_CATEGORIES,
  FEEDBACK_REPO,
  truncate,
  type FeedbackCategory,
  type FeedbackDiagnostics,
} from '../store/feedback.ts'
import { fetchHostInfo, type HostInfo } from '../store/seams.ts'

const TITLE_MAX = 120
const DESC_MAX = 6000
/** GitHub rejects very long query strings; past this the copy route is offered. */
const URL_MAX = 7500

const CATEGORY_ICON: Record<FeedbackCategory, JSX.Element> = {
  bug: (
    <svg viewBox="0 0 20 20" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <rect x="5.4" y="6.2" width="9.2" height="8.4" rx="4.2" />
      <path d="M7.6 3.6 8.6 5.4M12.4 3.6l-1 1.8M3.4 9.6h2M14.6 9.6h2M3.8 14.4l1.7-1M16.2 14.4l-1.7-1M8 9.4v1.6M12 9.4v1.6" />
    </svg>
  ),
  feature: (
    <svg viewBox="0 0 20 20" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10 2.6a5 5 0 0 0-2.9 9.1c.4.3.6.8.6 1.3v.6h4.6v-.6c0-.5.2-1 .6-1.3A5 5 0 0 0 10 2.6Z" />
      <path d="M8 16.2h4M8.6 18h2.8" />
    </svg>
  ),
  question: (
    <svg viewBox="0 0 20 20" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3.2 4.6h13.6v9.2H9.4L5.2 17v-3.2H3.2Z" />
      <path d="M8.1 8.1a1.9 1.9 0 1 1 2.6 1.8c-.4.2-.6.5-.6.9v.3" />
      <circle cx="10.1" cy="12.3" r=".8" fill="currentColor" stroke="none" />
    </svg>
  ),
}

export interface FeedbackTabProps {
  readonly t: Translator
  /** The tab the user came from, recorded in the diagnostics. */
  readonly fromPage: string
  /** The last error the page knows about, if any. */
  readonly lastError?: string | undefined
}

export function FeedbackTab({ t, fromPage, lastError }: FeedbackTabProps): JSX.Element {
  const [category, setCategory] = useState<FeedbackCategory>('bug')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [includeDiagnostics, setIncludeDiagnostics] = useState(true)
  const [manualBody, setManualBody] = useState<string | null>(null)
  const [host, setHost] = useState<HostInfo | null>(null)
  const [status, setStatus] = useState<{ kind: 'ok' | 'error'; message: string } | null>(null)

  useEffect(() => {
    let cancelled = false
    void fetchHostInfo().then((info) => {
      if (!cancelled) setHost(info)
    })
    return () => { cancelled = true }
  }, [])

  const selected = FEEDBACK_CATEGORIES.find((item) => item.key === category) ?? FEEDBACK_CATEGORIES[0]!

  // Only facts that are safe to publish: versions, platform, profile name and
  // the current tab. No paths, no settings, no record content.
  const diagnostics = useMemo<FeedbackDiagnostics>(() => ({
    version: host?.version ?? t('feedback.unknown'),
    dshVersion: host?.dshVersion ?? t('feedback.unknown'),
    profile: host?.profile ?? 'desktop',
    system: host === null
      ? (typeof navigator === 'undefined' ? 'unknown' : navigator.userAgent)
      : `${host.platform} ${host.arch} · Node ${host.node}`,
    page: fromPage,
    lastError: lastError !== undefined && lastError !== '' ? truncate(lastError, 180) : t('feedback.none'),
  }), [host, fromPage, lastError, t])

  const autoBody = composeIssueBody(description, includeDiagnostics ? diagnostics : null)
  const body = manualBody ?? autoBody
  const edited = manualBody !== null && manualBody !== autoBody
  const url = buildIssueUrl(category, title, body)
  const tooLong = url.length > URL_MAX
  const canSubmit = title.trim() !== '' && description.trim() !== ''

  const copy = async (): Promise<void> => {
    const markdown = title.trim() === '' ? body : `# ${title.trim()}\n\n${body}`
    try {
      await navigator.clipboard.writeText(markdown)
      setStatus({ kind: 'ok', message: t('feedback.copied') })
    } catch {
      setStatus({ kind: 'error', message: t('feedback.copyFailed') })
    }
  }

  const submit = (): void => {
    if (!canSubmit) {
      setStatus({ kind: 'error', message: t('feedback.needTitle') })
      return
    }
    window.open(url, '_blank', 'noopener,noreferrer')
    setStatus({ kind: 'ok', message: t('feedback.opened') })
  }

  return (
    <div className="dshgb-fb">
      <div className="dshgb-page-card dshgb-fb-hero" style={{ ['--i' as string]: 0 }}>
        <span className="dshgb-fb-hero-mark" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 4.6h16v11H10l-4.4 3.4V15.6H4Z" />
            <path d="M8.6 8.4h6.8M8.6 11.4h4.4" />
          </svg>
        </span>
        <div className="dshgb-fb-hero-copy">
          <span className="dshgb-page-eyebrow">
            <span className="dshgb-page-eyebrow-dot" aria-hidden="true" />
            {t('feedback.eyebrow')}
          </span>
          <h2>{t('feedback.title')}</h2>
          <p>{t('feedback.note')}</p>
          <div className="dshgb-fb-hero-meta">
            <span className="dshgb-page-chip">{FEEDBACK_REPO}</span>
            <span className="dshgb-page-chip">{t('feedback.chipPublic')}</span>
            <span className="dshgb-page-chip">{t('feedback.chipNoLogin')}</span>
          </div>
        </div>
      </div>

      <div className="dshgb-fb-grid">
        <div className="dshgb-fb-col">
          <section className="dshgb-page-card" style={{ ['--i' as string]: 1 }}>
            <div className="dshgb-page-section-head">
              <div>
                <h3>{t('feedback.category')}</h3>
                <p className="dshgb-page-section-sub">{t('feedback.categoryHint')}</p>
              </div>
            </div>
            <div className="dshgb-fb-cats" role="radiogroup" aria-label={t('feedback.category')}>
              {FEEDBACK_CATEGORIES.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  role="radio"
                  aria-checked={item.key === category}
                  className="dshgb-fb-cat"
                  data-on={item.key === category ? 'true' : 'false'}
                  data-kind={item.key}
                  onClick={() => { setCategory(item.key) }}
                >
                  <span className="dshgb-fb-cat-top">
                    <span className="dshgb-fb-cat-icon" aria-hidden="true">{CATEGORY_ICON[item.key]}</span>
                    {item.key === category && (
                      <span className="dshgb-fb-cat-tick" aria-hidden="true">
                        <svg viewBox="0 0 12 12" width="10" height="10"><path d="M2 6.2 4.8 9 10 3.4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                      </span>
                    )}
                  </span>
                  <span className="dshgb-fb-cat-label">{t(`feedback.cat.${item.key}`)}</span>
                  <span className="dshgb-fb-cat-hint">{t(`feedback.cat.${item.key}.hint`)}</span>
                </button>
              ))}
            </div>
          </section>

          <section className="dshgb-page-card" style={{ ['--i' as string]: 2 }}>
            <div className="dshgb-page-section-head">
              <div>
                <h3>{t('feedback.content')}</h3>
                <p className="dshgb-page-section-sub">{t('feedback.contentHint')}</p>
              </div>
            </div>
            <label className="dshgb-fb-field">
              <span className="dshgb-fb-fieldhead">
                <span>{t('feedback.fieldTitle')}</span>
                <span className="dshgb-fb-count">{title.length} / {TITLE_MAX}</span>
              </span>
              <input
                className="dshgb-fb-input"
                value={title}
                maxLength={TITLE_MAX}
                placeholder={t(`feedback.cat.${category}.titlePlaceholder`)}
                onChange={(event) => { setTitle(event.target.value) }}
              />
            </label>
            <label className="dshgb-fb-field">
              <span className="dshgb-fb-fieldhead">
                <span>{t('feedback.fieldDesc')}</span>
                <span className="dshgb-fb-count">{description.length} / {DESC_MAX}</span>
              </span>
              <textarea
                className="dshgb-fb-textarea"
                value={description}
                maxLength={DESC_MAX}
                placeholder={selected.placeholder}
                onChange={(event) => { setDescription(event.target.value) }}
              />
            </label>
            <p className="dshgb-fb-hint">{t('feedback.markdownHint')}</p>
          </section>

          <section className="dshgb-page-card" style={{ ['--i' as string]: 3 }}>
            <div className="dshgb-page-section-head">
              <div>
                <h3>{t('feedback.diagnostics')}</h3>
                <p className="dshgb-page-section-sub">{t('feedback.diagnosticsHint')}</p>
              </div>
              <label className="dshgb-fb-switch">
                <input
                  type="checkbox"
                  className="dshgb-set-input"
                  aria-label={t('feedback.include')}
                  checked={includeDiagnostics}
                  onChange={(event) => { setIncludeDiagnostics(event.target.checked) }}
                />
                <span className="dshgb-set-switch" aria-hidden="true"><span className="dshgb-set-switch-knob" /></span>
                <span className="dshgb-fb-switchlabel">{t('feedback.include')}</span>
              </label>
            </div>
            <div className="dshgb-fb-diag" data-dim={includeDiagnostics ? undefined : 'true'}>
              {([
                [t('feedback.diag.version'), diagnostics.version],
                [t('feedback.diag.dsh'), diagnostics.dshVersion],
                [t('feedback.diag.system'), diagnostics.system],
                [t('feedback.diag.profile'), diagnostics.profile],
                [t('feedback.diag.page'), diagnostics.page],
                [t('feedback.diag.error'), diagnostics.lastError],
              ] as const).map(([label, value]) => (
                <div key={label} className="dshgb-fb-diagrow">
                  <span className="dshgb-fb-diaglabel">{label}</span>
                  <span className="dshgb-fb-diagvalue" title={value}>{value}</span>
                </div>
              ))}
            </div>
          </section>
        </div>

        <aside className="dshgb-fb-side">
          <section className="dshgb-page-card dshgb-fb-preview" style={{ ['--i' as string]: 4 }}>
            <div className="dshgb-fb-preview-head">
              <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" fill="currentColor">
                <path d="M8 .8a7.2 7.2 0 0 0-2.28 14.03c.36.07.49-.16.49-.35v-1.23c-2 .43-2.42-.96-2.42-.96-.33-.83-.8-1.05-.8-1.05-.66-.45.05-.44.05-.44.72.05 1.1.74 1.1.74.65 1.11 1.7.79 2.11.6.07-.47.25-.79.46-.97-1.6-.18-3.28-.8-3.28-3.56 0-.79.28-1.43.74-1.94-.08-.18-.32-.91.07-1.9 0 0 .6-.19 1.97.73a6.8 6.8 0 0 1 3.58 0c1.36-.92 1.96-.73 1.96-.73.4.99.15 1.72.08 1.9.46.51.73 1.15.73 1.94 0 2.77-1.68 3.38-3.29 3.55.26.23.49.66.49 1.34v1.99c0 .2.13.42.5.35A7.2 7.2 0 0 0 8 .8Z" />
              </svg>
              <span>{t('feedback.preview')}</span>
              <span className="dshgb-fb-badge">{t('feedback.chipPublic')}</span>
            </div>
            <div className="dshgb-fb-preview-body">
              <span className="dshgb-fb-preview-label">{t('feedback.fieldTitle')}</span>
              <div className="dshgb-fb-preview-title">
                {title.trim() === '' ? <span className="dshgb-fb-placeholder">{t('feedback.noTitle')}</span> : title.trim()}
              </div>
              <div className="dshgb-fb-preview-subhead">
                <span className="dshgb-fb-preview-label">{t('feedback.bodyEditable')}</span>
                {manualBody !== null && (
                  <button type="button" className="dshgb-page-link" onClick={() => { setManualBody(null) }}>
                    {t('feedback.resetBody')}
                  </button>
                )}
              </div>
              <textarea
                className="dshgb-fb-preview-text"
                value={body}
                spellCheck={false}
                onChange={(event) => { setManualBody(event.target.value) }}
              />
              {edited && <p className="dshgb-fb-hint">{t('feedback.edited')}</p>}
              {tooLong && <p className="dshgb-fb-warn">{t('feedback.tooLong')}</p>}
            </div>
            <div className="dshgb-fb-actions">
              <button
                type="button"
                className="dshgb-fb-submit"
                disabled={!canSubmit}
                onClick={submit}
              >
                {t('feedback.submit')}
              </button>
              <button type="button" className="dshgb-fb-copy" onClick={() => { void copy() }}>
                {t('feedback.copy')}
              </button>
              <p className="dshgb-fb-footnote">{t('feedback.footnote').replace('{repo}', FEEDBACK_REPO)}</p>
              {status !== null && (
                <p className="dshgb-fb-status" data-kind={status.kind} role="status" aria-live="polite">{status.message}</p>
              )}
            </div>
          </section>

          <section className="dshgb-page-card dshgb-fb-safety" style={{ ['--i' as string]: 5 }}>
            <span className="dshgb-fb-safety-mark" aria-hidden="true">
              <svg viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                <path d="M10 2.6 16 5v4.6c0 4-2.5 6.7-6 7.8-3.5-1.1-6-3.8-6-7.8V5Z" />
                <path d="m7.4 10 1.9 1.9 3.4-3.6" />
              </svg>
            </span>
            <div>
              <div className="dshgb-fb-safety-title">{t('feedback.safetyTitle')}</div>
              <p>{t('feedback.safetyBody')}</p>
            </div>
          </section>
        </aside>
      </div>
    </div>
  )
}
