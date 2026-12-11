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

/** The host client context, structurally. */
export interface ContextLike {
  slots: SlotsLike
  locale?: {
    register(ns: string, dicts: { zh: Record<string, string>; en: Record<string, string> }): Disposer
    bind(ns: string): Translator
  }
  effect(fn: () => Disposer | void, label?: string): void
}
