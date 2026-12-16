import { useEffect, useState } from 'react'
import { CATEGORY_ORDER } from '../detector/types.ts'
import type { Translator } from '../kit.ts'
import { DictionarySection } from './DictionarySection.tsx'
import type { RecordStore } from '../store/records.ts'
import type { DictionaryStore } from '../store/dictionary.ts'
import type { Settings, SettingsStore } from '../store/settings.ts'
import type { UpdateController } from './useUpdateController.ts'

/** Detection categories in the fixed order the settings page lists them. */
const CATEGORIES = CATEGORY_ORDER

/** Props for the settings-page section registered as `settings.section`. */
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

/**
 * Glassbox settings page section.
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

  return (
    <section className="dshgb-settings dshgb-scope">
      <h2>{t('settings.title')}</h2>

      <label>
        <input
          type="checkbox"
          aria-label={t('settings.enabled')}
          checked={settings.enabled}
          onChange={(event) => patch({ enabled: event.target.checked })}
        />
        {t('settings.enabled')}
      </label>

      <fieldset>
        <legend>{t('settings.categories')}</legend>
        {CATEGORIES.map((category) => (
          <label key={category}>
            <input
              type="checkbox"
              aria-label={t(`category.${category}`)}
              checked={settings.categories[category]}
              onChange={(event) =>
                patch({
                  categories: { ...settings.categories, [category]: event.target.checked },
                })
              }
            />
            {t(`category.${category}`)}
          </label>
        ))}
      </fieldset>

      <fieldset>
        <legend>{t('settings.style')}</legend>
        <label>
          <input
            type="radio"
            name="dshgb-style"
            aria-label={t('settings.styleMask')}
            checked={settings.style === 'mask'}
            onChange={() => patch({ style: 'mask' })}
          />
          {t('settings.styleMask')}
        </label>
        <label>
          <input
            type="radio"
            name="dshgb-style"
            aria-label={t('settings.styleTag')}
            checked={settings.style === 'placeholder'}
            onChange={() => patch({ style: 'placeholder' })}
          />
          {t('settings.styleTag')}
        </label>
      </fieldset>

      <label>
        <input
          type="checkbox"
          aria-label={t('settings.numberPlaceholders')}
          checked={settings.numberPlaceholders}
          onChange={(event) => patch({ numberPlaceholders: event.target.checked })}
        />
        {t('settings.numberPlaceholders')}
      </label>

      <label>
        {t('settings.highEntropy')}
        <select
          aria-label={t('settings.highEntropy')}
          value={settings.highEntropy}
          onChange={(event) =>
            patch({ highEntropy: event.target.value as Settings['highEntropy'] })
          }
        >
          <option value="off">{t('settings.highEntropyOff')}</option>
          <option value="hint">{t('settings.highEntropyHint')}</option>
          <option value="check">{t('settings.highEntropyCheck')}</option>
        </select>
      </label>

      <label>
        {t('settings.records')}
        <select
          aria-label={t('settings.records')}
          value={settings.records}
          onChange={(event) => patch({ records: event.target.value as Settings['records'] })}
        >
          <option value="off">{t('settings.recordsOff')}</option>
          <option value="session">{t('settings.recordsSession')}</option>
          <option value="persist">{t('settings.recordsPersist')}</option>
        </select>
      </label>

      <div>
        <button
          type="button"
          className="dshgb-settings-btn"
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

      <label className="dshgb-settings-row">
        <input
          type="checkbox"
          aria-label={t('settings.hostObserve')}
          checked={settings.hostObserve}
          onChange={(event) => patch({ hostObserve: event.target.checked })}
        />
        <span>{t('settings.hostObserve')}</span>
      </label>

      {dictionary !== undefined && <DictionarySection t={t} store={dictionary} />}

      {update !== undefined && <AboutSection t={t} update={update} />}

      <div>
        <span>{t('settings.language')}</span>{' '}
        <span>{t('settings.languageHost')}</span>
      </div>
    </section>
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
    <fieldset className="dshgb-about">
      <legend>{t('about.title')}</legend>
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
    </fieldset>
  )
}
