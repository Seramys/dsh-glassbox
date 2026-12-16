import { act, cleanup, renderHook, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useUpdateController } from '../../src/client/ui/useUpdateController.ts'

const t = (key: string): string => key

/** Answers the host's four update endpoints from one mutable state. */
interface ProgressState {
  running: boolean
  stage: string
  percent: number
  message: string
  result?: { ok: boolean; message: string; restart?: boolean }
}

function mockHost(state: { latest: string; current: string; progress: ProgressState }) {
  vi.stubGlobal('fetch', vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input)
    const json = (body: unknown): Response =>
      new Response(JSON.stringify(body), { status: 200, headers: { 'content-type': 'application/json' } })
    if (url.includes('/api/update/apply')) {
      // The test owns the progress: it sets the terminal state before calling
      // run(), so the first poll already answers "finished".
      return json({ started: true })
    }
    if (url.includes('/api/update/progress')) return json(state.progress)
    return json({
      current: state.current,
      latest: state.latest,
      hasUpdate: state.latest !== state.current,
      checkedAt: new Date().toISOString(),
      installKind: 'npm',
    })
  }))
}

beforeEach(() => {
  localStorage.clear()
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

describe('useUpdateController', () => {
  it('offers the update only while a newer version exists', async () => {
    mockHost({ latest: '9.9.9', current: '1.0.0', progress: { running: false, stage: 'idle', percent: 0, message: '' } })
    const { result } = renderHook(() => useUpdateController(t))
    await waitFor(() => expect(result.current.info).not.toBeNull())
    expect(result.current.info?.latest).toBe('9.9.9')
  })

  it('stays silent when the running version is current', async () => {
    mockHost({ latest: '1.0.0', current: '1.0.0', progress: { running: false, stage: 'idle', percent: 0, message: '' } })
    const { result } = renderHook(() => useUpdateController(t))
    await waitFor(() => expect(result.current.current).toBe('1.0.0'))
    expect(result.current.info).toBeNull()
  })

  it('drops the button the moment an install succeeds and remembers the version', async () => {
    const state: { latest: string; current: string; progress: ProgressState } = {
      latest: '9.9.9',
      current: '1.0.0',
      progress: { running: false, stage: 'idle', percent: 0, message: '' },
    }
    mockHost(state)
    const { result } = renderHook(() => useUpdateController(t))
    await waitFor(() => expect(result.current.info).not.toBeNull())

    // The host finishes: the last progress carries the result.
    state.progress = {
      running: false,
      stage: 'restart',
      percent: 100,
      message: 'done',
      result: { ok: true, message: 'updated', restart: true },
    }
    await act(async () => {
      await result.current.run()
    })

    expect(result.current.info).toBeNull()
    expect(result.current.phase).toBe('restarting')
    expect(result.current.progress?.percent).toBe(100)
    expect(localStorage.getItem('dshgb.updatedTo.v1')).toBe('9.9.9')
  })

  it('does not offer the same version again after a reload', async () => {
    // Simulate a page that installed 9.9.9 before reloading: the running bundle
    // still reports the old version, so the check would say hasUpdate.
    localStorage.setItem('dshgb.updatedTo.v1', '9.9.9')
    mockHost({ latest: '9.9.9', current: '1.0.0', progress: { running: false, stage: 'idle', percent: 0, message: '' } })
    const { result } = renderHook(() => useUpdateController(t))
    await waitFor(() => expect(result.current.current).toBe('1.0.0'))
    expect(result.current.info).toBeNull()
  })

  it('offers a genuinely newer version even after an update', async () => {
    localStorage.setItem('dshgb.updatedTo.v1', '9.9.9')
    mockHost({ latest: '10.0.0', current: '1.0.0', progress: { running: false, stage: 'idle', percent: 0, message: '' } })
    const { result } = renderHook(() => useUpdateController(t))
    await waitFor(() => expect(result.current.info?.latest).toBe('10.0.0'))
  })

  it('keeps the button for a retry when the install fails', async () => {
    const state: { latest: string; current: string; progress: ProgressState } = {
      latest: '9.9.9',
      current: '1.0.0',
      progress: { running: false, stage: 'idle', percent: 0, message: '' },
    }
    mockHost(state)
    const { result } = renderHook(() => useUpdateController(t))
    await waitFor(() => expect(result.current.info).not.toBeNull())

    state.progress = {
      running: false,
      stage: 'failed',
      percent: 80,
      message: 'boom',
      result: { ok: false, message: 'boom' },
    }
    await act(async () => {
      await result.current.run()
    })

    expect(result.current.phase).toBe('idle')
    expect(result.current.info?.latest).toBe('9.9.9')
    expect(result.current.message).toBe('boom')
  })
})
