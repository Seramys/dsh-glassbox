/**
 * Host half of dsh-glassbox.
 *
 * The plugin's centre of gravity is the browser half (composer draft + local
 * storage). The host half exists for one reason: the composer cannot see the
 * seams the draft never touched — tool results and model traffic. This half
 * watches the session event stream, counts sensitive items per seam, and
 * serves the counts over one loopback read route. It never rewrites anything.
 *
 * Everything is soft-injected: a deployment without `webServer` still loads
 * (the observation simply has no reader), and the plugin unloads clean.
 */

import { scanDraft } from './client/detector/engine.ts'
import type { Category, DetectOptions } from './client/detector/types.ts'
import { createSeamLog, observeEvent, type SeamObservation } from './host/seams.ts'
import { registerSeamsRoute } from './host/routes.ts'
import { DEFAULT_SETTINGS } from './client/store/settings.ts'

/** Structural shapes: the host types live in packages this one does not bundle. */
interface HostSessionLike {
  readonly header: { readonly id: string }
}

interface HostEventLike {
  readonly type: string
  readonly time?: number
  readonly data?: unknown
}

interface HostContextLike {
  effect?: (fn: () => () => void, label?: string) => unknown
  on?: (event: 'session/event', handler: (session: HostSessionLike, event: HostEventLike) => void) => () => void
  webServer?: {
    register(options: {
      kind: 'exact'
      path: string
      handler: (req: never, res: never) => void
    }): () => void
  }
  logger?: { warn(message: string): void }
}

/**
 * Cordis resolves a service off `ctx` only when the plugin declared it. The
 * web server serves the counts; the session event bus arrives through `ctx.on`
 * and needs no service of its own. A deployment without a web server still
 * loads, because every use below is guarded.
 */
export const inject = ['webServer']

/** Host-side observation is opt-out by leaving the settings default alone. */
const HOST_OPTIONS: DetectOptions = {
  categories: DEFAULT_SETTINGS.categories,
  highEntropy: 'hint',
}

export function apply(ctx: HostContextLike): void {
  // Everything this plugin owns lives inside ONE effect. Cordis restarts a
  // fiber by disposing every effect and re-running apply; with the registrations
  // split across two effects, a restart could re-register the route before the
  // old disposer ran, and the second `webServer.register` threw — the fiber
  // never came back to active. One effect means one dispose, one re-register.
  ctx.effect?.(
    () => {
      const seams = createSeamLog()
      const disposers: Array<() => void> = []

      if (ctx.on !== undefined) {
        disposers.push(
          ctx.on('session/event', (session, event) => {
            try {
              const observed = observeEvent(event.type, event.data, HOST_OPTIONS)
              if (observed === null) return
              const observation: SeamObservation = {
                at: event.time ?? Date.now(),
                seam: observed.seam,
                counts: observed.counts as Partial<Record<Category, number>>,
                total: observed.total,
              }
              seams.record(session.header.id, observation)
            } catch (error) {
              // Observation is best-effort: a payload walk must never break a turn.
              ctx.logger?.warn(`dsh-glassbox: seam observation failed: ${String(error)}`)
            }
          }),
        )
      }

      if (ctx.webServer !== undefined) {
        const webServer = ctx.webServer as never
        disposers.push(
          registerSeamsRoute({ webServer }, seams),
        )
      }

      return () => {
        for (const dispose of disposers) dispose()
      }
    },
    'dsh-glassbox: host half',
  )
}

/** Exported for tests: the same scan the observer uses. */
export { scanDraft }
