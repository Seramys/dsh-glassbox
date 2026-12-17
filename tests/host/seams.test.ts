import { expect, it } from 'vitest'
import {
  createSeamLog,
  observeEvent,
  seamOf,
  SEAMS_MAX,
  stringLeaves,
} from '../../src/host/seams.ts'
import { handleSeams, hostAllowed, originAllowed } from '../../src/host/routes.ts'
import type { Category, DetectOptions } from '../../src/client/detector/types.ts'

const ALL: Record<Category, boolean> = {
  phone: true,
  idcard: true,
  bankcard: true,
  crypto: true,
  dictionary: true,
  email: true,
  network: true,
  identity: true,
  apikey: true,
  secret: true,
  pem: true,
  dsn: true,
  suspicious: true,
}

const opts: DetectOptions = { categories: ALL, highEntropy: 'hint' }

it('maps the host event names onto seams', () => {
  expect(seamOf('assistant/message')).toBe('llm')
  expect(seamOf('assistant/chunk')).toBe('llm')
  expect(seamOf('tool/result')).toBe('tool')
  expect(seamOf('tool/call')).toBe('tool')
  // Bookkeeping events carry no user text.
  expect(seamOf('turn/start')).toBeUndefined()
  expect(seamOf('turn/end')).toBeUndefined()
  expect(seamOf('step/start')).toBeUndefined()
  expect(seamOf('step/end')).toBeUndefined()
  expect(seamOf('compaction/summary')).toBeUndefined()
  // The user's own turn is a seam too: it is what the composer guards.
  expect(seamOf('user/message')).toBe('user')
  expect(seamOf('assistant/attempt')).toBe('llm')
})

it('walks nested payloads for string leaves and survives cycles', () => {
  const leaf = 'hello'
  const cyclic: Record<string, unknown> = { leaf, list: [leaf, { deeper: leaf }] }
  cyclic.self = cyclic
  expect(stringLeaves(cyclic).every((value) => value === leaf)).toBe(true)
  expect(stringLeaves(cyclic)).toHaveLength(3)
})

it('skips leaves that are too large to be a message', () => {
  const huge = 'x'.repeat(300 * 1024)
  expect(stringLeaves({ text: huge })).toEqual([])
})

it('counts hits per category and stores no text', () => {
  const observed = observeEvent('tool/result', { output: '电话 13800138000 和 zhangsan@corp.cn' }, opts)
  expect(observed).not.toBeNull()
  expect(observed!.seam).toBe('tool')
  expect(observed!.counts.phone).toBe(1)
  expect(observed!.counts.email).toBe(1)
  expect(observed!.total).toBe(2)
  expect(JSON.stringify(observed)).not.toContain('13800138000')
})

it('returns null for a clean payload or a non-seam event', () => {
  expect(observeEvent('tool/result', { output: '构建成功' }, opts)).toBeNull()
  expect(observeEvent('turn/start', { output: '13800138000' }, opts)).toBeNull()
})

it('caps the log per session and keeps the newest', () => {
  const log = createSeamLog()
  for (let i = 0; i < SEAMS_MAX + 5; i += 1) {
    log.record('s1', { at: i, seam: 'llm', kind: 'assistant', counts: { phone: 1 }, total: 1 })
  }
  const list = log.list('s1')
  expect(list).toHaveLength(SEAMS_MAX)
  expect(list[0]!.at).toBe(5)
  expect(log.list('s2')).toEqual([])
})

it('fences the route on Host and Origin', () => {
  expect(hostAllowed({ headers: { host: '127.0.0.1:3000' } })).toBe(true)
  expect(hostAllowed({ headers: { host: 'localhost:3000' } })).toBe(true)
  expect(hostAllowed({ headers: { host: 'evil.example.com' } })).toBe(false)
  // No Origin plus a loopback Host is the shape the desktop shell's proxy
  // produces: it deletes `origin`, and Node's fetch supplies the Host.
  expect(hostAllowed({ headers: { host: '127.0.0.1:50079' } })).toBe(true)
  // Neither header is not a shape any caller produces, and it stays refused.
  expect(hostAllowed({ headers: {} })).toBe(false)
  // A cross-site Origin is still refused, with or without a Host.
  expect(hostAllowed({ headers: { origin: 'https://evil.example' } })).toBe(false)

  expect(originAllowed({ headers: { host: '127.0.0.1:3000' } })).toBe(true)
  expect(
    originAllowed({ headers: { host: '127.0.0.1:3000', origin: 'http://127.0.0.1:3000' } }),
  ).toBe(true)
  expect(
    originAllowed({ headers: { host: '127.0.0.1:3000', origin: 'http://evil.example.com' } }),
  ).toBe(false)
  expect(
    originAllowed({ headers: { host: '127.0.0.1:3000', origin: 'null' } }),
  ).toBe(false)
})

it('serves only GET with a session id', () => {
  const source = {
    list: (sessionId: string) =>
      sessionId === 's1' ? [{ at: 1, seam: 'llm', counts: { phone: 1 }, total: 1 }] : [],
  }
  const ok = handleSeams(
    { method: 'GET', url: '/dsh-glassbox/api/seams?session=s1', headers: { host: '127.0.0.1' } },
    source,
  )
  expect(ok.status).toBe(200)
  expect((ok.body as { observations: unknown[] }).observations).toHaveLength(1)

  expect(
    handleSeams({ method: 'POST', url: '/dsh-glassbox/api/seams?session=s1', headers: { host: '127.0.0.1' } }, source).status,
  ).toBe(405)
  expect(
    handleSeams({ method: 'GET', url: '/dsh-glassbox/api/seams', headers: { host: '127.0.0.1' } }, source).status,
  ).toBe(400)
  expect(
    handleSeams({ method: 'GET', url: '/dsh-glassbox/api/seams?session=s1', headers: { host: 'evil.example.com' } }, source).status,
  ).toBe(403)
})

it('persists observations to disk and restores them for a new log instance', async () => {
  const { mkdtempSync, rmSync } = await import('node:fs')
  const { tmpdir } = await import('node:os')
  const { join } = await import('node:path')
  const dir = mkdtempSync(join(tmpdir(), 'dshgb-seams-'))
  const file = join(dir, 'seams.json')
  try {
    const log = createSeamLog({ file })
    log.record('s1', { at: 100, seam: 'tool', kind: 'tool-result', counts: { phone: 1 }, total: 1 })
    log.record('s2', { at: 200, seam: 'llm', kind: 'assistant', counts: { email: 2 }, total: 2 })
    await new Promise((resolve) => setTimeout(resolve, 400))

    const restored = createSeamLog({ file })
    expect(restored.list('s1')).toHaveLength(1)
    expect(restored.list('s2')[0]!.total).toBe(2)
    expect(restored.summary()).toEqual([
      { session: 's2', count: 1, lastAt: 200 },
      { session: 's1', count: 1, lastAt: 100 },
    ])
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

it('serves the session summary over the fence-guarded route', async () => {
  const { handleSeamSessions, SEAMS_SESSIONS_PATH } = await import('../../src/host/routes.ts')
  const log = createSeamLog()
  log.record('a', { at: 5, seam: 'user', kind: 'user', counts: {}, total: 0 })
  const source = { list: log.list, summary: log.summary, ensureAll: () => {} }
  const ok = handleSeamSessions(
    { method: 'GET', url: SEAMS_SESSIONS_PATH, headers: { host: '127.0.0.1' } },
    source,
  )
  expect(ok.status).toBe(200)
  expect((ok.body as { sessions: unknown[] }).sessions).toEqual([{ session: 'a', count: 1, lastAt: 5 }])
  expect(
    handleSeamSessions({ method: 'GET', url: SEAMS_SESSIONS_PATH, headers: { host: 'evil.example' } }, source).status,
  ).toBe(403)
  expect(
    handleSeamSessions({ method: 'POST', url: SEAMS_SESSIONS_PATH, headers: { host: '127.0.0.1' } }, source).status,
  ).toBe(405)
})
