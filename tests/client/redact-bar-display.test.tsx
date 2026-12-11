import { act, cleanup, fireEvent, render } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { createSettingsStore } from '../../src/client/store/settings.ts'
import { RedactBar } from '../../src/client/ui/RedactBar.tsx'

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

it('renders nothing without hits and a summary with hits after debounce', () => {
  vi.useFakeTimers()
  const state = { draft: 'hello', draftRev: 1, occurrences: [], phase: 'plain' }
  const props = {
    sessionId: 's1',
    useInput: ((sel: (s: typeof state) => unknown) => sel(state)) as never,
    inputActions: { setDraft: vi.fn() },
    t: (k: string) => k,
    store: createSettingsStore(null),
  }
  const { container, rerender } = render(<RedactBar {...props} />)
  expect(container.textContent).toBe('')
  state.draft = '电话 13800138000'
  state.draftRev = 2
  rerender(<RedactBar {...props} />)
  act(() => vi.advanceTimersByTime(250))
  expect(container.textContent).toContain('dock.summary')
})

it('expands to item rows with masked preview and checkboxes', () => {
  vi.useFakeTimers()
  const state = {
    draft: '电话 13800138000 key sk-abcdefghijklmnopqrstuvwx',
    draftRev: 1,
    occurrences: [],
    phase: 'plain',
  }
  const props = {
    sessionId: 's1',
    useInput: ((sel: (s: typeof state) => unknown) => sel(state)) as never,
    inputActions: { setDraft: vi.fn() },
    t: (k: string) => k,
    store: createSettingsStore(null),
  }
  const { container, rerender, getByLabelText, getByText, getAllByRole } = render(
    <RedactBar {...props} />,
  )
  act(() => vi.advanceTimersByTime(250))
  expect(container.textContent).toContain('dock.summary')
  expect(container.textContent).toContain('category.phone ×1')
  expect(container.textContent).toContain('category.apikey ×1')

  fireEvent.click(getByText('dock.view'))
  expect(getAllByRole('checkbox')).toHaveLength(2)
  const phoneBox = getByLabelText('category.phone 138****8000') as HTMLInputElement
  expect(phoneBox.checked).toBe(true)
  const apikeyBox = getByLabelText('category.apikey sk-a…') as HTMLInputElement
  expect(apikeyBox.checked).toBe(true)
  expect(getByText('phone.cn')).toBeTruthy()
  expect(getByText('key.openai')).toBeTruthy()
  // masked previews render, raw values never do
  expect(getByText('138****8000')).toBeTruthy()
  expect(getByText('sk-a…')).toBeTruthy()
  expect(container.textContent).not.toContain('13800138000')
  expect(container.textContent).not.toContain('sk-abcdefghijklmnopqrstuvwx')

  // the toggle survives a rerender and a settings-driven remount of the rows
  fireEvent.click(apikeyBox)
  expect(apikeyBox.checked).toBe(false)
  rerender(<RedactBar {...props} />)
  expect((getByLabelText('category.apikey sk-a…') as HTMLInputElement).checked).toBe(false)
  act(() => {
    props.store.set({ enabled: true }) // settings change → rows remount with kept selection
  })
  expect((getByLabelText('category.apikey sk-a…') as HTMLInputElement).checked).toBe(false)
})

it('dismisses until the draft changes', () => {
  vi.useFakeTimers()
  const state = { draft: '电话 13800138000', draftRev: 1, occurrences: [], phase: 'plain' }
  const props = {
    sessionId: 's1',
    useInput: ((sel: (s: typeof state) => unknown) => sel(state)) as never,
    inputActions: { setDraft: vi.fn() },
    t: (k: string) => k,
    store: createSettingsStore(null),
  }
  const { container, rerender, getByText } = render(<RedactBar {...props} />)
  act(() => vi.advanceTimersByTime(250))
  expect(container.textContent).toContain('dock.summary')

  fireEvent.click(getByText('dock.dismiss'))
  expect(container.textContent).toBe('')

  state.draft = '电话 13900139000'
  state.draftRev = 2
  rerender(<RedactBar {...props} />)
  act(() => vi.advanceTimersByTime(250))
  expect(container.textContent).toContain('dock.summary')
})

it('skips scanning while sending and offers manual scan for >512KB drafts', () => {
  vi.useFakeTimers()
  const state = { draft: '电话 13800138000', draftRev: 1, occurrences: [], phase: 'sending' }
  const props = {
    sessionId: 's1',
    useInput: ((sel: (s: typeof state) => unknown) => sel(state)) as never,
    inputActions: { setDraft: vi.fn() },
    t: (k: string) => k,
    store: createSettingsStore(null),
  }
  const { container, rerender, getByText } = render(<RedactBar {...props} />)
  act(() => vi.advanceTimersByTime(250))
  expect(container.textContent).toBe('')

  state.draft = 'x'.repeat(512 * 1024 + 1) + ' 电话 13800138000'
  state.draftRev = 2
  state.phase = 'plain'
  rerender(<RedactBar {...props} />)
  act(() => vi.advanceTimersByTime(250))
  expect(container.textContent).not.toContain('dock.summary')
  expect(container.textContent).toContain('dock.long')

  fireEvent.click(getByText('dock.scan'))
  expect(container.textContent).toContain('dock.summary')
  expect(container.textContent).toContain('category.phone ×1')
})

it('replaces scanned small-draft results with the manual-scan row for a pasted >512KB draft', () => {
  vi.useFakeTimers()
  const state = { draft: '电话 13800138000', draftRev: 1, occurrences: [], phase: 'plain' }
  const props = {
    sessionId: 's1',
    useInput: ((sel: (s: typeof state) => unknown) => sel(state)) as never,
    inputActions: { setDraft: vi.fn() },
    t: (k: string) => k,
    store: createSettingsStore(null),
  }
  const { container, rerender, getByText } = render(<RedactBar {...props} />)
  act(() => vi.advanceTimersByTime(250))
  expect(container.textContent).toContain('dock.summary')
  expect(container.textContent).toContain('category.phone ×1')

  // paste a huge draft that contains a different sensitive value
  state.draft = 'y'.repeat(512 * 1024 + 1) + ' key sk-abcdefghijklmnopqrstuvwx'
  state.draftRev = 2
  rerender(<RedactBar {...props} />)
  act(() => vi.advanceTimersByTime(250))
  // stale results must be gone; only the manual-scan row shows
  expect(container.textContent).not.toContain('dock.summary')
  expect(container.textContent).not.toContain('category.phone')
  expect(container.textContent).toContain('dock.long')
  expect(container.textContent).toContain('dock.scan')

  // the manual scan reflects the large draft, not the previous one
  fireEvent.click(getByText('dock.scan'))
  expect(container.textContent).toContain('dock.summary')
  expect(container.textContent).toContain('category.apikey ×1')
  expect(container.textContent).not.toContain('category.phone')
})
