import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { createElement } from 'react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { apply } from '../../src/client/index.ts'
import { RECORDS_KEY } from '../../src/client/store/records.ts'

/**
 * Privacy sentinel test: drives the REAL `apply(ctx)` wiring (not the component
 * directly) with a fake slots host, then renders the captured dock component
 * and clicks "redact all". It proves the raw matched value never escapes to
 * localStorage, the console, or the DOM — only the masked preview may appear.
 */

interface Snapshot {
  draft: string
  draftRev: number
  occurrences: { occurrenceId: number }[]
  phase: string
}

interface Registration {
  name: string
  options: Record<string, unknown>
  component: unknown
}

const SENTINEL = '13800138001'
const MASKED = '138****8001'

/** Enumerates every localStorage entry into a plain object for safe serializing. */
function localStorageSnapshot(): Record<string, string> {
  const out: Record<string, string> = {}
  for (let i = 0; i < localStorage.length; i += 1) {
    const key = localStorage.key(i)
    if (key === null) continue
    out[key] = localStorage.getItem(key) ?? ''
  }
  return out
}

/** Stringifies anything a console call might receive without throwing. */
function serializeArgs(args: readonly unknown[]): string {
  return args
    .map((arg) => {
      if (typeof arg === 'string') return arg
      try {
        return JSON.stringify(arg)
      } catch {
        return String(arg)
      }
    })
    .join(' ')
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

it('never persists or logs the raw matched value', () => {
  // --- Fake slots host that drives the plugin's real registration wiring. ---
  const registrations: Registration[] = []
  const disposers: Array<() => void> = []
  const slots = {
    inject: vi.fn((_name: string, cb: () => () => void) => {
      const dispose = cb()
      disposers.push(dispose)
      return dispose
    }),
    register: vi.fn((options: Record<string, unknown>, component: unknown) => {
      registrations.push({ name: String(options.name), options, component })
      const dispose = () => {}
      disposers.push(dispose)
      return dispose
    }),
  }
  // Identity translator: the fake ctx intentionally omits `locale`.
  const ctx = {
    slots,
    locale: undefined,
    effect: vi.fn((fn: () => (() => void) | void) => {
      const dispose = fn()
      if (typeof dispose === 'function') disposers.push(dispose)
    }),
  }

  // Spy every console channel BEFORE the wiring runs.
  const consoleSpies = [
    vi.spyOn(console, 'log').mockImplementation(() => {}),
    vi.spyOn(console, 'warn').mockImplementation(() => {}),
    vi.spyOn(console, 'error').mockImplementation(() => {}),
    vi.spyOn(console, 'info').mockImplementation(() => {}),
  ]

  // --- Run the REAL apply(ctx). ---
  act(() => {
    apply(ctx as never)
  })

  // The plugin declares slots+locale and registers the dock once.
  expect(slots.inject).toHaveBeenCalledWith('conversation.input.dock', expect.any(Function))
  const dock = registrations.find((r) => r.name === 'conversation.input.dock')
  expect(dock).toBeDefined()
  // The registered dock component must be a component function, not an element.
  expect(typeof dock!.component).toBe('function')

  // --- Render the captured dock component with a live composer snapshot. ---
  const state: Snapshot = {
    draft: `电话 ${SENTINEL}`,
    draftRev: 1,
    occurrences: [],
    phase: 'plain',
  }
  const setDraft = vi.fn((text: string) => {
    state.draft = text
    state.draftRev += 1
  })
  const props = {
    sessionId: 'session-1',
    useInput: ((sel: (s: Snapshot) => unknown) => sel(state)) as never,
    inputActions: { setDraft },
  }

  const Dock = dock!.component as (p: typeof props) => JSX.Element
  const utils = render(createElement(Dock, props))

  // Debounced scan (250ms) runs inside the component's effect.
  act(() => {
    vi.advanceTimersByTime(250)
  })

  // Expand to expose the per-item rows: only the masked preview may render.
  fireEvent.click(screen.getByText('dock.view'))
  expect(document.body.textContent).toContain(MASKED)
  expect(document.body.textContent).not.toContain(SENTINEL)

  // Click "redact all" in the summary row.
  fireEvent.click(screen.getByText('dock.applyOne'))

  // --- 1) The draft handed back to the composer is masked, never raw. ---
  expect(setDraft).toHaveBeenCalledTimes(1)
  const capturedDraft = setDraft.mock.calls[0]![0] as string
  expect(capturedDraft).toContain('【手机号】')
  expect(capturedDraft).not.toContain(SENTINEL)
  // The phone was actually detected + replaced (not a no-op).
  expect(capturedDraft).toBe('电话 【手机号】')

  // --- 2) localStorage never holds the raw value. ---
  const stored = localStorageSnapshot()
  const serialized = JSON.stringify(stored)
  expect(serialized).not.toContain(SENTINEL)
  // No raw fragment of the phone longer than the 7 visible masked characters.
  for (let i = 0; i + 8 <= SENTINEL.length; i += 1) {
    expect(serialized).not.toContain(SENTINEL.slice(i, i + 8))
  }
  // The persisted record carries only the masked preview + placeholder.
  const rawRecords = stored[RECORDS_KEY]
  expect(rawRecords).toBeDefined()
  const records = JSON.parse(rawRecords!) as Array<{
    items: Array<{ previews: string[]; placeholder: string }>
  }>
  expect(records.length).toBeGreaterThan(0)
  const items = records.flatMap((r) => r.items)
  expect(items.length).toBeGreaterThan(0)
  for (const item of items) {
    expect(item.placeholder).toBe('【手机号】')
    for (const preview of item.previews) {
      expect(preview).toBe(MASKED)
      expect(preview).not.toBe(SENTINEL)
    }
  }
  // The masked preview is persisted (proves the record path actually ran).
  expect(serialized).toContain(MASKED)

  // --- 3) No console channel ever received the raw value. ---
  for (const spy of consoleSpies) {
    for (const call of spy.mock.calls) {
      expect(serializeArgs(call)).not.toContain(SENTINEL)
    }
  }

  // --- 4) The rendered DOM never contains the full sentinel. ---
  // (The masked preview was already asserted above, while the item row was
  // shown; after the single group is redacted its row is gone, but the raw
  // value must never appear at any point.)
  expect(document.body.textContent).not.toContain(SENTINEL)
})
