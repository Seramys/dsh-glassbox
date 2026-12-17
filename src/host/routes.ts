/**
 * The host's routes.
 *
 * `GET  /dsh-glassbox/api/seams?session=<id>` — the seam counts (read only).
 * `GET  /dsh-glassbox/api/update`               — current + latest version.
 * `GET  /dsh-glassbox/api/update/progress`      — live update state.
 * `POST /dsh-glassbox/api/update/apply`         — start an update.
 *
 * ## Why routes at all
 *
 * The client cannot see the host's memory (the seam log lives there) and cannot
 * read its own version from npm without a CORS hop. A same-origin route is the
 * smallest channel that carries both: loopback, no body on reads, and the only
 * mutation is the update POST.
 *
 * ## Fence
 *
 * A third-party route does not inherit the harness `/api` trust check, so these
 * repeat both halves of it: the Host must be a loopback name (a rebound page
 * carries the attacker's domain in Host), and an Origin, when present, must
 * match the Host (a cross-site page attaches one). The update POST is the only
 * write, so it gets the strictest treatment: the same fence plus POST only.
 */

/** The request facts the handler reads. */
export interface RouteRequest {
  readonly method?: string
  readonly url?: string
  readonly headers: Record<string, string | string[] | undefined>
}

/** The response sink the handler writes to. */
export interface RouteResponse {
  statusCode: number
  setHeader(name: string, value: string): unknown
  end(body?: string): unknown
}

/** The seam source the handler reads from. */
export interface SeamSource {
  list(sessionId: string): readonly { at: number; seam: string; counts: Record<string, number>; total: number }[]
  /** Every session with at least one observation, newest first. */
  summary?(): ReadonlyArray<{ session: string; count: number; lastAt: number; title?: string }>
  /** The host's summarised title for a session, when it has one. */
  title?(sessionId: string): string | undefined
  /** Replays every registered session that has no observations yet. */
  ensureAll?(): void
  /**
   * Optional lazy fill: called before `list` when the log has nothing for this
   * session. The session registry is empty while the plugin loads, so a replay
   * at load time sees no sessions; by the time a client asks about one, it
   * exists.
   */
  ensure?(sessionId: string): void
}

/** Route paths; kept exported so the client and tests share one literal. */
export const SEAMS_PATH = '/dsh-glassbox/api/seams'
export const SEAMS_SESSIONS_PATH = '/dsh-glassbox/api/seams/sessions'
export const UPDATE_PATH = '/dsh-glassbox/api/update'
export const UPDATE_PROGRESS_PATH = '/dsh-glassbox/api/update/progress'
export const UPDATE_APPLY_PATH = '/dsh-glassbox/api/update/apply'
export const INFO_PATH = '/dsh-glassbox/api/info'

/** Loopback hostnames a browser can legitimately use. */
const LOOPBACK = new Set(['localhost', '127.0.0.1', '[::1]', '::1'])

/**
 * Schemes the desktop app serves its own UI from.
 *
 * The Electron shell loads the app over a custom protocol (`dsh-app://app`)
 * rather than over http on loopback, so its requests carry no loopback `Host`
 * and would fail a pure loopback fence — which is exactly what happened: every
 * call returned 403 in the desktop app and the flow view stayed empty while the
 * same build worked in the browser. A custom scheme can only be registered by
 * the shell process itself, so accepting it is as narrow as accepting loopback.
 */
const SHELL_SCHEMES = new Set(['dsh-app:'])

/** Hostname part of an authority, lowercased. */
function hostnameOf(authority: string): string {
  if (authority.startsWith('[')) {
    const end = authority.indexOf(']')
    return end < 0 ? authority.toLowerCase() : authority.slice(0, end + 1).toLowerCase()
  }
  return authority.split(':')[0]!.toLowerCase()
}

/** Header value as a single string. */
function headerOf(request: RouteRequest, name: string): string | undefined {
  const raw = request.headers[name] ?? request.headers[name.toLowerCase()]
  return Array.isArray(raw) ? raw[0] : raw
}

/** Whether the Origin names the desktop shell's own protocol. */
export function originIsShell(request: RouteRequest): boolean {
  const origin = headerOf(request, 'origin')
  if (origin === undefined) return false
  try {
    return SHELL_SCHEMES.has(new URL(origin).protocol)
  } catch {
    return false
  }
}

/**
 * Whether the request was forwarded by the desktop shell.
 *
 * The shell serves its page from `dsh-app://app` and proxies every other path
 * to the host listener. Before forwarding it deletes `origin`, `cookie` and
 * `sec-fetch-site`; Node's `fetch` then sets `Host` from the target URL (the
 * loopback listener) and attaches its own session cookie. A request with **no
 * Origin and a loopback Host** is therefore the shell's proxy: a browser always
 * sends Origin for a cross-origin call, and the shell is the only caller that
 * reaches the listener from inside the app without one.
 *
 * A rebound or cross-site page still arrives with its own Origin (or a foreign
 * Host), which the checks in {@link hostAllowed} reject.
 */
export function forwardedByShell(request: RouteRequest): boolean {
  const origin = headerOf(request, 'origin')
  if (origin !== undefined && origin !== '') return false
  const host = headerOf(request, 'host')
  if (host === undefined || host === '') return false
  return LOOPBACK.has(hostnameOf(host))
}

/**
 * Whether the request comes from somewhere this machine trusts.
 *
 * Three shapes are legitimate: a page served over loopback (the browser
 * build), the shell's own `dsh-app://` origin, and a request the shell already
 * forwarded (no Origin, no Host). Anything else — a rebound page carrying the
 * attacker's domain, or a cross-site origin — is refused.
 */
export function hostAllowed(request: RouteRequest): boolean {
  if (originIsShell(request)) return true
  if (forwardedByShell(request)) return true
  const host = headerOf(request, 'host')
  if (host === undefined) return false
  return LOOPBACK.has(hostnameOf(host))
}

/**
 * Whether a present Origin matches Host; an absent Origin passes.
 *
 * The shell's origin matches by scheme rather than by host: `dsh-app://app`
 * has no loopback authority to compare against.
 */
export function originAllowed(request: RouteRequest): boolean {
  const origin = headerOf(request, 'origin')
  if (origin === undefined) return true
  if (origin === 'null') return false
  if (originIsShell(request)) return true
  const host = headerOf(request, 'host')
  if (host === undefined) return false
  try {
    return hostnameOf(new URL(origin).host) === hostnameOf(host)
  } catch {
    return false
  }
}

/** Writes one JSON response with the no-store caching policy. */
function json(res: RouteResponse, status: number, body: unknown): void {
  res.statusCode = status
  res.setHeader('content-type', 'application/json; charset=utf-8')
  res.setHeader('cache-control', 'no-store')
  res.end(JSON.stringify(body))
}

/**
 * The pure request→response function. Every branch is testable as plain
 * values: method, fence, session id, payload.
 */
export function handleSeams(request: RouteRequest, source: SeamSource): { status: number; body: unknown } {
  if ((request.method ?? 'GET').toUpperCase() !== 'GET') {
    return { status: 405, body: { error: 'method_not_allowed' } }
  }
  if (!hostAllowed(request) || !originAllowed(request)) {
    return { status: 403, body: { error: 'forbidden' } }
  }
  let sessionId: string | null = null
  try {
    const url = new URL(request.url ?? SEAMS_PATH, 'http://localhost')
    sessionId = url.searchParams.get('session')
  } catch {
    return { status: 400, body: { error: 'bad_request' } }
  }
  if (sessionId === null || sessionId === '') {
    return { status: 400, body: { error: 'session_required' } }
  }
  if (source.list(sessionId).length === 0) source.ensure?.(sessionId)
  return { status: 200, body: { session: sessionId, observations: source.list(sessionId) } }
}

/**
 * Every session that has observations, newest first.
 *
 * The data-flow page needs this to show history after a restart without the
 * user first opening that chat: replayed sessions are included because
 * `ensureAll` fills the log from the session registry before listing.
 */
export function handleSeamSessions(request: RouteRequest, source: SeamSource): { status: number; body: unknown } {
  if ((request.method ?? 'GET').toUpperCase() !== 'GET') {
    return { status: 405, body: { error: 'method_not_allowed' } }
  }
  if (!hostAllowed(request) || !originAllowed(request)) {
    return { status: 403, body: { error: 'forbidden' } }
  }
  source.ensureAll?.()
  const sessions = source.summary?.() ?? []
  return { status: 200, body: { sessions } }
}

/**
 * Facts the feedback form needs for its diagnostics block.
 *
 * Only what is safe to paste into a public issue: the plugin version, the
 * profile name, and the runtime's OS/Node. No paths, no settings, no content.
 */
export interface InfoApi {
  info(): unknown
}

export function handleInfo(request: RouteRequest, api: InfoApi): { status: number; body: unknown } {
  if ((request.method ?? 'GET').toUpperCase() !== 'GET') {
    return { status: 405, body: { error: 'method_not_allowed' } }
  }
  if (!hostAllowed(request) || !originAllowed(request)) {
    return { status: 403, body: { error: 'forbidden' } }
  }
  return { status: 200, body: api.info() }
}

/**
 * The update endpoints, as one pure request→response function.
 *
 * Reads (`update`, `update/progress`) answer JSON to a GET; the mutation
 * (`update/apply`) answers 202 immediately and reports through `progress`, so
 * the page never holds a request open for the length of an install.
 */
export interface UpdateApi {
  check(force: boolean): Promise<unknown> | unknown
  progress(): unknown
  apply(): Promise<unknown> | unknown
}

export function handleUpdate(
  request: RouteRequest,
  api: UpdateApi,
): { status: number; body: unknown } | Promise<{ status: number; body: unknown }> {
  const method = (request.method ?? 'GET').toUpperCase()
  if (!hostAllowed(request) || !originAllowed(request)) {
    return { status: 403, body: { error: 'forbidden' } }
  }
  let path: string
  let force = false
  try {
    const url = new URL(request.url ?? '/', 'http://localhost')
    path = url.pathname
    force = url.searchParams.get('force') === '1'
  } catch {
    return { status: 400, body: { error: 'bad_request' } }
  }
  if (path === UPDATE_PATH) {
    if (method !== 'GET') return { status: 405, body: { error: 'method_not_allowed' } }
    return Promise.resolve(api.check(force)).then((info) => ({ status: 200, body: info }))
  }
  if (path === UPDATE_PROGRESS_PATH) {
    if (method !== 'GET') return { status: 405, body: { error: 'method_not_allowed' } }
    return { status: 200, body: api.progress() }
  }
  if (path === UPDATE_APPLY_PATH) {
    if (method !== 'POST') return { status: 405, body: { error: 'method_not_allowed' } }
    // 202: the install runs in the background; the page polls progress.
    void Promise.resolve(api.apply()).catch(() => {})
    return { status: 202, body: { started: true } }
  }
  return { status: 404, body: { error: 'not_found' } }
}

/**
 * The host adapter: registers one exact GET route and returns its disposer.
 *
 * The caller owns the effect. Registration used to create its own effect here,
 * which meant a fiber restart could re-register before the old disposer ran;
 * returning the disposer keeps the whole host half inside one effect.
 */
export function registerSeamsRoute(
  host: {
    webServer: {
      register(options: {
        kind: 'exact'
        path: string
        /**
         * The host's own access policy. `anonymous` is required here: the
         * desktop shell serves its page from `dsh-app://app`, and a request
         * from it carries no authenticated Peer, so the default `required`
         * policy refuses every call with 403 before this plugin's own fence
         * ever runs. The fence below still enforces loopback or the shell
         * scheme, so "anonymous" means "no host credential", not "no check".
         */
        auth: 'anonymous'
        handler: (req: RouteRequest, res: RouteResponse) => void | Promise<void>
      }): () => void
    }
  },
  source: SeamSource,
): () => void {
  const handler = (req: RouteRequest, res: RouteResponse): void => {
    const { status, body } = handleSeams(req, source)
    json(res, status, body)
  }
  return host.webServer.register({ kind: 'exact', path: SEAMS_PATH, auth: 'anonymous', handler })
}

/** Registers the diagnostics info route. */
export function registerInfoRoute(
  host: {
    webServer: {
      register(options: {
        kind: 'exact'
        path: string
        auth: 'anonymous'
        handler: (req: RouteRequest, res: RouteResponse) => void | Promise<void>
      }): () => void
    }
  },
  api: InfoApi,
): () => void {
  const handler = (req: RouteRequest, res: RouteResponse): void => {
    const { status, body } = handleInfo(req, api)
    json(res, status, body)
  }
  return host.webServer.register({ kind: 'exact', path: INFO_PATH, auth: 'anonymous', handler })
}

/** Registers the session-summary route beside the seams read route. */
export function registerSeamSessionsRoute(
  host: {
    webServer: {
      register(options: {
        kind: 'exact'
        path: string
        auth: 'anonymous'
        handler: (req: RouteRequest, res: RouteResponse) => void | Promise<void>
      }): () => void
    }
  },
  source: SeamSource,
): () => void {
  const handler = (req: RouteRequest, res: RouteResponse): void => {
    const { status, body } = handleSeamSessions(req, source)
    json(res, status, body)
  }
  return host.webServer.register({ kind: 'exact', path: SEAMS_SESSIONS_PATH, auth: 'anonymous', handler })
}

/** Registers the three update routes; returns one disposer for all of them. */
export function registerUpdateRoutes(
  host: {
    webServer: {
      register(options: {
        kind: 'exact'
        path: string
        auth: 'anonymous'
        handler: (req: RouteRequest, res: RouteResponse) => void | Promise<void>
      }): () => void
    }
  },
  api: UpdateApi,
): () => void {
  const make = (path: string) => async (req: RouteRequest, res: RouteResponse): Promise<void> => {
    try {
      const { status, body } = await handleUpdate(req, api)
      json(res, status, body)
    } catch (error) {
      json(res, 500, { error: 'internal', message: error instanceof Error ? error.message : String(error) })
    }
  }
  const disposers = [
    host.webServer.register({ kind: 'exact', path: UPDATE_PATH, auth: 'anonymous', handler: make(UPDATE_PATH) }),
    host.webServer.register({ kind: 'exact', path: UPDATE_PROGRESS_PATH, auth: 'anonymous', handler: make(UPDATE_PROGRESS_PATH) }),
    host.webServer.register({ kind: 'exact', path: UPDATE_APPLY_PATH, auth: 'anonymous', handler: make(UPDATE_APPLY_PATH) }),
  ]
  return () => {
    for (const dispose of disposers) dispose()
  }
}
