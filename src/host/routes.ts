/**
 * The host's read-only route: `GET /dsh-glassbox/api/seams?session=<id>`.
 *
 * ## Why a route at all
 *
 * The client cannot see the host's memory, and the seam log lives there. A
 * same-origin route is the smallest channel that carries it: loopback, GET
 * only, no body, no mutation, no query beyond the session id.
 *
 * ## Fence
 *
 * A third-party route does not inherit the harness `/api` trust check, so this
 * one repeats both halves of it: the Host must be a loopback name (a rebound
 * page carries the attacker's domain in Host), and an Origin, when present,
 * must match the Host (a cross-site page attaches one). Reads are all this
 * route serves, so there is no write path to guard more strictly.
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
  /**
   * Optional lazy fill: called before `list` when the log has nothing for this
   * session. The session registry is empty while the plugin loads, so a replay
   * at load time sees no sessions; by the time a client asks about one, it
   * exists.
   */
  ensure?(sessionId: string): void
}

/** Route path; kept exported so the client and tests share one literal. */
export const SEAMS_PATH = '/dsh-glassbox/api/seams'

/** Loopback hostnames a browser can legitimately use. */
const LOOPBACK = new Set(['localhost', '127.0.0.1', '[::1]', '::1'])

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

/** Whether the Host header names this machine. */
export function hostAllowed(request: RouteRequest): boolean {
  const host = headerOf(request, 'host')
  if (host === undefined) return false
  return LOOPBACK.has(hostnameOf(host))
}

/** Whether a present Origin matches Host; an absent Origin passes. */
export function originAllowed(request: RouteRequest): boolean {
  const origin = headerOf(request, 'origin')
  if (origin === undefined) return true
  if (origin === 'null') return false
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
  return host.webServer.register({ kind: 'exact', path: SEAMS_PATH, handler })
}
