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

import { homedir } from 'node:os'
import { join } from 'node:path'
import { scanDraft } from './client/detector/engine.ts'
import type { Category, DetectOptions } from './client/detector/types.ts'
import { createSeamLog, observeEvent, type SeamObservation } from './host/seams.ts'
import { registerSeamsRoute, registerSeamSessionsRoute, registerUpdateRoutes, registerInfoRoute } from './host/routes.ts'
import { applyUpdate, checkForUpdate, diagnosticsInfo, getUpdateProgress } from './host/update.ts'
import { DEFAULT_SETTINGS } from './client/store/settings.ts'

/** Structural shapes: the host types live in packages this one does not bundle. */
interface HostSessionLike {
  readonly header: { readonly id: string }
  /** Current hosts expose the log as `events`; older ones as a method. */
  readonly events?: readonly HostEventLike[]
  snapshotEvents?(): readonly HostEventLike[]
}

interface HostEventLike {
  readonly type: string
  readonly time?: number
  readonly data?: unknown
}

interface HostContextLike {
  effect?: (fn: () => () => void, label?: string) => unknown
  /** Soft service lookup, so a late registry is still reachable. */
  get?: (name: string) => { list(): readonly HostSessionLike[] } | undefined
  /** The session registry, for replaying sessions that predate this load. */
  sessions?: { list(): readonly HostSessionLike[] }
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
 * The plugin's Cordis name.
 *
 * Cordis labels a fiber with the entry module's exported `name` and falls back
 * to `'root'` without one (`registry.ts`, `get name()`). A tool that watches
 * plugin lifecycle by name — dshq's probe is one — cannot find a fiber called
 * `root`, so the plugin looks like it never loaded. Every DSH plugin needs this.
 */
export const name = 'dsh-glassbox'

/**
 * Cordis resolves a service off `ctx` only when the plugin declared it. The web
 * server serves the counts and `sessions` provides the log to replay; a
 * deployment without either still loads, because every use below is guarded.
 */
export const inject = ['webServer', 'sessions']

/** How many trailing events of an existing session are folded on load. */
const REPLAY_EVENTS = 2000

/**
 * Where the seam log persists across host restarts.
 *
 * `DSH_GLASSBOX_SEAMS` wins, then `DSH_HOME`, then `~/.dsh`. Tests run with
 * `VITEST` set and stay memory-only so they never touch the real home.
 */
function seamLogFile(): string | undefined {
  if (process.env.VITEST !== undefined) return undefined
  const explicit = process.env.DSH_GLASSBOX_SEAMS?.trim()
  if (explicit !== undefined && explicit !== '') return explicit
  const home = process.env.DSH_HOME?.trim()
  const base = home !== undefined && home !== '' ? home : join(homedir(), '.dsh')
  return join(base, 'dsh-glassbox-seams.json')
}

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
      const seams = createSeamLog(seamLogFile() === undefined ? {} : { file: seamLogFile()! })
      const disposers: Array<() => void> = []
      // Turn counter per session: `turn/start` carries no text, so it never
      // becomes an observation, but it is the only exact turn boundary.
      const turns = new Map<string, number>()

      /** Folds one event into the log. Shared by the live feed and the replay. */
      const ingest = (sessionId: string, event: HostEventLike): void => {
        // The host's own summary of the conversation. It is the label a user
        // recognises in the sidebar, so the flow tab shows it instead of an
        // opaque id.
        if (event.type === 'session/title') {
          const data = event.data as { title?: unknown } | undefined
          if (typeof data?.title === 'string' && data.title !== '') seams.setTitle(sessionId, data.title)
          return
        }
        if (event.type === 'turn/start') {
          turns.set(sessionId, (turns.get(sessionId) ?? 0) + 1)
          return
        }
        const observed = observeEvent(event.type, event.data, HOST_OPTIONS)
        if (observed === null) return
        const observation: SeamObservation = {
          at: event.time ?? Date.now(),
          seam: observed.seam,
          kind: observed.kind,
          ...(turns.get(sessionId) !== undefined ? { turn: turns.get(sessionId)! } : {}),
          ...(observed.tool !== undefined ? { tool: observed.tool } : {}),
          ...(observed.error === true ? { error: true } : {}),
          counts: observed.counts as Partial<Record<Category, number>>,
          total: observed.total,
          ...(observed.fingerprint !== undefined ? { fingerprint: observed.fingerprint } : {}),
        }
        seams.record(sessionId, observation)
      }

      /** Replays a session's existing log, so history predating this load shows. */
      const replay = (session: HostSessionLike): void => {
        const events = session.snapshotEvents?.() ?? session.events ?? []
        // A long log is bounded: the newest events are the ones a user is
        // looking at, and the observation cap drops the rest anyway.
        for (const event of events.slice(-REPLAY_EVENTS)) {
          try {
            ingest(session.header.id, event)
          } catch (error) {
            ctx.logger?.warn(`dsh-glassbox: seam replay failed: ${String(error)}`)
          }
        }
      }

      // Sessions that existed before this load have no live events to observe,
      // so their history is folded once up front. Without this the flow graph is
      // empty for every conversation the user was already in — which reads as
      // "the feature is broken".
      /**
       * Replays one session on demand.
       *
       * Both load-time hooks are too early: `ctx.sessions.list()` is empty while
       * the plugin's effect runs, and `ctx.inject` fires immediately when the
       * service already exists — with the same empty registry. By the time a
       * client asks about a session, that session is registered, so the replay
       * hangs off the read instead.
       */
      const ensure = (sessionId: string): void => {
        try {
          const registry = ctx.sessions ?? ctx.get?.('sessions')
          const session = registry?.list().find((candidate) => candidate.header.id === sessionId)
          if (session !== undefined) replay(session)
        } catch (error) {
          ctx.logger?.warn(`dsh-glassbox: session replay failed: ${String(error)}`)
        }
      }

      /** Replays every registered session that the log has nothing for yet. */
      const ensureAll = (): void => {
        try {
          const registry = ctx.sessions ?? ctx.get?.('sessions')
          for (const session of registry?.list() ?? []) {
            const id = session?.header?.id
            if (id === undefined || seams.list(id).length > 0) continue
            replay(session)
          }
        } catch (error) {
          ctx.logger?.warn(`dsh-glassbox: session replay failed: ${String(error)}`)
        }
      }

      if (ctx.on !== undefined) {
        disposers.push(
          ctx.on('session/event', (session, event) => {
            try {
              ingest(session.header.id, event)
            } catch (error) {
              // Observation is best-effort: a payload walk must never break a turn.
              ctx.logger?.warn(`dsh-glassbox: seam observation failed: ${String(error)}`)
            }
          }),
        )
      }

      if (ctx.webServer !== undefined) {
        const webServer = ctx.webServer as never
        const source = { list: seams.list, ensure, ensureAll, summary: seams.summary, title: seams.title }
        disposers.push(registerSeamsRoute({ webServer }, source))
        disposers.push(registerSeamSessionsRoute({ webServer }, source))
        disposers.push(registerInfoRoute({ webServer }, { info: diagnosticsInfo }))
        // Self-update: the marketplace refreshes nightly, so the page asks npm
        // directly and installs into this copy's own profile.
        disposers.push(
          registerUpdateRoutes({ webServer }, {
            check: (force) => checkForUpdate({ force }),
            progress: () => getUpdateProgress(),
            apply: async () => {
              const info = await checkForUpdate({ force: true })
              return applyUpdate(info)
            },
          }),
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
