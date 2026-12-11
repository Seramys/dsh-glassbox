import { useEffect, useRef, useState } from 'react'
import { scanDraft } from '../detector/engine.ts'
import type { InputStateLike, SessionSlotProps, Translator } from '../kit.ts'
import type { SettingsStore } from '../store/settings.ts'

/** Debounce for the badge's own scan; matches the bar's rhythm. */
const DEBOUNCE_MS = 250

/** Drafts above this are never scanned automatically (same rule as the bar). */
const MAX_AUTO_SCAN_CHARS = 512 * 1024

/** Props for the badge registered into `conversation.input.right`. */
export interface ShieldBadgeProps extends SessionSlotProps {
  readonly t: Translator
  readonly store: SettingsStore
}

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
export function ShieldBadge(props: ShieldBadgeProps): JSX.Element | null {
  const { t, store } = props
  const state = props.useInput?.((s) => s)
  const [count, setCount] = useState(0)
  const latest = useRef<InputStateLike | undefined>(undefined)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    latest.current = state
  })

  useEffect(() => {
    const snapshot = latest.current
    if (timer.current !== null) clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      timer.current = null
      const current = latest.current
      if (current === undefined) return
      const settings = store.get()
      if (!settings.enabled || current.phase !== 'plain' || current.draft === '') {
        setCount(0)
        return
      }
      if (current.draft.length > MAX_AUTO_SCAN_CHARS) return
      const hits = scanDraft(current.draft, {
        categories: settings.categories,
        highEntropy: settings.highEntropy,
      })
      // Only items the user would be asked about count: hints that are not
      // pre-checked are not "outstanding work".
      setCount(hits.filter((hit) => hit.defaultChecked).length)
    }, DEBOUNCE_MS)
    return () => {
      if (timer.current !== null) {
        clearTimeout(timer.current)
        timer.current = null
      }
    }
  }, [state?.draft, state?.draftRev, state?.phase, store])

  if (props.useInput === undefined) return null
  if (state === undefined || state.draft === '') return null
  if (state.phase !== 'plain') return null
  if (!store.get().enabled) return null

  const risky = count > 0
  const label = risky
    ? t('badge.outstanding').replace('{n}', String(count))
    : t('badge.clean')
  return (
    <span
      className="dshgb-badge"
      data-risky={risky ? 'true' : undefined}
      role="status"
      aria-live="polite"
      title={label}
      aria-label={label}
    >
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M12 3l7 3v5.4c0 4.2-2.9 7.4-7 8.6-4.1-1.2-7-4.4-7-8.6V6l7-3z"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </svg>
      {risky && <span className="dshgb-badge-count">{count}</span>}
    </span>
  )
}
