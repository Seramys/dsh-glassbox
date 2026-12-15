import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { createElement, type ComponentType } from 'react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { apply } from '../../src/client/index.ts'

/**
 * Integration test for the REAL records facade built inside `apply(ctx)`:
 * a redaction through the dock writes a persisted record, and the settings
 * section's clear button reports the facade's own count (not a fake store's).
 */

interface Registration {
  options: Record<string, unknown>
  component: ComponentType
}

let entries: Registration[] = []

function registerPlugin(): (name: string) => Registration {
  entries = []
  const ctx = {
    slots: {
      inject: (_name: string, cb: () => () => void) => cb(),
      register(options: Record<string, unknown>, component: ComponentType) {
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
  localStorage.clear()
  vi.useFakeTimers()
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  vi.useRealTimers()
  localStorage.clear()
})

it('clears records through the real facade and reports its count', () => {
  const find = registerPlugin()
  const Dock = find('conversation.input.dock').component
  const Page = find('main').component

  const state = { draft: '电话 13800138001', draftRev: 1, occurrences: [], phase: 'plain' }
  const setDraft = vi.fn((text: string) => {
    state.draft = text
    state.draftRev += 1
  })
  const dock = render(createElement(Dock as ComponentType<Record<string, unknown>>, {
    sessionId: 'session-1',
    useInput: ((sel: (s: typeof state) => unknown) => sel(state)) as never,
    inputActions: { setDraft },
  }))
  act(() => {
    vi.advanceTimersByTime(250)
  })
  fireEvent.click(screen.getByText('dock.applyOne'))
  expect(setDraft).toHaveBeenCalledTimes(1)

  render(createElement(Page, {}))
  fireEvent.click(screen.getByRole('tab', { name: /page.tab.settings/ }))
  fireEvent.click(screen.getByLabelText('settings.clearRecords'))
  fireEvent.click(screen.getByLabelText('settings.clearConfirm'))
  expect(screen.getByText('settings.cleared (1)')).toBeTruthy()
})
