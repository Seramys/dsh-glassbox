/**
 * The client's view of the host's seam log.
 *
 * The host half watches `session/event` and counts sensitive items in tool
 * results and model traffic. Those counts live in host memory; the only way
 * here is the loopback read route (`/dsh-glassbox/api/seams`). Everything on
 * this path is same-origin, GET, and carries no draft content.
 *
 * Failure is silent by design: a deployment without the host route, or a
 * fetch that fails, simply shows no seam section. The composer half never
 * depends on it.
 */

/** One seam observation as the route returns it. */
export interface SeamObservation {
  readonly at: number
  readonly seam: string
  /** The workflow row's kind (`user`, `tool-call`, `assistant`, …). */
  readonly kind?: string
  /** Tool name for tool rows. */
  readonly tool?: string
  /** Whether the tool call failed. */
  readonly error?: boolean
  /** Turn number from the host, when it counted one. */
  readonly turn?: number
  readonly counts: Record<string, number>
  readonly total: number
  /**
   * Hash of the scanned text.
   *
   * Kept for correlation and debugging only: it can never match a redaction's
   * fingerprint, because a redacted draft contains only placeholders and the
   * host records nothing for it.
   */
  readonly fingerprint?: string
}

/** Route paths; the host registers the same literals. */
export const INFO_PATH = '/dsh-glassbox/api/info'
export const SEAMS_PATH = '/dsh-glassbox/api/seams'
export const SEAMS_SESSIONS_PATH = '/dsh-glassbox/api/seams/sessions'

/** One session that has seam observations. */
export interface SeamSession {
  readonly session: string
  readonly count: number
  readonly lastAt: number
  /** The host's summarised title, when it has one. */
  readonly title?: string
}

/** How long a fetch result is reused before asking again. */
const CACHE_MS = 5000

interface CacheEntry {
  readonly at: number
  readonly observations: readonly SeamObservation[]
}

/**
 * Fetches the seam observations for one session, with a short cache and no
 * throwing: the caller renders an empty section on any failure.
 */
export function createSeamClient(fetchImpl: typeof fetch | undefined = globalThis.fetch) {
  const cache = new Map<string, CacheEntry>()
  return {
    async get(sessionId: string): Promise<readonly SeamObservation[]> {
      if (fetchImpl === undefined) return []
      const cached = cache.get(sessionId)
      if (cached !== undefined && Date.now() - cached.at < CACHE_MS) return cached.observations
      try {
        const response = await fetchImpl(`${SEAMS_PATH}?session=${encodeURIComponent(sessionId)}`, {
          credentials: 'same-origin',
          headers: { accept: 'application/json' },
        })
        if (!response.ok) return []
        const body: unknown = await response.json()
        if (body === null || typeof body !== 'object') return []
        const raw = (body as { observations?: unknown }).observations
        if (!Array.isArray(raw)) return []
        const observations = raw.filter(isObservation)
        cache.set(sessionId, { at: Date.now(), observations })
        return observations
      } catch {
        return []
      }
    },
    /** Every session with observations, newest first. Never throws. */
    async sessions(): Promise<readonly SeamSession[]> {
      if (fetchImpl === undefined) return []
      try {
        const response = await fetchImpl(SEAMS_SESSIONS_PATH, {
          credentials: 'same-origin',
          headers: { accept: 'application/json' },
        })
        if (!response.ok) return []
        const body: unknown = await response.json()
        if (body === null || typeof body !== 'object') return []
        const raw = (body as { sessions?: unknown }).sessions
        if (!Array.isArray(raw)) return []
        return raw.filter(isSeamSession)
      } catch {
        return []
      }
    },
  }
}

/** The host facts the feedback form needs. */
export interface HostInfo {
  readonly version: string
  readonly profile: string
  readonly installKind: 'npm' | 'local'
  readonly platform: string
  readonly arch: string
  readonly node: string
  readonly dshVersion?: string
}

/** Reads the host's diagnostics facts; never throws. */
export async function fetchHostInfo(fetchImpl: typeof fetch | undefined = globalThis.fetch): Promise<HostInfo | null> {
  if (fetchImpl === undefined) return null
  try {
    const response = await fetchImpl(INFO_PATH, { credentials: 'same-origin', headers: { accept: 'application/json' } })
    if (!response.ok) return null
    const body = (await response.json()) as Partial<HostInfo>
    if (typeof body.version !== 'string') return null
    return {
      version: body.version,
      profile: typeof body.profile === 'string' ? body.profile : 'desktop',
      installKind: body.installKind === 'local' ? 'local' : 'npm',
      platform: typeof body.platform === 'string' ? body.platform : 'unknown',
      arch: typeof body.arch === 'string' ? body.arch : 'unknown',
      node: typeof body.node === 'string' ? body.node : 'unknown',
      ...(typeof body.dshVersion === 'string' ? { dshVersion: body.dshVersion } : {}),
    }
  } catch {
    return null
  }
}

export type SeamClient = ReturnType<typeof createSeamClient>

/** Whether a parsed item is a session summary. */
function isSeamSession(value: unknown): value is SeamSession {
  if (value === null || typeof value !== 'object') return false
  const candidate = value as Partial<SeamSession>
  return (
    typeof candidate.session === 'string' &&
    typeof candidate.count === 'number' &&
    typeof candidate.lastAt === 'number' &&
    (candidate.title === undefined || typeof candidate.title === 'string')
  )
}

/** Whether one parsed item has the shape the view renders. */
function isObservation(value: unknown): value is SeamObservation {
  if (value === null || typeof value !== 'object') return false
  const candidate = value as Partial<SeamObservation>
  if (typeof candidate.at !== 'number' || typeof candidate.seam !== 'string') return false
  if (typeof candidate.total !== 'number') return false
  if (candidate.counts === null || typeof candidate.counts !== 'object') return false
  if (candidate.fingerprint !== undefined && typeof candidate.fingerprint !== 'string') return false
  if (candidate.kind !== undefined && typeof candidate.kind !== 'string') return false
  if (candidate.tool !== undefined && typeof candidate.tool !== 'string') return false
  if (candidate.error !== undefined && typeof candidate.error !== 'boolean') return false
  if (candidate.turn !== undefined && typeof candidate.turn !== 'number') return false
  return true
}
