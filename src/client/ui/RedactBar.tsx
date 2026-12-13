import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { scanDraft } from '../detector/engine.ts'
import { groupHits } from '../detector/group.ts'
import { maskValue } from '../detector/mask.ts'
import { textFingerprint } from '../detector/fingerprint.ts'
import { buildReplacement, type Replacement } from '../detector/replace.ts'
import type { Hit, HitGroup } from '../detector/types.ts'
import type { InputStateLike, SessionSlotProps, Translator } from '../kit.ts'
import {
  createRecordStore,
  hashSessionId,
  type RecordStore,
  type RedactionItemRecord,
} from '../store/records.ts'
import type { DictionaryStore } from '../store/dictionary.ts'
import type { SettingsStore } from '../store/settings.ts'
import type { ReceiptStore } from '../store/receipts.ts'
import { ItemRow } from './ItemRow.tsx'
import { ReceiptCard } from './ReceiptCard.tsx'
import { ensureStyles } from './styles.ts'

/** The clipboard slice the copy-only fallback needs. */
export interface ClipboardLike {
  writeText(text: string): Promise<void>
}

/** Standard session-slot props plus the plugin translator, settings and record services. */
export interface RedactBarProps extends SessionSlotProps {
  readonly t: Translator
  readonly store: SettingsStore
  /** Mode-aware records facade; a session-only in-memory store is used when absent. */
  readonly records?: RecordStore
  /** Session receipts store; absent hides the privacy view affordances. */
  readonly receipts?: ReceiptStore
  /** The user's custom dictionary; its entries become scan rules. */
  readonly dictionary?: DictionaryStore
  /** Clipboard sink for the copy-only fallback (file references present). */
  readonly clipboard?: ClipboardLike
  /** Injectable clock for the session-only fallback record store. */
  readonly now?: () => number
  /** Injectable id source for the session-only fallback record store. */
  readonly id?: () => string
}

/** Drafts longer than this are never auto-scanned (design §7.4). */
export const MAX_AUTO_SCAN_CHARS = 512 * 1024

/** Vertical gap between the bar's bottom edge and the composer card's top edge. */
const BAR_GAP = 10

/** dsh-cost's whale rises ~30px above the card; clear it when its seat exists. */
const BAR_GAP_WITH_WHALE = 42

/**
 * The clipboard an action writes to: the injected sink wins; otherwise the
 * host page's `navigator.clipboard` (guarded — insecure contexts and jsdom may
 * not expose it). The production registration also injects it explicitly.
 */
function resolveClipboard(explicit?: ClipboardLike): ClipboardLike | undefined {
  if (explicit !== undefined) return explicit
  try {
    return typeof navigator === 'undefined' ? undefined : navigator.clipboard
  } catch {
    return undefined
  }
}

/** Debounce window for draft scans. */
const DEBOUNCE_MS = 250

/** Stable identity of one display group (category + rule + exact value). */
function groupKey(group: HitGroup): string {
  return `${group.category}\u0000${group.ruleId}\u0000${group.value}`
}

/** What one applied replacement remembers so it can be summarised and undone. */
interface AppliedState {
  readonly before: string
  readonly after: string
  readonly recordId: string
  readonly count: number
  readonly remaining: readonly HitGroup[]
  /** Whether a receipt was recorded; the "view" link only shows then. */
  readonly hasReceipt: boolean
}


/** Viewport-relative anchor of the active composer card. */
interface ComposerAnchor {
  readonly left: number
  readonly width: number
  readonly bottom: number
  readonly gap: number
}

/**
 * The composer card the bar should sit on: the visible card closest to the
 * viewport bottom (the resident composer in a conversation, the hero card
 * otherwise). Sidebars and the right panel move/resize it; callers remeasure.
 */
function findComposerCard(): HTMLElement | null {
  if (typeof document === 'undefined') return null
  const cards = Array.from(document.querySelectorAll<HTMLElement>('[data-composer-card]'))
  let best: HTMLElement | null = null
  let bestBottom = -Infinity
  for (const card of cards) {
    const rect = card.getBoundingClientRect()
    if (rect.width <= 0 || rect.height <= 0) continue
    if (rect.bottom <= 0 || rect.top >= window.innerHeight) continue
    if (getComputedStyle(card).visibility === 'hidden') continue
    if (rect.bottom > bestBottom) {
      bestBottom = rect.bottom
      best = card
    }
  }
  return best
}

/** Shield glyph matching the host's line-icon language. */
function ShieldIcon(): JSX.Element {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 3l7 3v5.4c0 4.2-2.9 7.4-7 8.6-4.1-1.2-7-4.4-7-8.6V6l7-3z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M9 12l2 2 4-4"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/** Applied-state glyph: the same line weight, no emoji. */
function CheckIcon(): JSX.Element {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M5 12.5l4.2 4.2L19 7"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/**
 * Builds the persisted items for one action: masked previews only (up to three
 * distinct values per group) and the placeholder of the group's first hit.
 */
function recordItems(
  groups: readonly HitGroup[],
  replacements: readonly Replacement[],
): RedactionItemRecord[] {
  const byHit = new Map<Hit, Replacement>()
  for (const replacement of replacements) byHit.set(replacement.hit, replacement)
  const items: RedactionItemRecord[] = []
  for (const group of groups) {
    const first = group.hits[0]
    const replacement = first === undefined ? undefined : byHit.get(first)
    if (replacement === undefined) continue
    const previews: string[] = []
    for (const hit of group.hits) {
      const preview = maskValue(group.category, hit.value)
      if (!previews.includes(preview)) previews.push(preview)
      if (previews.length >= 3) break
    }
    items.push({
      category: group.category,
      ruleId: group.ruleId,
      count: group.count,
      previews,
      placeholder: replacement.placeholder,
    })
  }
  return items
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
export function RedactBar(props: RedactBarProps): JSX.Element | null {
  const { t, store } = props
  const state = props.useInput?.((s) => s)

  const [groups, setGroups] = useState<readonly HitGroup[]>([])
  /** The draft content the current groups were scanned from (staleness guard). */
  const [scannedFor, setScannedFor] = useState<string | null>(null)
  /** The draft revision scanned with `scannedFor` (staleness guard). */
  const [scannedRev, setScannedRev] = useState<number | null>(null)
  const [dismissedRev, setDismissedRev] = useState<number | null>(null)
  const [expanded, setExpanded] = useState(false)
  /** Checkbox state per group, re-seeded from `defaultChecked` at each scan. */
  const [selection, setSelection] = useState<Record<string, boolean>>({})
  /**
   * Groups the user dismissed for this session ("this is a false positive").
   * Keyed by rule + value, so the same value stays hidden across rescans but a
   * different value of the same rule still reports.
   */
  const [ignored, setIgnored] = useState<ReadonlySet<string>>(() => new Set())
  /** Bumped on every scan/settings change so rows remount with fresh defaults. */
  const [version, setVersion] = useState(0)
  /** The result of the last successful replacement, kept for the summary + undo. */
  const [applied, setApplied] = useState<AppliedState | null>(null)
  /** A transient translated-key notice (`dock.stale`, `dock.copied`). */
  const [notice, setNotice] = useState<string | null>(null)
  /** Whether the receipt card is open. */
  const [receiptOpen, setReceiptOpen] = useState(false)

  const latest = useRef<InputStateLike | undefined>(undefined)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Mirror of `records` for the fallback path; built once per injected clock/id.
  const fallbackRecords = useMemo(() => {
    const options: { now?: () => number; id?: () => string } = {}
    if (props.now !== undefined) options.now = props.now
    if (props.id !== undefined) options.id = props.id
    return createRecordStore(null, options)
  }, [props.now, props.id])

  // Keep the freshest composer snapshot reachable from timers and click handlers.
  useEffect(() => {
    latest.current = state
  })

  // Direct mounts (tests, HMR) get the styles too; `apply` also removes them on unload.
  useEffect(() => {
    ensureStyles()
  }, [])

  // Anchor the fixed bar to the live composer card. The card moves and resizes
  // when sidebars/panels open, the session switches, or the window changes, so
  // remeasure on resize, scroll, card resize and DOM replacement.
  const [anchor, setAnchor] = useState<ComposerAnchor | null>(null)
  const [hasWhale, setHasWhale] = useState(false)
  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return
    let frame = 0
    let observed: HTMLElement | null = null
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(() => schedule()) : null
    const measure = (): void => {
      frame = 0
      const card = findComposerCard()
      if (observer !== null && observed !== card) {
        observer.disconnect()
        if (card !== null) observer.observe(card)
        observed = card
      }
      if (card === null) {
        setAnchor(null)
        return
      }
      const rect = card.getBoundingClientRect()
      // Viewport coordinates; the bar is portalled to <body> so no transformed
      // ancestor can turn `position: fixed` into a local coordinate space.
      const left = Math.max(0, rect.left)
      const width = Math.max(240, Math.min(rect.width, window.innerWidth - left))
      // dsh-cost's whale rides the same dock row and rises above the card's
      // top-right corner; lift the card clear of it when its seat is mounted.
      const whale = document.querySelector('.dshCostWhaleSeat') !== null
      setHasWhale(whale)
      // Leave a breathing gap above the card instead of welding the two boxes.
      const next = {
        left,
        width,
        bottom: window.innerHeight - rect.top + (whale ? BAR_GAP_WITH_WHALE : BAR_GAP),
        gap: whale ? BAR_GAP_WITH_WHALE : BAR_GAP,
      }
      setAnchor((prev) =>
        prev !== null && prev.left === next.left && prev.width === next.width && prev.bottom === next.bottom
          ? prev
          : next,
      )
    }
    const schedule = (): void => {
      if (frame !== 0) return
      frame = (typeof requestAnimationFrame === 'function' ? requestAnimationFrame(measure) : window.setTimeout(measure, 16)) as unknown as number
    }
    schedule()
    // Sidebars and panels animate their width; a light poll keeps the bar glued
    // to the card through the animation without listening to every frame.
    const poll = window.setInterval(measure, 200)
    window.addEventListener('resize', schedule)
    window.addEventListener('scroll', schedule, true)
    const mutations = new MutationObserver(schedule)
    mutations.observe(document.body, { childList: true, subtree: true })
    return () => {
      if (frame !== 0) {
        if (typeof cancelAnimationFrame === 'function') cancelAnimationFrame(frame)
        else window.clearTimeout(frame)
      }
      window.clearInterval(poll)
      window.removeEventListener('resize', schedule)
      window.removeEventListener('scroll', schedule, true)
      observer?.disconnect()
      mutations.disconnect()
    }
  }, [])
  const barStyle = anchor === null
    ? undefined
    : {
        left: `${anchor.left}px`,
        width: `${anchor.width}px`,
        right: 'auto',
        bottom: `${anchor.bottom}px`,
      }

  /**
   * The store an action writes to: an injected facade wins; otherwise a
   * session-only fallback unless the user chose `records: 'off'`.
   */
  const recordsForAction = (): RecordStore | null =>
    props.records ?? (store.get().records === 'off' ? null : fallbackRecords)

  const runScan = (draft: string, draftRev: number): void => {
    const settings = store.get()
    const hits = scanDraft(draft, {
      categories: settings.categories,
      highEntropy: settings.highEntropy,
      ...(props.dictionary !== undefined && props.dictionary.get().length > 0
        ? { dictionary: props.dictionary.get() }
        : {}),
    })
    const allGroups = groupHits(hits)
    const nextGroups = allGroups.filter((group) => !ignored.has(groupKey(group)))
    const nextSelection: Record<string, boolean> = {}
    for (const group of nextGroups) nextSelection[groupKey(group)] = group.defaultChecked
    setGroups(nextGroups)
    setScannedFor(draft)
    setScannedRev(draftRev)
    setSelection(nextSelection)
    setVersion((v) => v + 1)
  }

  // Auto-scan gate: enabled + plain phase + size ceiling (design §7.4).
  const debouncedScan = (): void => {
    const snapshot = latest.current
    if (snapshot === undefined) return
    const settings = store.get()
    if (!settings.enabled || snapshot.phase !== 'plain') return
    if (snapshot.draft.length > MAX_AUTO_SCAN_CHARS) return
    runScan(snapshot.draft, snapshot.draftRev)
  }

  const scheduleScan = (): void => {
    if (timer.current !== null) clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      timer.current = null
      debouncedScan()
    }, DEBOUNCE_MS)
  }

  // Debounced rescan whenever the draft slice changes.
  useEffect(() => {
    scheduleScan()
    return () => {
      if (timer.current !== null) {
        clearTimeout(timer.current)
        timer.current = null
      }
    }
  }, [state?.draft, state?.draftRev, state?.phase])

  // Settings changes clear the dismissal and rescan (still debounced).
  useEffect(() => {
    const unsubscribe = store.subscribe(() => {
      setDismissedRev(null)
      setVersion((v) => v + 1)
      scheduleScan()
    })
    return unsubscribe
  }, [store])

  // A later edit invalidates the applied summary and hands detection back
  // (design §6.1.4): the record stays, only the "already redacted" view goes.
  useEffect(() => {
    if (applied === null) return
    if (state === undefined || state.draft === applied.after) return
    setApplied(null)
    setNotice('dock.undoUnavailable')
  }, [state?.draft, applied])

  /**
   * Shared handler for both apply buttons. Uses the latest composer snapshot,
   * refuses stale hits, and writes exactly one record per action.
   */
  const applySelected = (): void => {
    const snapshot = latest.current
    if (snapshot === undefined) return
    // Capture primitives before setDraft runs: the host snapshot may be live.
    const latestDraft = snapshot.draft
    const latestRev = snapshot.draftRev
    if (groups.length === 0 || scannedFor !== latestDraft || scannedRev !== latestRev) {
      runScan(latestDraft, latestRev)
      setNotice('dock.stale')
      return
    }

    const selectedGroups = groups.filter(
      (group) => selection[groupKey(group)] ?? group.defaultChecked,
    )
    if (selectedGroups.length === 0) return

    const selectedHits = selectedGroups
      .flatMap((group) => group.hits)
      .sort((a, b) => a.start - b.start || a.end - b.end)
    const settings = store.get()
    const { text, replacements } = buildReplacement(latestDraft, selectedHits, {
      style: settings.style,
      numberPlaceholders: settings.numberPlaceholders,
    })
    const session = hashSessionId(props.sessionId ?? '')
    const target = recordsForAction()
    const items = recordItems(selectedGroups, replacements)

    // File references in the draft would be dropped by a whole-draft replace:
    // the redacted text goes to the clipboard instead, and only a successful
    // write is recorded/announced.
    if (snapshot.occurrences.length > 0) {
      const clipboard = resolveClipboard(props.clipboard)
      if (clipboard === undefined) {
        setNotice('dock.copyUnavailable')
        return
      }
      let pending: Promise<void>
      try {
        pending = clipboard.writeText(text)
      } catch {
        setNotice('dock.copyUnavailable')
        return
      }
      pending.then(
        () => {
          target?.append({ session, via: 'copy', items })
          setNotice('dock.copied')
        },
        () => setNotice('dock.copyUnavailable'),
      )
      return
    }

    props.inputActions?.setDraft(text)
    // One fingerprint for both stores: the record keeps the durable copy, the
    // receipt the in-memory one, and either can be matched to a host seam.
    const fingerprint = textFingerprint(text)
    const record = target?.append({ session, via: 'replace', items, fingerprint })
    const receiptItems = items.map((item) => {
      const group = selectedGroups.find((candidate) => candidate.category === item.category && candidate.ruleId === item.ruleId)
      return {
        category: item.category,
        masked: item.previews[0] ?? '',
        placeholder: item.placeholder,
        ...(group?.label !== undefined ? { label: group.label } : {}),
      }
    })
    // Fingerprint the text the model will receive, so the privacy view can tie
    // this action to the seam observations that mention the same text.
    const receipt = props.receipts?.append(props.sessionId ?? '', receiptItems, fingerprint) ?? null
    const remaining = groups.filter(
      (group) => !(selection[groupKey(group)] ?? group.defaultChecked),
    )
    setApplied({
      before: latestDraft,
      after: text,
      recordId: record?.id ?? '',
      count: selectedGroups.length,
      remaining,
      hasReceipt: receipt !== null,
    })
    setNotice(null)
  }

  /**
   * Hide one group for the rest of the session. The next scan re-runs and the
   * filter above drops it, so the bar reflects the user's judgement rather
   * than re-asking about the same value on every keystroke.
   */
  const ignoreGroup = (group: HitGroup): void => {
    const key = groupKey(group)
    setIgnored((prev) => {
      const next = new Set(prev)
      next.add(key)
      return next
    })
    setGroups((prev) => prev.filter((candidate) => groupKey(candidate) !== key))
  }

  const undo = (): void => {
    if (applied === null) return
    const snapshot = latest.current
    if (snapshot === undefined || snapshot.draft !== applied.after) return
    props.inputActions?.setDraft(applied.before)
    if (applied.recordId !== '') recordsForAction()?.markUndone(applied.recordId)
    setApplied(null)
    setNotice(null)
  }

  if (props.useInput === undefined || props.inputActions === undefined) return null
  if (state === undefined) return null
  if (!store.get().enabled) return null

  const { draft, draftRev, phase } = state
  if (phase !== 'plain') return null
  if (dismissedRev !== null && dismissedRev === draftRev) return null

  const oversized = draft.length > MAX_AUTO_SCAN_CHARS
  // Results from a previous draft must never be advertised as current: an
  // oversized draft that has not been scanned for THIS content shows only the
  // manual-scan row, even if stale groups are still in state.
  const host = typeof document === 'undefined' ? null : document.body
  // The seat is an out-of-flow marker only; the card itself is portalled to
  // <body> so `position: fixed` always means the viewport.
  const seat = <div className="dshgb-seat" aria-hidden="true" />

  if (oversized && scannedFor !== draft && applied === null) {
    const manual = (
      <div className="dshgb-scope">
        <div className="dshgb-bar" role="status" aria-live="polite" style={barStyle} data-whale={hasWhale ? 'true' : undefined}>
          <div className="dshgb-row">
            <span className="dshgb-shield" aria-hidden="true"><ShieldIcon /></span>
            <div className="dshgb-head">
              <span className="dshgb-title">{t('dock.long')}</span>
            </div>
            <div className="dshgb-actions">
              <button
                type="button"
                className="dshgb-btn dshgb-btn-primary"
                onClick={() => {
                  const snapshot = latest.current
                  if (snapshot !== undefined && snapshot.phase === 'plain') {
                    runScan(snapshot.draft, snapshot.draftRev)
                  }
                }}
              >
                {t('dock.scan')}
              </button>
            </div>
          </div>
        </div>
      </div>
    )
    return (
      <>
        {seat}
        {host === null ? manual : createPortal(manual, host)}
      </>
    )
  }
  if (groups.length === 0 && applied === null && notice === null) return null

  const chips = groups.map((group) => `${t(`category.${group.category}`)} ×${group.count}`)
  const hasOccurrences = state.occurrences.length > 0
  // Undo is content-addressed: a programmatic replacement bumps draftRev in the
  // host, so a revision CAS can never hold across setDraft.
  const undoAvailable = applied !== null && draft === applied.after
  // After a replacement the rows show the hits left in the draft, not the
  // groups that were just redacted.
  const displayGroups = applied === null ? groups : applied.remaining
  const appliedNow = applied !== null

  const card = (
    <div className="dshgb-scope">
      <div
        className="dshgb-bar"
        role="status"
        aria-live="polite"
        style={barStyle}
        data-whale={hasWhale ? 'true' : undefined}
        data-expanded={expanded ? 'true' : undefined}
      >
        <div className="dshgb-row">
          <span className="dshgb-shield" aria-hidden="true">
            {appliedNow ? <CheckIcon /> : <ShieldIcon />}
          </span>
          <div className="dshgb-head">
            {appliedNow ? (
              <>
                <span className="dshgb-title">
                  {t('dock.applied')} {applied.count} {t('dock.itemsUnit')}
                </span>
                {applied.remaining.length > 0 && (
                  <span className="dshgb-muted">
                    {t('dock.remaining')} {applied.remaining.length} {t('dock.itemsUnit')}
                  </span>
                )}
              </>
            ) : (
              <>
                <span className="dshgb-title">{t('dock.summary')}</span>
                {chips.length > 0 && (
                  <span className="dshgb-chips">
                    {chips.map((chip) => (
                      <span key={chip} className="dshgb-chip">{chip}</span>
                    ))}
                  </span>
                )}
              </>
            )}
          </div>
          <div className="dshgb-actions">
            {!appliedNow && groups.length > 0 && (
              <button type="button" className="dshgb-btn dshgb-btn-primary" onClick={applySelected}>
                {hasOccurrences ? t('dock.copy') : t('dock.applyOne')}
              </button>
            )}
            {!appliedNow && groups.length > 0 && (
              <button type="button" className="dshgb-btn" onClick={() => setExpanded((v) => !v)}>
                {expanded ? t('dock.collapse') : t('dock.view')}
              </button>
            )}
            {!appliedNow && (
              <button
                type="button"
                className="dshgb-btn"
                onClick={() => setDismissedRev(latest.current?.draftRev ?? null)}
              >
                {t('dock.dismiss')}
              </button>
            )}
            {appliedNow && applied.hasReceipt && props.receipts !== undefined && (
              <button
                type="button"
                className="dshgb-btn"
                onClick={() => setReceiptOpen((v) => !v)}
              >
                {receiptOpen ? t('dock.collapse') : t('receipt.view')}
              </button>
            )}
            {appliedNow && (
              <button type="button" className="dshgb-btn" onClick={undo} disabled={!undoAvailable}>
                {t('dock.undo')}
              </button>
            )}
          </div>
        </div>
        {appliedNow && receiptOpen && props.receipts !== undefined && (
          <div className="dshgb-body">
            <ReceiptCard
              receipts={props.receipts.list(props.sessionId ?? '')}
              t={t}
              onClose={() => setReceiptOpen(false)}
            />
          </div>
        )}
        {(hasOccurrences || notice !== null || (expanded && displayGroups.length > 0)) && (
          <div className="dshgb-body">
            {hasOccurrences && <div className="dshgb-hint">{t('dock.chipsHint')}</div>}
            {notice !== null && <div className="dshgb-hint is-notice">{t(notice)}</div>}
            {expanded && displayGroups.length > 0 && (
              <div className="dshgb-list">
                {displayGroups.map((group) => (
                  <ItemRow
                    key={`${version}\u0000${groupKey(group)}`}
                    group={group}
                    t={t}
                    defaultChecked={selection[groupKey(group)] ?? group.defaultChecked}
                    onToggle={(checked) =>
                      setSelection((prev) => ({ ...prev, [groupKey(group)]: checked }))
                    }
                    onIgnore={() => ignoreGroup(group)}
                  />
                ))}
                {!appliedNow && (
                  <button
                    type="button"
                    className="dshgb-btn dshgb-btn-primary dshgb-apply-inline"
                    onClick={applySelected}
                  >
                    {hasOccurrences ? t('dock.copy') : t('dock.apply')}
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )

  return (
    <>
      {seat}
      {host === null ? card : createPortal(card, host)}
    </>
  )
}
