/**
 * The DSHG page: the plugin's first-class sidebar surface.
 *
 * Five tabs, one data set. The page reads the same stores the composer bar
 * uses (settings, masked records, dictionary, seam observations) so there is
 * no second copy of anything. Nothing here can hold a raw value: the record
 * store keeps masked previews only and seam observations carry counts.
 */
import { useEffect, useMemo, useState, useSyncExternalStore } from 'react'
import { CATEGORY_ORDER } from '../detector/types.ts'
import type { Category } from '../detector/types.ts'
import type { SessionSource, Translator } from '../kit.ts'
import type { DictionaryStore } from '../store/dictionary.ts'
import { hashSessionId, type RecordStore, type RedactionRecord } from '../store/records.ts'
import type { SeamClient, SeamObservation } from '../store/seams.ts'
import type { Settings, SettingsStore } from '../store/settings.ts'
import { DictionarySection } from './DictionarySection.tsx'
import { GlassboxLogo } from './GlassboxLogo.tsx'
import { PrivacyFlow } from './PrivacyFlow.tsx'
import { SettingsSection } from './SettingsSection.tsx'
import { useUpdateController, type UpdateController } from './useUpdateController.ts'

/** Page tabs, in the order the rail lists them. */
type PageId = 'overview' | 'records' | 'flow' | 'dictionary' | 'settings'

const TABS: readonly PageId[] = ['overview', 'records', 'flow', 'dictionary', 'settings']

/** Tab caption keys. */
const TAB_LABEL: Readonly<Record<PageId, string>> = {
  overview: 'page.tab.overview',
  records: 'page.tab.records',
  flow: 'page.tab.flow',
  dictionary: 'page.tab.dictionary',
  settings: 'page.tab.settings',
}

/** How often the flow tab polls the host seam log while it is open. */
const FLOW_POLL_MS = 4000

const noSubscribe = (): (() => void) => () => {}
const noSession = (): string | undefined => undefined

export interface GlassboxPageProps {
  readonly t: Translator
  readonly store: SettingsStore
  readonly records: RecordStore
  readonly dictionary: DictionaryStore
  readonly seams: SeamClient
  /** The host's retained session, when the shell exposes its session list. */
  readonly sessionSource?: SessionSource | undefined
}

/** Follow the settings store so the overview ring and toggles stay live. */
function useSettings(store: SettingsStore): Settings {
  const [settings, setSettings] = useState<Settings>(() => store.get())
  useEffect(() => {
    setSettings(store.get())
    return store.subscribe(setSettings)
  }, [store])
  return settings
}

/** Records that were not undone, newest first as the store returns them. */
function activeRecords(records: readonly RedactionRecord[]): RedactionRecord[] {
  return records.filter((record) => record.undone !== true)
}

/** The session's records when there is a session, otherwise every kept record. */
function scopedRecords(records: RecordStore, sessionId: string | undefined): RedactionRecord[] {
  return sessionId === undefined
    ? activeRecords(records.listAll())
    : activeRecords(records.list(hashSessionId(sessionId)))
}

/** Distinct categories across a record list, in the fixed category order. */
function coveredCategories(records: readonly RedactionRecord[]): Category[] {
  const seen = new Set<Category>()
  for (const record of records) {
    for (const item of record.items) seen.add(item.category)
  }
  return CATEGORY_ORDER.filter((category) => seen.has(category))
}

function TabIcon({ id }: { id: PageId }): JSX.Element {
  const common = {
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.6,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  }
  switch (id) {
    case 'overview':
      return <svg viewBox="0 0 18 18" width="15" height="15" aria-hidden="true"><rect x="2.5" y="2.5" width="5.2" height="5.2" rx="1.4" {...common} /><rect x="10.3" y="2.5" width="5.2" height="5.2" rx="1.4" {...common} /><rect x="2.5" y="10.3" width="5.2" height="5.2" rx="1.4" {...common} /><rect x="10.3" y="10.3" width="5.2" height="5.2" rx="1.4" {...common} /></svg>
    case 'records':
      return <svg viewBox="0 0 18 18" width="15" height="15" aria-hidden="true"><path d="M3 5h12M3 9h12M3 13h8" {...common} /></svg>
    case 'flow':
      return <svg viewBox="0 0 18 18" width="15" height="15" aria-hidden="true"><circle cx="4" cy="4" r="1.7" {...common} /><circle cx="14" cy="7.5" r="1.7" {...common} /><circle cx="5" cy="14" r="1.7" {...common} /><path d="M5.4 5.1 12.4 7M5.1 5.6l-.1 6.7" {...common} /></svg>
    case 'dictionary':
      return <svg viewBox="0 0 18 18" width="15" height="15" aria-hidden="true"><path d="M4 3.2h8.2A1.8 1.8 0 0 1 14 5v9.8H5.2A1.2 1.2 0 0 1 4 13.6Z" {...common} /><path d="M4 13.6a1.2 1.2 0 0 1 1.2-1.2H14M7 6.4h4" {...common} /></svg>
    case 'settings':
      return <svg viewBox="0 0 18 18" width="15" height="15" aria-hidden="true"><circle cx="9" cy="9" r="2.2" {...common} /><path d="M7.6 2.5h2.8l.4 1.6c.5.2 1 .5 1.3.8l1.5-.5 1.4 2.4-1.2 1.1c.1.6.1 1.1 0 1.7l1.2 1.1-1.4 2.4-1.5-.5c-.4.3-.8.6-1.3.8l-.4 1.6H7.6l-.4-1.6c-.5-.2-1-.5-1.3-.8l-1.5.5-1.4-2.4 1.2-1.1a5.5 5.5 0 0 1 0-1.7L3 6.8l1.4-2.4 1.5.5c.4-.3.8-.6 1.3-.8Z" {...common} /></svg>
  }
}

/** Protection ring: enabled categories over the full set. */
function ProtectionRing({ t, enabled, total }: { t: Translator; enabled: number; total: number }): JSX.Element {
  const radius = 46
  const circumference = 2 * Math.PI * radius
  const filled = total === 0 ? 0 : (enabled / total) * circumference
  return (
    <div className="dshgb-page-ring">
      <svg viewBox="0 0 120 120" role="img" aria-label={t('page.overview.ring').replace('{on}', String(enabled)).replace('{total}', String(total))}>
        <circle cx="60" cy="60" r={radius} fill="none" stroke="var(--dshgb-line)" strokeWidth="9" />
        <circle
          cx="60"
          cy="60"
          r={radius}
          fill="none"
          stroke="var(--dshgb-accent)"
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={`${filled} ${circumference}`}
          transform="rotate(-90 60 60)"
        />
      </svg>
      <div className="dshgb-page-ring-value">
        <span className="dshgb-page-ring-num">{enabled}/{total}</span>
        <span className="dshgb-page-ring-label">{t('page.overview.ringLabel')}</span>
      </div>
    </div>
  )
}

interface OverviewProps {
  readonly t: Translator
  readonly store: SettingsStore
  readonly records: RecordStore
  readonly seams: SeamClient
  readonly sessionId: string | undefined
  readonly onNavigate: (page: PageId) => void
}

function OverviewTab({ t, store, records, seams, sessionId, onNavigate }: OverviewProps): JSX.Element {
  const settings = useSettings(store)
  const [observations, setObservations] = useState<readonly SeamObservation[]>([])

  // One seam read when the overview mounts; the flow tab owns the live poll.
  useEffect(() => {
    let alive = true
    if (sessionId === undefined) {
      setObservations([])
      return () => { alive = false }
    }
    void seams.get(sessionId).then((list) => {
      if (alive) setObservations(list)
    })
    return () => { alive = false }
  }, [seams, sessionId])

  const scoped = useMemo(() => scopedRecords(records, sessionId), [records, sessionId])
  const covered = useMemo(() => coveredCategories(scoped), [scoped])
  const enabled = CATEGORY_ORDER.filter((category) => settings.categories[category]).length
  const total = CATEGORY_ORDER.length
  const recent = scoped.slice(0, 5)

  const stats = [
    { label: t('page.stat.session'), value: scoped.length },
    { label: t('page.stat.categories'), value: covered.length },
    { label: t('page.stat.records'), value: records.count() },
    { label: t('page.stat.seams'), value: observations.length },
  ]

  return (
    <>
      <div className="dshgb-page-hero dshgb-page-card">
        <ProtectionRing t={t} enabled={enabled} total={total} />
        <div>
          <h2>{t('page.overview.headline')}</h2>
          <p>{t('page.overview.note')}</p>
          <span className="dshgb-page-status" data-on={settings.enabled ? 'true' : 'false'}>
            <span className="dshgb-page-status-dot" aria-hidden="true" />
            {settings.enabled ? t('page.overview.on') : t('page.overview.off')}
          </span>
        </div>
      </div>

      <div className="dshgb-page-stats">
        {stats.map((stat) => (
          <div key={stat.label} className="dshgb-page-stat">
            <span className="dshgb-page-stat-label">{stat.label}</span>
            <span className="dshgb-page-stat-value">{stat.value}</span>
          </div>
        ))}
      </div>

      <div className="dshgb-page-card">
        <div className="dshgb-page-section-head">
          <h3>{t('page.recent')}</h3>
          <button type="button" className="dshgb-page-link" onClick={() => { onNavigate('records') }}>
            {t('page.viewAll')}
          </button>
        </div>
        {recent.length === 0
          ? <p className="dshgb-page-empty">{t('page.records.empty')}</p>
          : <RecordList t={t} records={recent} />}
      </div>

      <div className="dshgb-page-card">
        <div className="dshgb-page-section-head"><h3>{t('page.quick')}</h3></div>
        <div className="dshgb-page-quick">
          <button type="button" className="dshgb-page-quick-btn" onClick={() => { onNavigate('records') }}>{t('page.tab.records')}</button>
          <button type="button" className="dshgb-page-quick-btn" onClick={() => { onNavigate('flow') }}>{t('page.tab.flow')}</button>
          <button type="button" className="dshgb-page-quick-btn" onClick={() => { onNavigate('dictionary') }}>{t('page.tab.dictionary')}</button>
          <button type="button" className="dshgb-page-quick-btn" onClick={() => { onNavigate('settings') }}>{t('page.tab.settings')}</button>
        </div>
      </div>
    </>
  )
}

function RecordList({ t, records }: { t: Translator; records: readonly RedactionRecord[] }): JSX.Element {
  return (
    <ol className="dshgb-page-records">
      {records.map((record) => (
        <li key={record.id} className="dshgb-page-record">
          <span className="dshgb-page-record-time">{new Date(record.at).toLocaleString()}</span>
          <span className="dshgb-page-record-via">{t(`privacy.via.${record.via}`)}</span>
          <span className="dshgb-page-record-items">
            {record.items.map((item, index) => (
              <span key={`${record.id}-${index}`} className="dshgb-page-record-item">
                <span className="dshgb-page-record-cat">{t(`category.${item.category}`)}</span>
                <span className="dshgb-page-preview">{item.previews[0] ?? ''}</span>
                <span className="dshgb-page-arrow" aria-hidden="true">→</span>
                <span className="dshgb-page-placeholder">{item.placeholder}</span>
              </span>
            ))}
          </span>
        </li>
      ))}
    </ol>
  )
}

interface RecordsProps {
  readonly t: Translator
  readonly records: RecordStore
  readonly sessionId: string | undefined
}

function RecordsTab({ t, records, sessionId }: RecordsProps): JSX.Element {
  const [filter, setFilter] = useState<Category | 'all'>('all')
  const all = useMemo(() => scopedRecords(records, sessionId), [records, sessionId])
  const covered = useMemo(() => coveredCategories(all), [all])
  const list = filter === 'all'
    ? all
    : all.filter((record) => record.items.some((item) => item.category === filter))

  return (
    <div className="dshgb-page-card">
      <div className="dshgb-page-section-head">
        <h3>{t('page.tab.records')}</h3>
        <span className="dshgb-page-scope">{sessionId === undefined ? t('page.scope.all') : t('page.scope.session')}</span>
      </div>
      <p className="dshgb-page-note">{t('page.records.note')}</p>
      {all.length > 0 && (
        <div className="dshgb-page-filters">
          <button type="button" className="dshgb-page-filter" data-active={filter === 'all' ? 'true' : undefined} aria-pressed={filter === 'all'} onClick={() => { setFilter('all') }}>
            {t('page.records.all')}
          </button>
          {covered.map((category) => (
            <button
              key={category}
              type="button"
              className="dshgb-page-filter"
              data-active={filter === category ? 'true' : undefined}
              aria-pressed={filter === category}
              onClick={() => { setFilter(category) }}
            >
              {t(`category.${category}`)}
            </button>
          ))}
        </div>
      )}
      {list.length === 0
        ? <p className="dshgb-page-empty">{all.length === 0 ? t('page.records.empty') : t('page.records.emptyFilter')}</p>
        : <RecordList t={t} records={list} />}
    </div>
  )
}

interface FlowProps {
  readonly t: Translator
  readonly store: SettingsStore
  readonly seams: SeamClient
  readonly sessionId: string | undefined
}

function FlowTab({ t, store, seams, sessionId }: FlowProps): JSX.Element {
  const settings = useSettings(store)
  const [observations, setObservations] = useState<readonly SeamObservation[]>([])
  const [autoRefresh, setAutoRefresh] = useState(true)
  const [tick, setTick] = useState(0)

  useEffect(() => {
    let alive = true
    const load = async (): Promise<void> => {
      if (sessionId === undefined || !settings.hostObserve) {
        if (alive) setObservations([])
        return
      }
      const list = await seams.get(sessionId)
      if (alive) setObservations(list)
    }
    void load()
    if (!autoRefresh) return () => { alive = false }
    const timer = setInterval(() => { void load() }, FLOW_POLL_MS)
    return () => {
      alive = false
      clearInterval(timer)
    }
  }, [seams, sessionId, settings.hostObserve, autoRefresh, tick])

  return (
    <div className="dshgb-page-card">
      <div className="dshgb-page-section-head">
        <h3>{t('flow.title')}</h3>
        <div className="dshgb-page-flow-actions">
          <button
            type="button"
            role="switch"
            aria-checked={autoRefresh}
            aria-label={t('privacy.autoRefresh')}
            className="dshgb-switch"
            onClick={() => { setAutoRefresh((value) => !value) }}
          >
            <span className="dshgb-switch-track" aria-hidden="true"><span className="dshgb-switch-knob" /></span>
            <span className="dshgb-switch-label">{t('privacy.autoRefresh')}</span>
          </button>
          <button type="button" className="dshgb-btn" aria-label={t('privacy.refresh')} onClick={() => { setTick((value) => value + 1) }}>
            {t('privacy.refresh')}
          </button>
        </div>
      </div>
      {sessionId === undefined
        ? <p className="dshgb-page-empty">{t('page.flow.noSession')}</p>
        : (
            <>
              <p className="dshgb-page-note">{t('flow.note')}</p>
              {observations.length > 0 && (
                <div className="dshgb-privacy-alert" role="alert">
                  <strong>{t('privacy.alert.title')}</strong>
                  <p>{t('privacy.alert.body').replace('{n}', String(observations.length))}</p>
                </div>
              )}
              <PrivacyFlow observations={observations} t={t} />
            </>
          )}
    </div>
  )
}

/**
 * The DSHG page.
 * @param props - translator, the four stores and the host session bridge.
 */
export function GlassboxPage({
  t,
  store,
  records,
  dictionary,
  seams,
  sessionSource,
}: GlassboxPageProps): JSX.Element {
  const [page, setPage] = useState<PageId>('overview')
  const update = useUpdateController(t)
  const sessionId = useSyncExternalStore(
    sessionSource?.subscribe ?? noSubscribe,
    sessionSource?.get ?? noSession,
    sessionSource?.get ?? noSession,
  )

  const navigate = (next: PageId): void => { setPage(next) }

  const content = (() => {
    switch (page) {
      case 'overview':
        return <OverviewTab t={t} store={store} records={records} seams={seams} sessionId={sessionId} onNavigate={navigate} />
      case 'records':
        return <RecordsTab t={t} records={records} sessionId={sessionId} />
      case 'flow':
        return <FlowTab t={t} store={store} seams={seams} sessionId={sessionId} />
      case 'dictionary':
        return (
          <div className="dshgb-page-card">
            <div className="dshgb-page-section-head"><h3>{t('page.tab.dictionary')}</h3></div>
            <p className="dshgb-page-note">{t('page.dictionary.note')}</p>
            <DictionarySection t={t} store={dictionary} />
          </div>
        )
      case 'settings':
        return (
          <div className="dshgb-page-card">
            <SettingsSection t={t} store={store} records={records} update={update} />
          </div>
        )
    }
  })()

  return (
    <div className="dshgb-page dshgb-scope">
      <header className="dshgb-page-head">
        <div className="dshgb-page-headtop">
          <div className="dshgb-page-brand">
            <span className="dshgb-page-mark" aria-hidden="true"><GlassboxLogo size={26} /></span>
            <div className="dshgb-page-titlewrap">
              <h1 className="dshgb-page-title">{t('page.title')}</h1>
              <span className="dshgb-page-sub">{t('page.subtitle')}</span>
            </div>
          </div>
          <UpdateButton t={t} update={update} />
        </div>
        <nav className="dshgb-page-tabs" role="tablist" aria-label={t('page.title')}>
          {TABS.map((id) => (
            <button
              key={id}
              type="button"
              role="tab"
              className="dshgb-page-tab"
              data-active={id === page ? 'true' : undefined}
              aria-selected={id === page}
              onClick={() => { navigate(id) }}
            >
              <TabIcon id={id} />
              <span>{t(TAB_LABEL[id])}</span>
            </button>
          ))}
        </nav>
      </header>
      <div className="dshgb-page-body">
        <div className="dshgb-page-pane" key={page} role="tabpanel">{content}</div>
      </div>
    </div>
  )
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
function UpdateButton({ t, update }: { t: Translator; update: UpdateController }): JSX.Element | null {
  const progress = update.progress
  const busy = update.updating && progress !== null
  if (busy) {
    const percent = Math.max(4, Math.min(100, Math.round(progress.percent)))
    const stage = progress.stage
    const label = stage === 'restart'
      ? t('update.restarting')
      : stage === 'install'
        ? `${t('update.installing')} ${percent}%`
        : stage === 'verify'
          ? `${t('update.verifying')} ${percent}%`
          : `${t('update.downloading')} ${percent}%`
    const rate = stage === 'download' && progress.bytesPerSecond !== undefined
      ? ` · ${formatRate(progress.bytesPerSecond)}`
      : ''
    return (
      <div
        className="dshgb-update dshgb-update-busy"
        role="status"
        aria-live="polite"
        title={progress.message}
      >
        <span className="dshgb-update-fill" style={{ width: `${percent}%` }} aria-hidden="true" />
        <span className="dshgb-update-spin" aria-hidden="true" />
        <span className="dshgb-update-label">{label}{rate}</span>
      </div>
    )
  }
  if (update.info === null) return null
  return (
    <button
      type="button"
      className="dshgb-update"
      onClick={() => { void update.run() }}
      title={t('update.tip').replace('{latest}', update.info.latest)}
    >
      <svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true">
        <path d="M8 12.5V4M8 4 4.6 7.4M8 4l3.4 3.4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span>{t('update.button')}</span>
    </button>
  )
}

/** Bytes per second as KB/s or MB/s. */
function formatRate(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB/s`
  return `${Math.max(1, Math.round(bytes / 1024))} KB/s`
}
