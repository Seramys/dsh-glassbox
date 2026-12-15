/**
 * Structural host-contract types.
 *
 * The package imports no `@deepseek-ai/*` module at runtime; these interfaces
 * describe only the slices of the standard client kit this plugin touches, so
 * the bundle keeps working across 0.2.x patch releases.
 */

/** The composer input state slice the dock reads. */
export interface InputStateLike {
  readonly draft: string
  readonly draftRev: number
  readonly occurrences: readonly { readonly occurrenceId: number }[]
  readonly phase: string
}

/** The composer input actions the dock may call. */
export interface InputActionsLike { setDraft(text: string): void }

/** Localised copy lookup. */
export type Translator = (key: string) => string

/** Standard-kit props handed to every session-scoped slot entry. */
export interface SessionSlotProps {
  readonly sessionId?: string
  readonly useInput?: <T>(selector: (state: InputStateLike) => T) => T
  readonly inputActions?: InputActionsLike
}

/** A disposer returned by `slots.register` / `slots.inject`. */
export type Disposer = () => void

/** The slice of the host `slots` service this plugin uses. */
export interface SlotsLike {
  inject(name: string, cb: () => Disposer): Disposer
  register(options: Record<string, unknown>, component: unknown): Disposer
}

/**
 * The slice of the host client `sessions` service the page reads: the retained
 * main-view session, exposed as a snapshot + subscription.
 */
export interface SessionsServiceLike {
  list?: {
    getSnapshot(): { byId: Record<string, { id?: string; retainedBy?: { mainView?: number } } | undefined> }
    subscribe?(listener: () => void): () => void
  }
}

/** The current session id plus a way to follow host changes. */
export interface SessionSource {
  get(): string | undefined
  subscribe(listener: () => void): () => void
}

/** Resolve the session the main view is retaining, never throwing. */
export function createSessionSource(service: SessionsServiceLike | undefined): SessionSource {
  const read = (): string | undefined => {
    try {
      const rows = Object.values(service?.list?.getSnapshot().byId ?? {})
      return rows.find((row) => (row?.retainedBy?.mainView ?? 0) > 0)?.id
    } catch {
      return undefined
    }
  }
  return {
    get: read,
    subscribe: (listener) => service?.list?.subscribe?.(listener) ?? (() => {}),
  }
}

/** The host client context, structurally. */
export interface ContextLike {
  slots: SlotsLike
  locale?: {
    register(ns: string, dicts: { zh: Record<string, string>; en: Record<string, string> }): Disposer
    bind(ns: string): Translator
  }
  effect(fn: () => Disposer | void, label?: string): void
  /** Soft service lookup (Cordis). The page reads `sessions` when present. */
  get?(name: string): unknown
}
