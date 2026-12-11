import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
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
  expect(document.body.textContent).toBe('')
  state.draft = '电话 13800138000'
  state.draftRev = 2
  rerender(<RedactBar {...props} />)
  act(() => vi.advanceTimersByTime(250))
  expect(document.body.textContent).toContain('dock.summary')
})

it('expands to item rows with masked preview and checkboxes', () => {
  vi.useFakeTimers()
  const state = {
    draft: '电话 13800138000 key sk-aB3dE5fG7hJ9kL2mN4pQ6rS8',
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
  expect(document.body.textContent).toContain('dock.summary')
  expect(document.body.textContent).toContain('category.phone ×1')
  expect(document.body.textContent).toContain('category.apikey ×1')

  fireEvent.click(screen.getByText('dock.view'))
  expect(getAllByRole('checkbox')).toHaveLength(2)
  const phoneBox = screen.getByLabelText('category.phone 138****8000') as HTMLInputElement
  expect(phoneBox.checked).toBe(true)
  const apikeyBox = screen.getByLabelText('category.apikey sk-a…') as HTMLInputElement
  expect(apikeyBox.checked).toBe(true)
  // The row shows the human label; the tooltip carries the rule id and the
  // reason the rule fired (identity t, so the reason is its locale key).
  expect(screen.getByText('大陆手机号')).toBeTruthy()
  expect(screen.getByTitle('phone.cn · reason.shape')).toBeTruthy()
  expect(screen.getByText('OpenAI 密钥')).toBeTruthy()
  expect(screen.getByTitle('key.openai · reason.prefix')).toBeTruthy()
  // masked previews render, raw values never do
  expect(screen.getByText('138****8000')).toBeTruthy()
  expect(screen.getByText('sk-a…')).toBeTruthy()
  expect(document.body.textContent).not.toContain('13800138000')
  expect(document.body.textContent).not.toContain('sk-aB3dE5fG7hJ9kL2mN4pQ6rS8')

  // the toggle survives a rerender and a settings-driven remount of the rows
  fireEvent.click(apikeyBox)
  expect(apikeyBox.checked).toBe(false)
  rerender(<RedactBar {...props} />)
  expect((screen.getByLabelText('category.apikey sk-a…') as HTMLInputElement).checked).toBe(false)
  act(() => {
    props.store.set({ enabled: true }) // settings change → rows remount with kept selection
  })
  expect((screen.getByLabelText('category.apikey sk-a…') as HTMLInputElement).checked).toBe(false)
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
  expect(document.body.textContent).toContain('dock.summary')

  fireEvent.click(screen.getByText('dock.dismiss'))
  expect(document.body.textContent).toBe('')

  state.draft = '电话 13900139000'
  state.draftRev = 2
  rerender(<RedactBar {...props} />)
  act(() => vi.advanceTimersByTime(250))
  expect(document.body.textContent).toContain('dock.summary')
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
  expect(document.body.textContent).toBe('')

  state.draft = 'x'.repeat(512 * 1024 + 1) + ' 电话 13800138000'
  state.draftRev = 2
  state.phase = 'plain'
  rerender(<RedactBar {...props} />)
  act(() => vi.advanceTimersByTime(250))
  expect(document.body.textContent).not.toContain('dock.summary')
  expect(document.body.textContent).toContain('dock.long')

  fireEvent.click(screen.getByText('dock.scan'))
  expect(document.body.textContent).toContain('dock.summary')
  expect(document.body.textContent).toContain('category.phone ×1')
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
  expect(document.body.textContent).toContain('dock.summary')
  expect(document.body.textContent).toContain('category.phone ×1')

  // paste a huge draft that contains a different sensitive value
  state.draft = 'y'.repeat(512 * 1024 + 1) + ' key sk-aB3dE5fG7hJ9kL2mN4pQ6rS8'
  state.draftRev = 2
  rerender(<RedactBar {...props} />)
  act(() => vi.advanceTimersByTime(250))
  // stale results must be gone; only the manual-scan row shows
  expect(document.body.textContent).not.toContain('dock.summary')
  expect(document.body.textContent).not.toContain('category.phone')
  expect(document.body.textContent).toContain('dock.long')
  expect(document.body.textContent).toContain('dock.scan')

  // the manual scan reflects the large draft, not the previous one
  fireEvent.click(screen.getByText('dock.scan'))
  expect(document.body.textContent).toContain('dock.summary')
  expect(document.body.textContent).toContain('category.apikey ×1')
  expect(document.body.textContent).not.toContain('category.phone')
})
