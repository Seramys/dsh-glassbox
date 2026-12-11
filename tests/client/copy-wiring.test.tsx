import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { createElement, type ComponentType } from 'react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { apply } from '../../src/client/index.ts'

/**
 * Production-wiring test for the copy-only fallback: the dock is registered by
 * the real `apply(ctx)` and receives the host's `navigator.clipboard`; a draft
 * with file references must write the redacted text through it (the component
 * unit test injects a fake clipboard and would not catch a missing wire).
 */

interface Registration {
  options: Record<string, unknown>
  component: ComponentType<Record<string, unknown>>
}

let entries: Registration[] = []

function registerPlugin(): (name: string) => Registration {
  entries = []
  const ctx = {
    slots: {
      inject: (_name: string, cb: () => () => void) => cb(),
      register(options: Record<string, unknown>, component: ComponentType<Record<string, unknown>>) {
        entries.push({ options, component })
        return () => {}
      },
    },
    locale: undefined,
    effect: (fn: () => (() => void) | void) => fn(),
  }
  apply(ctx as never)
  return (name) => {
    const entry = entries.find((candidate) => candidate.options.name === name)
    if (entry === undefined) throw new Error(`missing registration: ${name}`)
    return entry
  }
}

beforeEach(() => {
  entries = []
  localStorage.clear()
  vi.useFakeTimers()
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  vi.useRealTimers()
  localStorage.clear()
  delete (navigator as unknown as { clipboard?: unknown }).clipboard
})

it('copies through the host clipboard when the draft has file references', async () => {
  const writeText = vi.fn(() => Promise.resolve())
  Object.defineProperty(navigator, 'clipboard', {
    value: { writeText },
    configurable: true,
  })

  const Dock = registerPlugin()('conversation.input.dock').component
  const state = {
    draft: '电话 13800138000',
    draftRev: 1,
    occurrences: [{ occurrenceId: 1 }],
    phase: 'plain',
  }
  const setDraft = vi.fn()
  const utils = render(createElement(Dock, {
    sessionId: 'session-1',
    useInput: ((sel: (s: typeof state) => unknown) => sel(state)) as never,
    inputActions: { setDraft },
  }))
  act(() => {
    vi.advanceTimersByTime(250)
  })

  fireEvent.click(screen.getByText('dock.copy'))
  await act(async () => {
    await Promise.resolve()
  })

  expect(setDraft).not.toHaveBeenCalled()
  expect(writeText).toHaveBeenCalledWith('电话 【手机号】')
  expect(document.body.textContent).toContain('dock.copied')
})
