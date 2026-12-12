import { useEffect, useState } from 'react'
import type { Category } from '../detector/types.ts'
import type { SessionSlotProps, Translator } from '../kit.ts'
import type { RecordStore, RedactionRecord } from '../store/records.ts'
import { hashSessionId } from '../store/records.ts'
import type { SeamClient, SeamObservation } from '../store/seams.ts'
import type { SettingsStore } from '../store/settings.ts'

/** Props for the session's privacy view tab. */
export interface PrivacyViewProps extends SessionSlotProps {
  readonly t: Translator
  /** The records facade; absent means nothing to show. */
  readonly records?: RecordStore
  /** Host seam counts; absent hides the outbound section. */
  readonly seams?: SeamClient
  readonly store?: SettingsStore
}

/** Category counts across the session's records, most frequent first. */
function categoryTotals(records: readonly RedactionRecord[]): Array<[Category, number]> {
  const counts = new Map<Category, number>()
  for (const record of records) {
    if (record.undone === true) continue
    for (const item of record.items) {
      counts.set(item.category, (counts.get(item.category) ?? 0) + item.count)
    }
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1])
}

/**
 * The session's privacy timeline: one row per redaction action, oldest first,
 * plus a summary of what was redacted and how often.
 *
 * Every value here is masked — the records store never holds a raw value, so
 * this view cannot leak one even by accident.
 */
export function PrivacyView({ t, records, seams, store, sessionId }: PrivacyViewProps): JSX.Element {
  const [records_, setRecords] = useState<readonly RedactionRecord[]>([])
  const [observations, setObservations] = useState<readonly SeamObservation[]>([])
  const [tick, setTick] = useState(0)

  useEffect(() => {
    if (records === undefined || sessionId === undefined) {
      setRecords([])
      return
    }
    // The records store has no subscription; re-read on every render pass and
    // when the tab is re-opened (the parent remounts this view on switch).
    setRecords(records.list(hashSessionId(sessionId)))
  }, [records, sessionId, tick])

  useEffect(() => {
    if (seams === undefined || sessionId === undefined) {
      setObservations([])
      return
    }
    if (store !== undefined && !store.get().hostObserve) {
      setObservations([])
      return
    }
    let cancelled = false
    void seams.get(sessionId).then((list) => {
      if (!cancelled) setObservations(list)
    })
    return () => {
      cancelled = true
    }
  }, [seams, sessionId, store, tick])

  if (records === undefined) {
    return <div className="dshgb-privacy-view dshgb-scope"><p className="dshgb-privacy-empty">{t('privacy.disabled')}</p></div>
  }

  const totals = categoryTotals(records_)
  const actions = records_.filter((record) => record.undone !== true)
  const items = totals.reduce((sum, [, count]) => sum + count, 0)

  return (
    <div className="dshgb-privacy-view dshgb-scope">
      <header className="dshgb-privacy-head">
        <h3>{t('privacy.title')}</h3>
        <button
          type="button"
          className="dshgb-btn"
          onClick={() => setTick((value) => value + 1)}
          aria-label={t('privacy.refresh')}
        >
          {t('privacy.refresh')}
        </button>
      </header>

      {observations.length > 0 && (
        <section className="dshgb-privacy-seams">
          <h4>{t('privacy.seamsTitle')}</h4>
          <p className="dshgb-privacy-summary">{t('privacy.seamsNote')}</p>
          <ul className="dshgb-privacy-seamlist">
            {observations.map((observation, index) => (
              <li key={index} className="dshgb-privacy-seam">
                <time className="dshgb-privacy-time">
                  {new Date(observation.at).toLocaleString()}
                </time>
                <span className="dshgb-privacy-via">
                  {t(`privacy.seam.${observation.seam}`)}
                </span>
                <span className="dshgb-privacy-seamcount">
                  {Object.entries(observation.counts)
                    .map(([category, count]) => `${t(`category.${category}`)} ×${count}`)
                    .join(' · ')}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {actions.length === 0 ? (
        <p className="dshgb-privacy-empty">{t('privacy.empty')}</p>
      ) : (
        <>
          <p className="dshgb-privacy-summary">
            {t('privacy.summary')
              .replace('{actions}', String(actions.length))
              .replace('{items}', String(items))}
          </p>
          {totals.length > 0 && (
            <div className="dshgb-privacy-chips">
              {totals.map(([category, count]) => (
                <span key={category} className="dshgb-chip">
                  {t(`category.${category}`)} ×{count}
                </span>
              ))}
            </div>
          )}
          <ol className="dshgb-privacy-timeline">
            {actions.map((record) => (
              <li key={record.id} className="dshgb-privacy-entry">
                <time className="dshgb-privacy-time">
                  {new Date(record.at).toLocaleString()}
                </time>
                <span className="dshgb-privacy-via">{t(`privacy.via.${record.via}`)}</span>
                <ul className="dshgb-privacy-items">
                  {record.items.map((item, index) => (
                    <li key={index}>
                      <span className="dshgb-privacy-cat">{t(`category.${item.category}`)}</span>
                      <span className="dshgb-privacy-preview">
                        {item.previews[0] ?? ''}
                      </span>
                      <span className="dshgb-privacy-arrow" aria-hidden="true">→</span>
                      <span className="dshgb-privacy-placeholder">{item.placeholder}</span>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </>
      )}
    </div>
  )
}
