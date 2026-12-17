import { expect, it, vi } from 'vitest'
import { apply, inject, name } from '../../src/index.ts'

interface FakeSession {
  header: { id: string }
}

interface FakeEvent {
  type: string
  time?: number
  data?: unknown
}

/** A context that behaves like the host's: tracks effects and routes. */
function fakeContext() {
  const disposers: Array<() => void> = []
  const listeners: Array<(session: FakeSession, event: FakeEvent) => void> = []
  const routes: Array<{ kind: string; path: string; auth?: string; handler: (req: never, res: never) => void }> = []
  const ctx = {
    effect: vi.fn((fn: () => (() => void) | void) => {
      const dispose = fn()
      if (typeof dispose === 'function') disposers.push(dispose)
    }),
    on: vi.fn((_name: string, handler: (session: FakeSession, event: FakeEvent) => void) => {
      listeners.push(handler)
      return () => {
        const index = listeners.indexOf(handler)
        if (index >= 0) listeners.splice(index, 1)
      }
    }),
    webServer: {
      register: vi.fn((options: { kind: string; path: string; handler: (req: never, res: never) => void }) => {
        // The real registry refuses a duplicate exact path.
        if (routes.some((route) => route.kind === options.kind && route.path === options.path)) {
          throw new Error(`duplicate route: ${options.path}`)
        }
        routes.push(options)
        return () => {
          const index = routes.indexOf(options)
          if (index >= 0) routes.splice(index, 1)
        }
      }),
    },
  }
  return { ctx, disposers, listeners, routes }
}

it('subscribes to session/event and registers the seams and update routes', () => {
  const { ctx, routes, listeners } = fakeContext()
  apply(ctx as never)
  expect(ctx.on).toHaveBeenCalledWith('session/event', expect.any(Function))
  expect(listeners).toHaveLength(1)
  expect(routes.map((route) => route.path).sort()).toEqual([
    '/dsh-glassbox/api/info',
    '/dsh-glassbox/api/seams',
    '/dsh-glassbox/api/seams/sessions',
    '/dsh-glassbox/api/update',
    '/dsh-glassbox/api/update/apply',
    '/dsh-glassbox/api/update/progress',
  ])
  for (const route of routes) expect(route.kind).toBe('exact')
  // Without `auth: 'anonymous'` the desktop shell's requests are refused with
  // 403 by the host before this plugin's own fence runs.
  for (const route of routes) expect(route.auth).toBe('anonymous')
})

it('unload disposes every registration', () => {
  const { ctx, disposers, routes, listeners } = fakeContext()
  apply(ctx as never)
  expect(disposers.length).toBeGreaterThan(0)
  for (const dispose of disposers) dispose()
  expect(routes).toHaveLength(0)
  expect(listeners).toHaveLength(0)
})

it('records only counts, never the raw payload', () => {
  const { ctx, routes } = fakeContext()
  apply(ctx as never)
  const route = routes[0]!
  const requests: Array<Record<string, unknown>> = []

  // Feed one tool result carrying a phone number and a key.
  const session = { header: { id: 'sess-1' } }
  const listener = (ctx.on as unknown as { mock: { calls: unknown[][] } }).mock.calls[0]![1] as (
    session: { header: { id: string } },
    event: { type: string; time: number; data: unknown },
  ) => void
  listener(session, {
    type: 'tool/result',
    time: 1000,
    data: { output: '电话 13800138000 key sk-aB3dE5fG7hJ9kL2mN4pQ6rS8' },
  })

  const res = {
    statusCode: 0,
    setHeader: vi.fn(),
    end: (body?: string) => {
      requests.push(JSON.parse(body ?? '{}'))
    },
  }
  route.handler(
    { method: 'GET', url: '/dsh-glassbox/api/seams?session=sess-1', headers: { host: '127.0.0.1:3000' } } as never,
    res as never,
  )
  expect(res.statusCode).toBe(200)
  const body = requests[0] as { observations: Array<{ counts: Record<string, number> }> }
  expect(body.observations).toHaveLength(1)
  expect(body.observations[0]!.counts.phone).toBe(1)
  // The payload text is not in the response.
  expect(JSON.stringify(body)).not.toContain('13800138000')
  expect(JSON.stringify(body)).not.toContain('sk-aB3d')
})

it('ignores event types that carry no text seam', () => {
  const { ctx, routes } = fakeContext()
  apply(ctx as never)
  const listener = (ctx.on as unknown as { mock: { calls: unknown[][] } }).mock.calls[0]![1] as (
    session: { header: { id: string } },
    event: { type: string; time: number; data: unknown },
  ) => void
  listener({ header: { id: 's' } }, { type: 'turn/start', time: 1, data: { text: '13800138000' } })
  const res = { statusCode: 0, setHeader: vi.fn(), end: vi.fn() }
  routes[0]!.handler(
    { method: 'GET', url: '/dsh-glassbox/api/seams?session=s', headers: { host: 'localhost' } } as never,
    res as never,
  )
  expect(res.statusCode).toBe(200)
  const body = JSON.parse((res.end as unknown as { mock: { calls: [string][] } }).mock.calls[0]![0])
  expect(body.observations).toEqual([])
})

it('survives a payload that throws while being walked', () => {
  const { ctx } = fakeContext()
  const logger = { warn: vi.fn() }
  apply({ ...ctx, logger } as never)
  const listener = (ctx.on as unknown as { mock: { calls: unknown[][] } }).mock.calls[0]![1] as (
    session: { header: { id: string } },
    event: { type: string; time: number; data: unknown },
  ) => void
  const hostile = {
    get boom(): string {
      throw new Error('nope')
    },
  }
  expect(() => listener({ header: { id: 's' } }, { type: 'tool/result', time: 1, data: hostile })).not.toThrow()
  expect(logger.warn).toHaveBeenCalled()
})

it('works without a web server (observation still runs)', () => {
  const { ctx, disposers } = fakeContext()
  const withoutServer = { effect: ctx.effect, on: ctx.on }
  expect(() => apply(withoutServer as never)).not.toThrow()
  expect(disposers.length).toBeGreaterThan(0)
})

it('restarts cleanly: one effect, dispose then apply again', () => {
  const { ctx, disposers, routes, listeners } = fakeContext()
  apply(ctx as never)
  // The whole host half is one effect: one dispose covers every registration.
  expect(ctx.effect).toHaveBeenCalledTimes(1)
  expect(disposers).toHaveLength(1)
  expect(routes).toHaveLength(6)
  expect(listeners).toHaveLength(1)

  // Cordis restarts a fiber by disposing its effects and re-running apply.
  disposers[0]!()
  expect(routes).toHaveLength(0)
  expect(listeners).toHaveLength(0)

  apply(ctx as never)
  expect(routes).toHaveLength(6)
  expect(listeners).toHaveLength(1)
})

it('does not re-register a route that is already live', () => {
  // A route registry rejects a duplicate exact path; a restart must never
  // reach that state, which is what the single-effect shape guarantees.
  const { ctx, disposers } = fakeContext()
  apply(ctx as never)
  expect(() => apply(ctx as never)).toThrow()
  // Disposing the first registration lets the second one through.
  disposers[0]!()
  expect(() => apply(ctx as never)).not.toThrow()
})

it('replays a session on demand, when its log predates this load', () => {
  // Both load-time hooks see an empty registry: `sessions.list()` is empty while
  // the effect runs, and `inject` fires immediately with the same empty list.
  // The replay therefore hangs off the first read of that session.
  const { ctx, routes } = fakeContext()
  const session = {
    header: { id: 'old-session' },
    events: [
      { type: 'turn/start', time: 1000 },
      { type: 'user/message', time: 1001, data: { text: '电话 13800138000' } },
      { type: 'assistant/message', time: 1002, data: { text: '收到' } },
    ],
  }
  apply({ ...ctx, sessions: { list: () => [session] } } as never)

  const res = { statusCode: 0, setHeader: vi.fn(), end: vi.fn() }
  routes[0]!.handler(
    { method: 'GET', url: '/dsh-glassbox/api/seams?session=old-session', headers: { host: '127.0.0.1' } } as never,
    res as never,
  )
  const body = JSON.parse((res.end as unknown as { mock: { calls: [string][] } }).mock.calls[0]![0])
  expect(body.observations).toHaveLength(1)
  expect(body.observations[0].kind).toBe('user')
  expect(body.observations[0].turn).toBe(1)
})

it('survives a session log that throws while replaying', () => {
  const { ctx, routes } = fakeContext()
  const logger = { warn: vi.fn() }
  const hostile = {
    header: { id: 'bad' },
    snapshotEvents: () => {
      throw new Error('nope')
    },
  }
  apply({ ...ctx, sessions: { list: () => [hostile] }, logger } as never)
  const res = { statusCode: 0, setHeader: vi.fn(), end: vi.fn() }
  expect(() =>
    routes[0]!.handler(
      { method: 'GET', url: '/dsh-glassbox/api/seams?session=bad', headers: { host: '127.0.0.1' } } as never,
      res as never,
    ),
  ).not.toThrow()
  expect(logger.warn).toHaveBeenCalled()
})

it('exports the Cordis name the host labels its fiber with', () => {
  // Cordis falls back to 'root' without an exported `name`; a lifecycle probe
  // matching on names then never sees this plugin and reports it as not loaded.
  expect(name).toBe('dsh-glassbox')
  expect(inject).toEqual(['webServer', 'sessions'])
})
