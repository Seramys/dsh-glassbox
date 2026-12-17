import { useMemo, useState, useEffect } from 'react'
import { CATEGORY_ORDER } from '../detector/types.ts'
import type { Translator } from '../kit.ts'
import { scanDraft } from '../detector/engine.ts'
import { buildReplacement } from '../detector/replace.ts'
import type { RecordStore } from '../store/records.ts'
import type { DictionaryStore } from '../store/dictionary.ts'
import type { Settings, SettingsStore } from '../store/settings.ts'
import { DictionarySection } from './DictionarySection.tsx'
import { Select } from './Select.tsx'
import type { UpdateController } from './useUpdateController.ts'

/** Detection categories in the fixed order the settings page lists them. */
const CATEGORIES = CATEGORY_ORDER

/** The sample draft the replacement-style preview runs on. */
const PREVIEW_SAMPLE = '电话 13800138000，邮箱 zhang.san@qq.com'

/** Props for the settings page (the DSHG page's Settings tab). */
export interface SettingsSectionProps {
  readonly t: Translator
  readonly store: SettingsStore
  /** The user's custom dictionary; absent hides the manager. */
  readonly dictionary?: DictionaryStore
  /** Optional records facade; absent disables clearing (nothing to clear). */
  readonly records?: RecordStore & { count?: () => number }
  /** The self-update controller; absent hides the About block. */
  readonly update?: UpdateController
}

/** The outcome of a confirmed clear, shown beside the button. */
interface ClearedState {
  readonly count: number | null
}

/** One card in the settings grid. */
function SettingsCard({
  title,
  hint,
  children,
  wide = false,
  index = 0,
}: {
  title?: string
  hint?: string
  children: React.ReactNode
  wide?: boolean
  index?: number
}): JSX.Element {
  return (
    <section className="dshgb-set-card" data-wide={wide ? 'true' : undefined} style={{ ['--i' as string]: index }}>
      {title !== undefined && (
        <header className="dshgb-set-cardhead">
          <h3>{title}</h3>
          {hint !== undefined && <p>{hint}</p>}
        </header>
      )}
      <div className="dshgb-set-cardbody">{children}</div>
    </section>
  )
}

/** A switch-styled checkbox that keeps the native input for accessibility. */
function SwitchRow({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string
  hint?: string
  checked: boolean
  onChange: (next: boolean) => void
}): JSX.Element {
  return (
    <label className="dshgb-set-switchrow">
      <input
        type="checkbox"
        className="dshgb-set-input"
        aria-label={label}
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
      <span className="dshgb-set-switch" aria-hidden="true"><span className="dshgb-set-switch-knob" /></span>
      <span className="dshgb-set-switchtext">
        <span className="dshgb-set-switchlabel">{label}</span>
        {hint !== undefined && <span className="dshgb-set-switchhint">{hint}</span>}
      </span>
    </label>
  )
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
export function SettingsSection({ t, store, records, dictionary, update }: SettingsSectionProps): JSX.Element {
  const [settings, setSettings] = useState<Settings>(() => store.get())
  const [confirming, setConfirming] = useState(false)
  const [cleared, setCleared] = useState<ClearedState | null>(null)

  // Follow external store changes; unsubscribe on unmount. An unrelated
  // settings change disarms a pending clear confirmation.
  useEffect(() => {
    setSettings(store.get())
    return store.subscribe((next) => {
      setSettings(next)
      setConfirming(false)
    })
  }, [store])

  const patch = (next: Partial<Settings>): void => {
    store.set(next)
  }

  const clearRecords = (): void => {
    if (records === undefined) return
    if (!confirming) {
      setConfirming(true)
      setCleared(null)
      return
    }
    const count = records.count?.()
    records.clear()
    setCleared({ count: count ?? null })
    setConfirming(false)
  }

  // Live preview of the replacement style: the sample draft is scanned with
  // the current category switches and rewritten with the current style, so
  // toggling either option shows the exact result immediately.
  const preview = useMemo(() => {
    const hits = scanDraft(PREVIEW_SAMPLE, {
      categories: settings.categories,
      highEntropy: settings.highEntropy,
    })
    return buildReplacement(PREVIEW_SAMPLE, hits, {
      style: settings.style,
      numberPlaceholders: settings.numberPlaceholders,
    }).text
  }, [settings.categories, settings.highEntropy, settings.style, settings.numberPlaceholders])

  const enabledCount = CATEGORIES.filter((category) => settings.categories[category]).length

  return (
    <div className="dshgb-set dshgb-scope">
      <div className="dshgb-set-grid">
        <SettingsCard index={0}>
          <div className="dshgb-set-master">
            <div className="dshgb-set-mastertext">
              <h2>{t('settings.title')}</h2>
              <p className="dshgb-set-masterhint">{t('settings.masterHint')}</p>
            </div>
            <label className="dshgb-set-masterswitch">
              <input
                type="checkbox"
                className="dshgb-set-input"
                aria-label={t('settings.enabled')}
                checked={settings.enabled}
                onChange={(event) => patch({ enabled: event.target.checked })}
              />
              <span className="dshgb-set-switch" aria-hidden="true"><span className="dshgb-set-switch-knob" /></span>
              <span className="dshgb-set-masterlabel">{t('settings.enabled')}</span>
            </label>
          </div>
        </SettingsCard>

        <SettingsCard
          index={1}
          title={t('settings.categories')}
          hint={t('settings.categoriesHint').replace('{on}', String(enabledCount)).replace('{total}', String(CATEGORIES.length))}
        >
          <div className="dshgb-set-categories">
            {CATEGORIES.map((category) => (
              <label key={category} className="dshgb-set-cat" data-on={settings.categories[category] ? 'true' : 'false'}>
                <input
                  type="checkbox"
                  className="dshgb-set-input"
                  aria-label={t(`category.${category}`)}
                  checked={settings.categories[category]}
                  onChange={(event) =>
                    patch({
                      categories: { ...settings.categories, [category]: event.target.checked },
                    })
                  }
                />
                <span className="dshgb-set-cat-tick" aria-hidden="true">
                  <svg viewBox="0 0 12 12" width="10" height="10"><path d="M2 6.2 4.8 9 10 3.4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </span>
                <span className="dshgb-set-cat-label">{t(`category.${category}`)}</span>
              </label>
            ))}
          </div>
        </SettingsCard>

        <SettingsCard index={2} title={t('settings.style')} hint={t('settings.styleHint')} wide>
          <div className="dshgb-set-styles" role="radiogroup" aria-label={t('settings.style')}>
            <label className="dshgb-set-style" data-on={settings.style === 'mask' ? 'true' : 'false'}>
              <input
                type="radio"
                className="dshgb-set-input"
                name="dshgb-style"
                aria-label={t('settings.styleMask')}
                checked={settings.style === 'mask'}
                onChange={() => patch({ style: 'mask' })}
              />
              <span className="dshgb-set-style-dot" aria-hidden="true" />
              <span className="dshgb-set-style-text">
                <span className="dshgb-set-style-title">{t('settings.styleMask')}</span>
                <span className="dshgb-set-style-desc">{t('settings.styleMaskHint')}</span>
              </span>
            </label>
            <label className="dshgb-set-style" data-on={settings.style === 'placeholder' ? 'true' : 'false'}>
              <input
                type="radio"
                className="dshgb-set-input"
                name="dshgb-style"
                aria-label={t('settings.styleTag')}
                checked={settings.style === 'placeholder'}
                onChange={() => patch({ style: 'placeholder' })}
              />
              <span className="dshgb-set-style-dot" aria-hidden="true" />
              <span className="dshgb-set-style-text">
                <span className="dshgb-set-style-title">{t('settings.styleTag')}</span>
                <span className="dshgb-set-style-desc">{t('settings.styleTagHint')}</span>
              </span>
            </label>
            <SwitchRow
              label={t('settings.numberPlaceholders')}
              checked={settings.numberPlaceholders}
              onChange={(next) => patch({ numberPlaceholders: next })}
            />
          </div>
          <div className="dshgb-set-preview" aria-live="polite">
            <span className="dshgb-set-preview-label">{t('settings.previewLabel')}</span>
            <div className="dshgb-set-preview-rows">
              <div className="dshgb-set-preview-row">
                <span className="dshgb-set-preview-tag">{t('settings.previewBefore')}</span>
                <code>{PREVIEW_SAMPLE}</code>
              </div>
              <div className="dshgb-set-preview-row dshgb-set-preview-after">
                <span className="dshgb-set-preview-tag">{t('settings.previewAfter')}</span>
                <code>{preview}</code>
              </div>
            </div>
          </div>
        </SettingsCard>

        <SettingsCard index={3} title={t('settings.behavior')}>
          <div className="dshgb-set-fields">
            <div className="dshgb-set-field">
              <span className="dshgb-set-field-label">{t('settings.highEntropy')}</span>
              <Select
                label={t('settings.highEntropy')}
                value={settings.highEntropy}
                options={[
                  { value: 'off', label: t('settings.highEntropyOff') },
                  { value: 'hint', label: t('settings.highEntropyHint') },
                  { value: 'check', label: t('settings.highEntropyCheck') },
                ]}
                onChange={(next) => patch({ highEntropy: next })}
              />
            </div>
            <div className="dshgb-set-field">
              <span className="dshgb-set-field-label">{t('settings.records')}</span>
              <Select
                label={t('settings.records')}
                value={settings.records}
                options={[
                  { value: 'off', label: t('settings.recordsOff') },
                  { value: 'session', label: t('settings.recordsSession') },
                  { value: 'persist', label: t('settings.recordsPersist') },
                ]}
                onChange={(next) => patch({ records: next })}
              />
            </div>
            <SwitchRow
              label={t('settings.hostObserve')}
              hint={t('settings.hostObserveHint')}
              checked={settings.hostObserve}
              onChange={(next) => patch({ hostObserve: next })}
            />
            <div className="dshgb-set-clear">
              <button
                type="button"
                className="dshgb-settings-btn dshgb-set-clearbtn"
                aria-label={t(confirming ? 'settings.clearConfirm' : 'settings.clearRecords')}
                disabled={records === undefined}
                onClick={clearRecords}
              >
                {t(confirming ? 'settings.clearConfirm' : 'settings.clearRecords')}
              </button>
              {cleared !== null && (
                <span className="dshgb-settings-status" role="status" aria-live="polite">
                  {t('settings.cleared')}
                  {cleared.count !== null ? ` (${cleared.count})` : ''}
                </span>
              )}
            </div>
          </div>
        </SettingsCard>

        {update !== undefined && (
          <SettingsCard index={4} title={t('about.title')} wide>
            <AboutSection t={t} update={update} />
          </SettingsCard>
        )}

        {dictionary !== undefined && (
          <SettingsCard index={5} title={t('dictionary.legend')}>
            <DictionarySection t={t} store={dictionary} />
          </SettingsCard>
        )}

        <SettingsCard index={6}>
          <div className="dshgb-set-language">
            <span>{t('settings.language')}</span>
            <span className="dshgb-set-language-value">{t('settings.languageHost')}</span>
          </div>
        </SettingsCard>
      </div>
    </div>
  )
}

/**
 * The About block: version, install kind, a manual check, and the update run
 * with its live percentage. It reads the same controller as the page header, so
 * starting an update in one place is reflected in the other.
 */
function AboutSection({ t, update }: { t: Translator; update: UpdateController }): JSX.Element {
  const busy = update.checking || update.updating
  const progress = update.progress
  return (
    <div className="dshgb-about">
      <dl className="dshgb-about-rows">
        <div>
          <dt>{t('about.version')}</dt>
          <dd className="dshgb-about-version">
            {update.current ?? t('about.unknown')}
            {progress?.running === true && (
              <span className="dshgb-about-percent" aria-live="polite">
                {Math.round(progress.percent)}%
              </span>
            )}
          </dd>
        </div>
        <div>
          <dt>{t('about.install')}</dt>
          <dd>{update.installKind === 'local' ? t('about.local') : t('about.npm')}</dd>
        </div>
        <div>
          <dt>{t('about.package')}</dt>
          <dd><code>dsh-glassbox</code></dd>
        </div>
      </dl>
      {progress?.running === true && (
        <div className="dshgb-about-progress" role="status" aria-live="polite">
          <span className="dshgb-about-progress-fill" style={{ width: `${Math.max(2, Math.min(100, progress.percent))}%` }} aria-hidden="true" />
          <span className="dshgb-about-progress-text">{progress.message}</span>
        </div>
      )}
      <div className="dshgb-about-actions">
        <button
          type="button"
          className="dshgb-settings-btn"
          disabled={busy}
          aria-label={t('about.check')}
          onClick={() => { void update.check() }}
        >
          {update.checking ? t('about.checking') : t('about.check')}
        </button>
        {update.info !== null && (
          <button
            type="button"
            className="dshgb-settings-btn dshgb-about-update"
            disabled={busy}
            aria-label={t('about.update').replace('{latest}', update.info.latest)}
            onClick={() => { void update.run() }}
          >
            {update.updating
              ? t('about.updating').replace('{percent}', String(Math.round(progress?.percent ?? 0)))
              : t('about.update').replace('{latest}', update.info.latest)}
          </button>
        )}
      </div>
      {update.message !== null && (
        <p className="dshgb-about-message" role="status" aria-live="polite">{update.message}</p>
      )}
    </div>
  )
}
