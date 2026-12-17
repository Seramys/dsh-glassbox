import { describe, expect, it, vi } from 'vitest'
import { handleUpdate, UPDATE_APPLY_PATH, UPDATE_PATH, UPDATE_PROGRESS_PATH } from '../../src/host/routes.ts'
import { compareVersions, isNewer, profileFromModuleUrl } from '../../src/host/update.ts'

const HOST = { host: '127.0.0.1:3000' }

function api() {
  return {
    check: vi.fn((force: boolean) => ({ current: '1.0.0', latest: '1.1.0', hasUpdate: true, force })),
    progress: vi.fn(() => ({ running: false, stage: 'idle', percent: 0, message: '' })),
    apply: vi.fn(() => ({ ok: true, message: 'started' })),
  }
}

describe('update routes', () => {
  it('answers the version check with JSON', async () => {
    const impl = api()
    const result = await handleUpdate({ method: 'GET', url: UPDATE_PATH, headers: HOST }, impl)
    expect(result.status).toBe(200)
    expect((result.body as { latest: string }).latest).toBe('1.1.0')
    expect(impl.check).toHaveBeenCalledWith(false)
  })

  it('passes force through to the check', async () => {
    const impl = api()
    await handleUpdate({ method: 'GET', url: `${UPDATE_PATH}?force=1`, headers: HOST }, impl)
    expect(impl.check).toHaveBeenCalledWith(true)
  })

  it('reports progress as JSON', async () => {
    const impl = api()
    const result = await handleUpdate({ method: 'GET', url: UPDATE_PROGRESS_PATH, headers: HOST }, impl)
    expect(result.status).toBe(200)
    expect((result.body as { running: boolean }).running).toBe(false)
  })

  it('starts an update on POST and answers 202 without waiting', async () => {
    const impl = api()
    const result = await handleUpdate({ method: 'POST', url: UPDATE_APPLY_PATH, headers: HOST }, impl)
    expect(result.status).toBe(202)
    expect((result.body as { started: boolean }).started).toBe(true)
    expect(impl.apply).toHaveBeenCalledTimes(1)
  })

  it('refuses a GET on the apply route', async () => {
    const impl = api()
    const result = await handleUpdate({ method: 'GET', url: UPDATE_APPLY_PATH, headers: HOST }, impl)
    expect(result.status).toBe(405)
    expect(impl.apply).not.toHaveBeenCalled()
  })

  it('refuses a POST on the read routes', async () => {
    const impl = api()
    expect((await handleUpdate({ method: 'POST', url: UPDATE_PATH, headers: HOST }, impl)).status).toBe(405)
    expect((await handleUpdate({ method: 'POST', url: UPDATE_PROGRESS_PATH, headers: HOST }, impl)).status).toBe(405)
  })

  it('applies the loopback and origin fence', async () => {
    const impl = api()
    expect((await handleUpdate({ method: 'GET', url: UPDATE_PATH, headers: { host: 'evil.example' } }, impl)).status).toBe(403)
    expect(
      (await handleUpdate(
        { method: 'POST', url: UPDATE_APPLY_PATH, headers: { ...HOST, origin: 'https://evil.example' } },
        impl,
      )).status,
    ).toBe(403)
    expect(impl.apply).not.toHaveBeenCalled()
  })

  it('404s an unknown path under the same prefix', async () => {
    const impl = api()
    const result = await handleUpdate({ method: 'GET', url: '/dsh-glassbox/api/update/nope', headers: HOST }, impl)
    expect(result.status).toBe(404)
  })
})

describe('version comparison', () => {
  it('orders dotted versions numerically', () => {
    expect(compareVersions('0.10.0', '0.9.9')).toBeGreaterThan(0)
    expect(compareVersions('1.0.0', '1.0.0')).toBe(0)
    expect(isNewer('0.2.7', '0.2.6')).toBe(true)
    expect(isNewer('0.2.6', '0.2.6')).toBe(false)
  })

  it('sorts a prerelease below its release', () => {
    expect(isNewer('0.3.0', '0.3.0-rc.2')).toBe(true)
    expect(isNewer('0.3.0-rc.2', '0.3.0')).toBe(false)
  })
})

describe('profile resolution', () => {
  it('reads the profile out of a real node_modules path', () => {
    expect(profileFromModuleUrl('file:///C:/Users/ed/.dsh/profiles/desktop/node_modules/dsh-glassbox/lib/index.js')).toBe('desktop')
  })

  it('returns undefined for a repository checkout', () => {
    expect(profileFromModuleUrl('file:///D:/DeepSeekHarness/dsh-glassbox/lib/index.js')).toBeUndefined()
  })
})

describe('desktop shell origin', () => {
  const SHELL = { host: '127.0.0.1:54840', origin: 'dsh-app://app' }

  it('accepts the shell page on every read route', async () => {
    const impl = api()
    expect((await handleUpdate({ method: 'GET', url: UPDATE_PATH, headers: SHELL }, impl)).status).toBe(200)
    expect((await handleUpdate({ method: 'GET', url: UPDATE_PROGRESS_PATH, headers: SHELL }, impl)).status).toBe(200)
  })

  it('accepts the shell page on the write route', async () => {
    const impl = api()
    expect((await handleUpdate({ method: 'POST', url: UPDATE_APPLY_PATH, headers: SHELL }, impl)).status).toBe(202)
  })

  it('still refuses a foreign origin that merely mimics the scheme name', async () => {
    const impl = api()
    const hostile = { host: '127.0.0.1:54840', origin: 'https://dsh-app.example.com' }
    expect((await handleUpdate({ method: 'GET', url: UPDATE_PATH, headers: hostile }, impl)).status).toBe(403)
  })

  it('refuses a rebound page: its Origin is its own domain, not the shell', async () => {
    const impl = api()
    // A DNS-rebinding attack arrives with the attacker's Host and Origin. The
    // browser sets Origin itself, so it cannot claim `dsh-app://`.
    const rebound = { host: 'evil.example', origin: 'https://evil.example' }
    expect((await handleUpdate({ method: 'GET', url: UPDATE_PATH, headers: rebound }, impl)).status).toBe(403)
    // No Origin at all, and a non-loopback Host: refused too.
    expect((await handleUpdate({ method: 'GET', url: UPDATE_PATH, headers: { host: 'evil.example' } }, impl)).status).toBe(403)
  })
})

describe('shell-forwarded requests', () => {
  it('still refuses a request that names a foreign Host', async () => {
    const impl = api()
    expect((await handleUpdate({ method: 'GET', url: UPDATE_PATH, headers: { host: 'evil.example' } }, impl)).status).toBe(403)
  })

  it('accepts no Origin with a loopback Host (the proxy shape)', async () => {
    const impl = api()
    const forwarded = { host: '127.0.0.1:50079' }
    expect((await handleUpdate({ method: 'GET', url: UPDATE_PATH, headers: forwarded }, impl)).status).toBe(200)
  })

  it('still refuses a cross-site Origin', async () => {
    const impl = api()
    expect(
      (await handleUpdate({ method: 'GET', url: UPDATE_PATH, headers: { origin: 'https://evil.example' } }, impl)).status,
    ).toBe(403)
  })
})
