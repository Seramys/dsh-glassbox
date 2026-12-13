import { createElement } from 'react'
import type { ContextLike, Disposer, SessionSlotProps, Translator } from './kit.ts'
import { en, NS, zh } from './locale/index.ts'
import { createRecordStore, type RecordStore } from './store/records.ts'
import { createDictionaryStore } from './store/dictionary.ts'
import { createReceiptStore } from './store/receipts.ts'
import { createSeamClient } from './store/seams.ts'
import { createSettingsStore } from './store/settings.ts'
import { RedactBar } from './ui/RedactBar.tsx'
import { SettingsSection } from './ui/SettingsSection.tsx'
import { PrivacyView } from './ui/PrivacyView.tsx'
import { ShieldBadge } from './ui/ShieldBadge.tsx'
import { ensureStyles, removeStyles } from './ui/styles.ts'

/** Slot services this client plugin cannot work without. */
export const inject = ['slots', 'locale']

/** The composer dock slot the detection bar lives in. */
const DOCK = 'conversation.input.dock'

/** The settings-page slot the options section lives in. */
const SETTINGS_SECTION = 'settings.section'

/** The composer toolbar slot just before the send action. */
const INPUT_RIGHT = 'conversation.input.right'

/** The session's view-tab roster. */
const CONVERSATION_VIEW = 'conversation.view'

/** localStorage access can throw (sandboxed webviews); degradation is in-memory. */
function safeLocalStorage(): Storage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage
  } catch {
    return null
  }
}

/**
 * The host page clipboard for the copy-only fallback. Guarded: insecure
 * contexts and test environments may not expose `navigator.clipboard`.
 */
function safeClipboard(): { writeText(text: string): Promise<void> } | undefined {
  try {
    return typeof navigator === 'undefined' ? undefined : navigator.clipboard
  } catch {
    return undefined
  }
}

/**
 * A records facade whose destination follows `settings.records` at call time,
 * so changing the setting takes effect immediately without rebuilding the
 * plugin. `'off'` appends to an unreachable store: callers still get a record
 * object back, but nothing is persisted or listed. Undo/clear reach both real
 * stores so a mode switch never strands a record.
 */
function createRecordsFacade(
  store: ReturnType<typeof createSettingsStore>,
  storage: Storage | null,
): RecordStore {
  const persistent = createRecordStore(storage)
  const session = createRecordStore(null)
  const ephemeral = createRecordStore(null)
  return {
    append(record) {
      const mode = store.get().records
      if (mode === 'persist') return persistent.append(record)
      if (mode === 'session') return session.append(record)
      return ephemeral.append(record)
    },
    list(sessionHash) {
      const mode = store.get().records
      if (mode === 'persist') return persistent.list(sessionHash)
      if (mode === 'session') return session.list(sessionHash)
      return []
    },
    markUndone(recordId) {
      persistent.markUndone(recordId)
      session.markUndone(recordId)
      ephemeral.markUndone(recordId)
    },
    clear() {
      persistent.clear()
      session.clear()
      ephemeral.clear()
    },
    count() {
      // The off/ephemeral store is unreachable by design and never counted.
      return persistent.count() + session.count()
    },
  }
}

/**
 * Client plugin entry. Registration runs inside one `ctx.effect`, so plugin
 * unload disposes every contribution. Undeclared slots simply never fire —
 * `slots.inject` waits for the declaration instead of failing.
 */
export function apply(ctx: ContextLike): void {
  ctx.effect(() => {
    const disposers: Disposer[] = []
    ensureStyles()
    disposers.push(removeStyles)
    if (ctx.locale !== undefined) {
      disposers.push(ctx.locale.register(NS, { zh, en }))
    }
    // Without a host locale service the identity translator renders raw keys.
    const t: Translator = ctx.locale?.bind(NS) ?? ((key: string) => key)
    // Settings + mode-aware records; storage access is failure-tolerant.
    const storage = safeLocalStorage()
    const store = createSettingsStore(storage)
    const records = createRecordsFacade(store, storage)
    const dictionary = createDictionaryStore(storage)
    const receipts = createReceiptStore()
    const seams = createSeamClient()
    const clipboard = safeClipboard()
    disposers.push(ctx.slots.inject(DOCK, () => ctx.slots.register(
      // Before dsh-cost's zero-height whale seat (order 30): our seat is also
      // zero-height and absolutely positions the bar, so the whale's edge
      // light stays anchored to the composer card's top edge.
      { name: DOCK, id: 'glassbox', order: 20 },
      // This file stays .ts (tsdown entry + tests import this exact path), and
      // .ts may not contain JSX syntax — so the component renders via
      // createElement, the exact lowering of <RedactBar {...props} t={t} store={store} records={records} />.
      (props: SessionSlotProps) => createElement(RedactBar, {
        ...props,
        t,
        store,
        records,
        dictionary,
        receipts,
        ...(clipboard === undefined ? {} : { clipboard }),
      }),
    )))
    disposers.push(ctx.slots.inject(INPUT_RIGHT, () => ctx.slots.register(
      // Toolbar entries render in ascending order, left of the model selector
      // and the send button.
      { name: INPUT_RIGHT, id: 'glassbox-badge', order: 20 },
      (props: SessionSlotProps) => createElement(ShieldBadge, { ...props, t, store }),
    )))
    disposers.push(ctx.slots.inject(CONVERSATION_VIEW, () => ctx.slots.register(
      // A view tab: `id` is the tab identity, `label` its caption.
      { name: CONVERSATION_VIEW, id: 'glassbox-privacy', order: 60, label: () => t('privacy.tab') },
      (props: SessionSlotProps) => createElement(PrivacyView, {
        ...props,
        t,
        records,
        seams,
        store,
      }),
    )))
    disposers.push(ctx.slots.inject(SETTINGS_SECTION, () => ctx.slots.register(
      { name: SETTINGS_SECTION, id: 'glassbox', order: 40, label: () => t('settingsNav'), locale: NS },
      // A slot component must be a component function; createElement here
      // returns the element the host renders, not an element type.
      () => createElement(SettingsSection, { t, store, records, dictionary }),
    )))
    return () => {
      for (const dispose of disposers) dispose()
    }
  }, 'dsh-glassbox: client registration')
}
