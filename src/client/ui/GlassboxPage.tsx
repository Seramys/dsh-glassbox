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
import { useEffect, useMemo, useState, useSyncExternalStore } from 'react'
import { CATEGORY_ORDER } from '../detector/types.ts'
import type { Category } from '../detector/types.ts'
import type { SessionSource, Translator } from '../kit.ts'
import type { DictionaryStore } from '../store/dictionary.ts'
import { hashSessionId, type RecordStore, type RedactionRecord } from '../store/records.ts'
import type { SeamClient, SeamObservation, SeamSession } from '../store/seams.ts'
import type { Settings, SettingsStore } from '../store/settings.ts'
import { DictionarySection } from './DictionarySection.tsx'
import { FeedbackTab } from './FeedbackTab.tsx'
import { GlassboxLogo } from './GlassboxLogo.tsx'
import { PrivacyFlow } from './PrivacyFlow.tsx'
import { SettingsSection } from './SettingsSection.tsx'
import { useUpdateController, type UpdateController } from './useUpdateController.ts'

/** Page tabs, in the order the rail lists them. */
type PageId = 'overview' | 'records' | 'flow' | 'dictionary' | 'settings' | 'feedback'

const TABS: readonly PageId[] = ['overview', 'records', 'flow', 'dictionary', 'settings', 'feedback']

/** Tab caption keys. */
const TAB_LABEL: Readonly<Record<PageId, string>> = {
  overview: 'page.tab.overview',
  records: 'page.tab.records',
  flow: 'page.tab.flow',
  dictionary: 'page.tab.dictionary',
  settings: 'page.tab.settings',
  feedback: 'page.tab.feedback',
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

/** Total item count across records. */
function itemCount(records: readonly RedactionRecord[]): number {
  return records.reduce((sum, record) => sum + record.items.reduce((inner, item) => inner + item.count, 0), 0)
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
      return <svg viewBox="0 0 18 18" width="15" height="15" aria-hidden="true"><path d="M4 3.2h8.2A1.8 1.8 0 0 1 14 5v9.8H5.2A1.2 1.2 0 0 1 4 13.6Z" {...common} /><path d="M3.9 13.6a1.2 1.2 0 0 1 1.2-1.2H14M7 6.4h4" {...common} /></svg>
    case 'settings':
      return <svg viewBox="0 0 18 18" width="15" height="15" aria-hidden="true"><circle cx="9" cy="9" r="2.2" {...common} /><path d="M7.6 2.5h2.8l.4 1.6c.5.2 1 .5 1.3.8l1.5-.5 1.4 2.4-1.2 1.1c.1.6.1 1.1 0 1.7l1.2 1.1-1.4 2.4-1.5-.5c-.4.3-.8.6-1.3.8l-.4 1.6H7.6l-.4-1.6c-.5-.2-1-.5-1.3-.8l-1.5.5-1.4-2.4 1.2-1.1a5.5 5.5 0 0 1 0-1.7L3 6.8l1.4-2.4 1.5.5c.4-.3.8-.6 1.3-.8Z" {...common} /></svg>
    case 'feedback':
      return <svg viewBox="0 0 18 18" width="15" height="15" aria-hidden="true"><path d="M3 3.6h12v8.2H8.2L5 14.4v-2.6H3Z" {...common} /><path d="M6.4 6.4h5.2M6.4 9h3.4" {...common} /></svg>
  }
}

/** Stat-card icons (20px tile glyphs), matching the DSHQ stat-card rhythm. */
function StatIcon({ kind }: { kind: 'session' | 'categories' | 'records' | 'seams' }): JSX.Element {
  const c = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
  switch (kind) {
    case 'session':
      return <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M10 2.6 16 5v4.6c0 4-2.5 6.7-6 7.8-3.5-1.1-6-3.8-6-7.8V5Z" {...c} /><path d="m7.4 10 1.9 1.9 3.4-3.6" {...c} /></svg>
    case 'categories':
      return <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><rect x="3" y="3" width="5.6" height="5.6" rx="1.4" {...c} /><rect x="11.4" y="3" width="5.6" height="5.6" rx="1.4" {...c} /><rect x="3" y="11.4" width="5.6" height="5.6" rx="1.4" {...c} /><path d="M14.2 11.6v5.2M11.6 14.2h5.2" {...c} /></svg>
    case 'records':
      return <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M5 3.5h7.5L16 7v9.5H5Z" {...c} /><path d="M12.3 3.6V7H16M7.6 10.5h5.2M7.6 13.4h3.6" {...c} /></svg>
    case 'seams':
      return <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M3 15.5h14M4.6 12.2l3-3.4 2.8 2.2 4.6-5.2" {...c} /><circle cx="15" cy="5.8" r="1.2" {...c} /></svg>
  }
}

/** Protection ring: enabled categories over the full set. */
function ProtectionRing({ t, enabled, total }: { t: Translator; enabled: number; total: number }): JSX.Element {
  const radius = 52
  const circumference = 2 * Math.PI * radius
  const filled = total === 0 ? 0 : (enabled / total) * circumference
  return (
    <div className="dshgb-page-ring">
      <svg viewBox="0 0 132 132" role="img" aria-label={t('page.overview.ring').replace('{on}', String(enabled)).replace('{total}', String(total))}>
        <circle cx="66" cy="66" r={radius} fill="none" stroke="var(--dshgb-ring-track)" strokeWidth="10" />
        <circle
          className="dshgb-page-ring-arc"
          cx="66"
          cy="66"
          r={radius}
          fill="none"
          stroke="var(--dshgb-accent)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={`${filled} ${circumference}`}
          transform="rotate(-90 66 66)"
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
  const all = useMemo(() => activeRecords(records.listAll()), [records])
  const covered = useMemo(() => coveredCategories(scoped), [scoped])
  const enabled = CATEGORY_ORDER.filter((category) => settings.categories[category]).length
  const total = CATEGORY_ORDER.length
  const recent = (scoped.length > 0 ? scoped : all).slice(0, 5)

  const stats: Array<{ kind: 'session' | 'categories' | 'records' | 'seams'; label: string; value: number; hint: string; tone: string }> = [
    { kind: 'session', label: t('page.stat.session'), value: scoped.length, hint: t('page.stat.sessionHint'), tone: 'violet' },
    { kind: 'categories', label: t('page.stat.categories'), value: covered.length, hint: t('page.stat.categoriesHint'), tone: 'blue' },
    { kind: 'records', label: t('page.stat.records'), value: records.count(), hint: t('page.stat.recordsHint'), tone: 'teal' },
    { kind: 'seams', label: t('page.stat.seams'), value: observations.length, hint: t('page.stat.seamsHint'), tone: 'amber' },
  ]

  const quick: Array<{ id: PageId; title: string; desc: string }> = [
    { id: 'records', title: t('page.tab.records'), desc: t('page.quick.records') },
    { id: 'flow', title: t('page.tab.flow'), desc: t('page.quick.flow') },
    { id: 'dictionary', title: t('page.tab.dictionary'), desc: t('page.quick.dictionary') },
    { id: 'settings', title: t('page.tab.settings'), desc: t('page.quick.settings') },
  ]

  return (
    <>
      <div className="dshgb-page-hero dshgb-page-card" style={{ ['--i' as string]: 0 }}>
        <ProtectionRing t={t} enabled={enabled} total={total} />
        <div className="dshgb-page-hero-copy">
          <span className="dshgb-page-eyebrow">
            <span className="dshgb-page-eyebrow-dot" aria-hidden="true" />
            {t('page.overview.eyebrow')}
          </span>
          <h2>{t('page.overview.headline')}</h2>
          <p>{t('page.overview.note')}</p>
          <div className="dshgb-page-hero-meta">
            <span className="dshgb-page-status" data-on={settings.enabled ? 'true' : 'false'}>
              <span className="dshgb-page-status-dot" aria-hidden="true" />
              {settings.enabled ? t('page.overview.on') : t('page.overview.off')}
            </span>
            <span className="dshgb-page-chip">{t('page.overview.metaLocal')}</span>
            <span className="dshgb-page-chip">{t('page.overview.metaMasked')}</span>
          </div>
        </div>
      </div>

      <div className="dshgb-page-stats">
        {stats.map((stat) => (
          <div key={stat.label} className="dshgb-page-stat" data-tone={stat.tone}>
            <span className="dshgb-page-stat-icon" aria-hidden="true"><StatIcon kind={stat.kind} /></span>
            <div className="dshgb-page-stat-body">
              <span className="dshgb-page-stat-value">{stat.value}</span>
              <span className="dshgb-page-stat-label">{stat.label}</span>
              <span className="dshgb-page-stat-hint">{stat.hint}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="dshgb-page-grid">
        <div className="dshgb-page-card">
          <div className="dshgb-page-section-head">
            <div>
              <h3>{t('page.recent')}</h3>
              <p className="dshgb-page-section-sub">{t('page.recentHint')}</p>
            </div>
            <button type="button" className="dshgb-page-link" onClick={() => { onNavigate('records') }}>
              {t('page.viewAll')} <span aria-hidden="true">→</span>
            </button>
          </div>
          {recent.length === 0
            ? <EmptyState title={t('page.records.empty')} hint={t('page.records.emptyHint')} />
            : <RecordList t={t} records={recent} />}
        </div>

        <div className="dshgb-page-card">
          <div className="dshgb-page-section-head"><div><h3>{t('page.quick')}</h3></div></div>
          <div className="dshgb-page-quick">
            {quick.map((item) => (
              <button key={item.id} type="button" className="dshgb-page-quick-card" onClick={() => { onNavigate(item.id) }}>
                <span className="dshgb-page-quick-icon" aria-hidden="true"><TabIcon id={item.id} /></span>
                <span className="dshgb-page-quick-text">
                  <span className="dshgb-page-quick-title">{item.title}</span>
                  <span className="dshgb-page-quick-desc">{item.desc}</span>
                </span>
                <span className="dshgb-page-quick-arrow" aria-hidden="true">→</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}

/** An empty-state block shared by the tabs. */
function EmptyState({ title, hint }: { title: string; hint?: string | undefined }): JSX.Element {
  return (
    <div className="dshgb-page-empty">
      <span className="dshgb-page-empty-mark" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 3.2 19 5.8v5.1c0 4.4-2.8 7.4-7 9.6-4.2-2.2-7-5.2-7-9.6V5.8Z" />
          <path d="M9 12h6" />
        </svg>
      </span>
      <span className="dshgb-page-empty-title">{title}</span>
      {hint !== undefined && <span className="dshgb-page-empty-hint">{hint}</span>}
    </div>
  )
}

function RecordList({ t, records }: { t: Translator; records: readonly RedactionRecord[] }): JSX.Element {
  return (
    <ol className="dshgb-page-records">
      {records.map((record, index) => (
        <li key={record.id} className="dshgb-page-record" style={{ ['--i' as string]: index }}>
          <div className="dshgb-page-record-meta">
            <time className="dshgb-page-record-time">{new Date(record.at).toLocaleString()}</time>
            <span className="dshgb-page-record-via">{t(`privacy.via.${record.via}`)}</span>
          </div>
          <div className="dshgb-page-record-items">
            {record.items.map((item, idx) => (
              <span key={`${record.id}-${idx}`} className="dshgb-page-record-item">
                <span className="dshgb-page-record-cat">{t(`category.${item.category}`)}</span>
                <span className="dshgb-page-preview">{item.previews[0] ?? ''}</span>
                <span className="dshgb-page-arrow" aria-hidden="true">→</span>
                <span className="dshgb-page-placeholder">{item.placeholder}</span>
              </span>
            ))}
          </div>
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
  // `all` is the default: records persist in localStorage, and scoping to the
  // retained session (which is empty right after a restart) hid every record
  // until the user re-opened that chat. The switch below still offers it.
  const [scope, setScope] = useState<'all' | 'session'>('all')
  const sessionScoped = scope === 'session' && sessionId !== undefined
  const all = useMemo(
    () => sessionScoped ? activeRecords(records.list(hashSessionId(sessionId))) : activeRecords(records.listAll()),
    [records, sessionId, sessionScoped],
  )
  const covered = useMemo(() => coveredCategories(all), [all])
  const list = filter === 'all'
    ? all
    : all.filter((record) => record.items.some((item) => item.category === filter))
  const items = itemCount(all)

  return (
    <>
      <div className="dshgb-page-stats dshgb-page-stats-3">
        <div className="dshgb-page-stat" data-tone="violet">
          <span className="dshgb-page-stat-icon" aria-hidden="true"><StatIcon kind="records" /></span>
          <div className="dshgb-page-stat-body">
            <span className="dshgb-page-stat-value">{all.length}</span>
            <span className="dshgb-page-stat-label">{t('page.records.statRecords')}</span>
          </div>
        </div>
        <div className="dshgb-page-stat" data-tone="blue">
          <span className="dshgb-page-stat-icon" aria-hidden="true"><StatIcon kind="categories" /></span>
          <div className="dshgb-page-stat-body">
            <span className="dshgb-page-stat-value">{covered.length}</span>
            <span className="dshgb-page-stat-label">{t('page.records.statCategories')}</span>
          </div>
        </div>
        <div className="dshgb-page-stat" data-tone="teal">
          <span className="dshgb-page-stat-icon" aria-hidden="true"><StatIcon kind="session" /></span>
          <div className="dshgb-page-stat-body">
            <span className="dshgb-page-stat-value">{items}</span>
            <span className="dshgb-page-stat-label">{t('page.records.statItems')}</span>
          </div>
        </div>
      </div>

      <div className="dshgb-page-card">
        <div className="dshgb-page-section-head">
          <div>
            <h3>{t('page.tab.records')}</h3>
            <p className="dshgb-page-section-sub">{t('page.records.note')}</p>
          </div>
          <div className="dshgb-seg" role="group" aria-label={t('page.scope.aria')}>
            <button
              type="button"
              className="dshgb-seg-btn"
              aria-pressed={scope === 'all'}
              data-active={scope === 'all' ? 'true' : undefined}
              onClick={() => { setScope('all') }}
            >
              {t('page.scope.all')}
            </button>
            <button
              type="button"
              className="dshgb-seg-btn"
              aria-pressed={sessionScoped}
              data-active={sessionScoped ? 'true' : undefined}
              disabled={sessionId === undefined}
              onClick={() => { setScope('session') }}
            >
              {t('page.scope.session')}
            </button>
          </div>
        </div>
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
          ? <EmptyState title={all.length === 0 ? t('page.records.empty') : t('page.records.emptyFilter')} hint={all.length === 0 ? t('page.records.emptyHint') : undefined} />
          : <RecordList t={t} records={list} />}
      </div>
    </>
  )
}

interface FlowProps {
  readonly t: Translator
  readonly store: SettingsStore
  readonly seams: SeamClient
  readonly sessionId: string | undefined
}

/**
 * The label for a session row.
 *
 * The host summarises every conversation with a title, which is what a user
 * recognises in the sidebar; an opaque id is only the fallback for a session
 * the host has not titled yet (or an older host).
 */
function sessionLabel(item: SeamSession): string {
  if (item.title !== undefined && item.title !== '') return item.title
  return item.session.length > 10 ? `…${item.session.slice(-8)}` : item.session
}

function FlowTab({ t, store, seams, sessionId }: FlowProps): JSX.Element {
  const settings = useSettings(store)
  const [observations, setObservations] = useState<readonly SeamObservation[]>([])
  const [sessions, setSessions] = useState<readonly SeamSession[]>([])
  const [picked, setPicked] = useState<string | undefined>(undefined)
  const [autoRefresh, setAutoRefresh] = useState(true)
  const [tick, setTick] = useState(0)

  // The session whose flow is shown: the user's pick, else the retained one if
  // it has observations, else the newest session that has any. The host
  // persists observations and replays sessions on request, so this works right
  // after a restart without first opening that chat.
  const effective = useMemo(() => {
    if (picked !== undefined) return picked
    if (sessionId !== undefined && sessions.some((item) => item.session === sessionId)) return sessionId
    return sessions[0]?.session ?? sessionId
  }, [picked, sessionId, sessions])

  useEffect(() => {
    let alive = true
    const load = async (): Promise<void> => {
      if (!settings.hostObserve) {
        if (alive) { setObservations([]); setSessions([]) }
        return
      }
      const list = await seams.sessions()
      if (alive) setSessions(list)
      const target = effective
      if (target === undefined) {
        if (alive) setObservations([])
        return
      }
      const obs = await seams.get(target)
      if (alive) setObservations(obs)
    }
    void load()
    if (!autoRefresh) return () => { alive = false }
    const timer = setInterval(() => { void load() }, FLOW_POLL_MS)
    return () => {
      alive = false
      clearInterval(timer)
    }
  }, [seams, effective, settings.hostObserve, autoRefresh, tick])

  const totalItems = observations.reduce((sum, item) => sum + item.total, 0)
  const categories = new Set<string>()
  for (const obs of observations) for (const cat of Object.keys(obs.counts)) categories.add(cat)

  return (
    <>
      <div className="dshgb-page-stats dshgb-page-stats-3">
        <div className="dshgb-page-stat" data-tone="violet">
          <span className="dshgb-page-stat-icon" aria-hidden="true"><StatIcon kind="seams" /></span>
          <div className="dshgb-page-stat-body">
            <span className="dshgb-page-stat-value">{observations.length}</span>
            <span className="dshgb-page-stat-label">{t('page.flow.statSteps')}</span>
          </div>
        </div>
        <div className="dshgb-page-stat" data-tone="amber">
          <span className="dshgb-page-stat-icon" aria-hidden="true"><StatIcon kind="session" /></span>
          <div className="dshgb-page-stat-body">
            <span className="dshgb-page-stat-value">{totalItems}</span>
            <span className="dshgb-page-stat-label">{t('page.flow.statItems')}</span>
          </div>
        </div>
        <div className="dshgb-page-stat" data-tone="blue">
          <span className="dshgb-page-stat-icon" aria-hidden="true"><StatIcon kind="categories" /></span>
          <div className="dshgb-page-stat-body">
            <span className="dshgb-page-stat-value">{categories.size}</span>
            <span className="dshgb-page-stat-label">{t('page.flow.statCategories')}</span>
          </div>
        </div>
      </div>

      <div className="dshgb-page-card">
        <div className="dshgb-page-section-head">
          <div>
            <h3>{t('flow.title')}</h3>
            <p className="dshgb-page-section-sub">{t('flow.note')}</p>
          </div>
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
            <button type="button" className="dshgb-btn dshgb-page-refresh" aria-label={t('privacy.refresh')} onClick={() => { setTick((value) => value + 1) }}>
              {t('privacy.refresh')}
            </button>
          </div>
        </div>

        {settings.hostObserve && sessions.length > 0 && (
          <div className="dshgb-page-sessions" role="group" aria-label={t('page.flow.sessionPick')}>
            <span className="dshgb-page-sessions-label">{t('page.flow.sessionPick')}</span>
            {sessions.slice(0, 12).map((item) => (
              <button
                key={item.session}
                type="button"
                className="dshgb-page-filter dshgb-page-session"
                data-active={item.session === effective ? 'true' : undefined}
                aria-pressed={item.session === effective}
                title={item.session}
                onClick={() => { setPicked(item.session) }}
              >
                <span className="dshgb-page-session-title">{sessionLabel(item)}</span>
                <span className="dshgb-page-session-count">{item.count}</span>
              </button>
            ))}
          </div>
        )}

        {!settings.hostObserve
          ? <EmptyState title={t('page.flow.observeOff')} hint={t('page.flow.observeOffHint')} />
          : effective === undefined
            ? <EmptyState title={t('page.flow.noSession')} hint={t('page.flow.noSessionHint')} />
            : (
                <>
                  {observations.length > 0 && (
                    <div className="dshgb-flow-alert" role="alert">
                      <strong>{t('privacy.alert.title')}</strong>
                      <p>{t('privacy.alert.body').replace('{n}', String(observations.length))}</p>
                    </div>
                  )}
                  <PrivacyFlow observations={observations} t={t} />
                </>
              )}
      </div>
    </>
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
          <div className="dshgb-page-card dshgb-page-card-dictionary">
            <div className="dshgb-page-section-head">
              <div>
                <h3>{t('page.tab.dictionary')}</h3>
                <p className="dshgb-page-section-sub">{t('page.dictionary.note')}</p>
              </div>
            </div>
            <DictionarySection t={t} store={dictionary} />
          </div>
        )
      case 'settings':
        return <SettingsSection t={t} store={store} records={records} update={update} />
      case 'feedback':
        return <FeedbackTab t={t} fromPage={page} />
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
