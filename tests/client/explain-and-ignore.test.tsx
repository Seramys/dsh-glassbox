import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { createSettingsStore } from '../../src/client/store/settings.ts'
import { RedactBar } from '../../src/client/ui/RedactBar.tsx'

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

/** Mounts the bar over a mutable composer snapshot and runs the first scan. */
function setup(draft: string) {
  vi.useFakeTimers()
  const state: TestState = { draft, draftRev: 1, occurrences: [], phase: 'plain' }
  const setDraft = vi.fn((text: string) => {
    state.draft = text
    state.draftRev += 1
  })
  const props = {
    sessionId: 's1',
    useInput: ((sel: (s: TestState) => unknown) => sel(state)) as never,
    inputActions: { setDraft },
    t: (key: string) => key,
    store: createSettingsStore(null),
  }
  const utils = render(<RedactBar {...props} />)
  act(() => {
    vi.advanceTimersByTime(250)
  })
  const sync = (): void => {
    utils.rerender(<RedactBar {...props} />)
  }
  return { ...utils, state, sync }
}

it('explains why each rule fired in the row tooltip', () => {
  setup('电话 13800138000 身份证 11010519491231002X')
  fireEvent.click(screen.getByText('dock.view'))

  // A checksum rule says so; a shape rule says so. The reason is the locale
  // key under the identity translator.
  expect(screen.getByTitle('phone.cn · reason.shape')).toBeTruthy()
  expect(screen.getByTitle('id.cn18 · reason.checksum')).toBeTruthy()
})

it('hides one item for the session without touching the others', () => {
  const { state, sync } = setup('电话 13800138000 和 key sk-aB3dE5fG7hJ9kL2mN4pQ6rS8')
  fireEvent.click(screen.getByText('dock.view'))
  expect(screen.getAllByRole('checkbox')).toHaveLength(2)

  // Ignore the phone item only.
  const ignoreButtons = screen.getAllByRole('button', { name: /dock\.ignoreItem/ })
  fireEvent.click(ignoreButtons[0]!)

  // The phone row is gone; the key row stays.
  expect(screen.getAllByRole('checkbox')).toHaveLength(1)
  expect(document.body.textContent).toContain('category.apikey ×1')
  expect(document.body.textContent).not.toContain('category.phone ×1')

  // A rescan (the draft changes) must not bring it back: the ignore is keyed
  // on rule + value, not on this particular scan.
  state.draft = '电话 13800138000 和 key sk-aB3dE5fG7hJ9kL2mN4pQ6rS8 补充'
  state.draftRev = 2
  sync()
  act(() => {
    vi.advanceTimersByTime(250)
  })
  expect(document.body.textContent).not.toContain('category.phone ×1')
  expect(document.body.textContent).toContain('category.apikey ×1')
})

it('keeps a different value of an ignored rule visible', () => {
  const { state, sync } = setup('电话 13800138000')
  fireEvent.click(screen.getByText('dock.view'))
  fireEvent.click(screen.getAllByRole('button', { name: /dock\.ignoreItem/ })[0]!)

  state.draft = '电话 13900139000'
  state.draftRev = 2
  sync()
  act(() => {
    vi.advanceTimersByTime(250)
  })
  // Different value, same rule: reported again.
  expect(document.body.textContent).toContain('category.phone ×1')
})
