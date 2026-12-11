import { act, cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { createSettingsStore } from '../../src/client/store/settings.ts'
import { ShieldBadge } from '../../src/client/ui/ShieldBadge.tsx'

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

interface TestState {
  draft: string
  draftRev: number
  occurrences: { occurrenceId: number }[]
  phase: string
}

/** Mounts the badge over a composer snapshot and lets its debounce fire. */
function setup(draft: string, phase = 'plain') {
  vi.useFakeTimers()
  const state: TestState = { draft, draftRev: 1, occurrences: [], phase }
  const store = createSettingsStore(null)
  const props = {
    sessionId: 's1',
    useInput: ((sel: (s: TestState) => unknown) => sel(state)) as never,
    inputActions: { setDraft: vi.fn() },
    t: (key: string) => key,
    store,
  }
  const utils = render(<ShieldBadge {...props} />)
  act(() => {
    vi.advanceTimersByTime(250)
  })
  /** Re-render with the (mutated) snapshot and let the debounce fire. */
  const sync = (): void => {
    utils.rerender(<ShieldBadge {...props} />)
    act(() => {
      vi.advanceTimersByTime(250)
    })
  }
  return { ...utils, state, store, props, sync }
}

it('renders nothing for an empty draft or while sending', () => {
  const { container } = setup('')
  expect(container.textContent).toBe('')
  cleanup()
  const sending = setup('电话 13800138000', 'sending')
  expect(sending.container.textContent).toBe('')
})

it('shows a quiet shield when the draft is clean', () => {
  const { container } = setup('今天天气不错，下午三点开会')
  const badge = container.querySelector('.dshgb-badge') as HTMLElement
  expect(badge).not.toBeNull()
  expect(badge.getAttribute('data-risky')).toBeNull()
  expect(badge.getAttribute('aria-label')).toBe('badge.clean')
})

it('counts the outstanding items beside the send button', () => {
  const { container } = setup('电话 13800138000 和 key sk-aB3dE5fG7hJ9kL2mN4pQ6rS8')
  const badge = container.querySelector('.dshgb-badge') as HTMLElement
  expect(badge.getAttribute('data-risky')).toBe('true')
  expect(badge.getAttribute('aria-label')).toBe('badge.outstanding')
  expect(container.querySelector('.dshgb-badge-count')?.textContent).toBe('2')
})

it('does not count hints that are not pre-checked', () => {
  // A private IPv4 is a low-confidence hint: it is never "outstanding work".
  const { container } = setup('内网地址 192.168.1.10')
  const badge = container.querySelector('.dshgb-badge') as HTMLElement
  expect(badge.getAttribute('data-risky')).toBeNull()
})

it('updates when the draft changes', () => {
  const { container, state, sync } = setup('电话 13800138000')
  expect(container.querySelector('.dshgb-badge-count')?.textContent).toBe('1')

  state.draft = '没有敏感信息了'
  state.draftRev = 2
  sync()

  const badge = container.querySelector('.dshgb-badge') as HTMLElement
  expect(badge.getAttribute('data-risky')).toBeNull()
  expect(badge.getAttribute('aria-label')).toBe('badge.clean')
})

it('renders nothing when the plugin is disabled', () => {
  const { container, store, sync } = setup('电话 13800138000')
  expect(container.querySelector('.dshgb-badge')).not.toBeNull()

  act(() => {
    store.set({ enabled: false })
  })
  sync()

  expect(container.querySelector('.dshgb-badge')).toBeNull()
})
