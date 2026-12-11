import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { createRecordStore, hashSessionId, type RecordStore } from '../../src/client/store/records.ts'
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

interface SetupOptions {
  draft: string
  draftRev?: number
  occurrences?: { occurrenceId: number }[]
  records?: RecordStore
}

/** Mounts the bar over a mutable composer snapshot with deterministic clocks. */
function setup(options: SetupOptions) {
  vi.useFakeTimers()
  const state: TestState = {
    draft: options.draft,
    draftRev: options.draftRev ?? 1,
    occurrences: options.occurrences ?? [],
    phase: 'plain',
  }
  const setDraft = vi.fn((text: string) => {
    state.draft = text
    // The real host routes setDraft through the editor, which bumps the revision.
    state.draftRev += 1
  })
  let seq = 0
  const records =
    options.records ??
    createRecordStore(null, { now: () => 1_700_000_000_000, id: () => `r${++seq}` })
  const clipboard = { writeText: vi.fn(() => Promise.resolve()) }
  const store = createSettingsStore(null)
  const props = {
    sessionId: 's1',
    useInput: ((sel: (s: TestState) => unknown) => sel(state)) as never,
    inputActions: { setDraft },
    t: (key: string) => key,
    store,
    records,
    clipboard,
  }
  const utils = render(<RedactBar {...props} />)
  act(() => {
    vi.advanceTimersByTime(250)
  })
  const sync = (): void => {
    utils.rerender(<RedactBar {...props} />)
  }
  return { ...utils, state, setDraft, records, clipboard, store, sync }
}

it('replaces checked groups, records once, and undoes', () => {
  const { getByText, getByLabelText, setDraft, records } = setup({
    draft: '电话 13800138000 和 key sk-aB3dE5fG7hJ9kL2mN4pQ6rS8',
  })
  fireEvent.click(screen.getByText('dock.view'))
  const keyBox = screen.getByLabelText('category.apikey sk-a…') as HTMLInputElement
  fireEvent.click(keyBox)
  expect(keyBox.checked).toBe(false)

  fireEvent.click(screen.getByText('dock.apply'))
  expect(setDraft).toHaveBeenCalledTimes(1)
  expect(setDraft).toHaveBeenCalledWith('电话 【手机号】 和 key sk-aB3dE5fG7hJ9kL2mN4pQ6rS8')

  const list = records.list(hashSessionId('s1'))
  expect(list).toHaveLength(1)
  expect(list[0]).toMatchObject({ via: 'replace' })
  expect(list[0]!.items).toMatchObject([
    {
      category: 'phone',
      ruleId: 'phone.cn',
      count: 1,
      previews: ['138****8000'],
      placeholder: '【手机号】',
    },
  ])

  expect((screen.getByText('dock.undo') as HTMLButtonElement).disabled).toBe(false)

  fireEvent.click(screen.getByText('dock.undo'))
  expect(setDraft).toHaveBeenCalledTimes(2)
  expect(setDraft).toHaveBeenLastCalledWith('电话 13800138000 和 key sk-aB3dE5fG7hJ9kL2mN4pQ6rS8')
  expect(records.list(hashSessionId('s1'))[0]!.undone).toBe(true)
})

it('keeps remaining hits visible and disables undo after the draft changes', () => {
  const { container, getByText, getByLabelText, queryByText, state, sync } = setup({
    draft: '电话 13800138000 和 key sk-aB3dE5fG7hJ9kL2mN4pQ6rS8',
  })
  fireEvent.click(screen.getByText('dock.view'))
  fireEvent.click(screen.getByLabelText('category.apikey sk-a…'))
  fireEvent.click(screen.getByText('dock.apply'))

  expect(document.body.textContent).toContain('dock.applied')
  expect(document.body.textContent).toContain('dock.remaining')
  // The unselected group stays visible as a masked row, never as a raw value.
  expect(screen.getByText('sk-a…')).toBeTruthy()
  expect(document.body.textContent).not.toContain('sk-aB3dE5fG7hJ9kL2mN4pQ6rS8')

  // A later edit clears the applied summary and hands detection back (design §6.1.4).
  state.draft = '电话 【手机号】 和 key sk-aB3dE5fG7hJ9kL2mN4pQ6rS8 继续'
  state.draftRev = 3
  sync()

  expect(document.body.textContent).not.toContain('dock.applied')
  expect(document.body.textContent).not.toContain('dock.remaining')
  expect(document.body.textContent).toContain('dock.undoUnavailable')
  expect(screen.queryByText('dock.undo')).toBeNull()
  // The debounced rescan reflects the edited draft: the key is still there.
  act(() => {
    vi.advanceTimersByTime(250)
  })
  expect(document.body.textContent).toContain('category.apikey ×1')
})

it('does not call setDraft with @ references; copies instead', async () => {
  const { container, getByText, setDraft, records, clipboard } = setup({
    draft: '电话 13800138000',
    occurrences: [{ occurrenceId: 7 }],
  })
  expect(document.body.textContent).toContain('dock.chipsHint')

  fireEvent.click(screen.getByText('dock.copy'))
  await act(async () => {
    await Promise.resolve()
  })
  expect(setDraft).not.toHaveBeenCalled()
  expect(clipboard.writeText).toHaveBeenCalledWith('电话 【手机号】')
  expect(document.body.textContent).toContain('dock.copied')
  expect(document.body.textContent).not.toContain('dock.undo')

  const list = records.list(hashSessionId('s1'))
  expect(list).toHaveLength(1)
  expect(list[0]!.via).toBe('copy')
  expect(list[0]!.items[0]!.category).toBe('phone')
})

it('reports clipboard failure and records nothing', async () => {
  const { container, getByText, records, clipboard } = setup({
    draft: '电话 13800138000',
    occurrences: [{ occurrenceId: 7 }],
  })
  clipboard.writeText.mockRejectedValueOnce(new Error('denied'))

  fireEvent.click(screen.getByText('dock.copy'))
  await act(async () => {
    await Promise.resolve()
  })

  expect(document.body.textContent).toContain('dock.copyUnavailable')
  expect(document.body.textContent).not.toContain('dock.copied')
  expect(records.list(hashSessionId('s1'))).toHaveLength(0)
})

it('refuses a stale replacement when draftRev changed between scan and click', () => {
  const { container, getByText, setDraft, records, state, sync } = setup({
    draft: '电话 13800138000',
  })

  state.draft = '电话 13900139000'
  state.draftRev = 2
  sync()

  fireEvent.click(screen.getByText('dock.applyOne'))
  expect(setDraft).not.toHaveBeenCalled()
  expect(records.list(hashSessionId('s1'))).toHaveLength(0)
  expect(document.body.textContent).toContain('dock.stale')
  // The click rescan reflects the new draft, not the stale hits.
  expect(document.body.textContent).toContain('category.phone ×1')
  fireEvent.click(screen.getByText('dock.view'))
  expect(document.body.textContent).toContain('139****9000')
  expect(document.body.textContent).not.toContain('138****8000')
})

it('flattens quotes but preserves their text', () => {
  const { getByText, setDraft } = setup({ draft: '> 引用消息：请回电 13800138000\n收到' })

  fireEvent.click(screen.getByText('dock.applyOne'))
  expect(setDraft).toHaveBeenCalledTimes(1)
  expect(setDraft).toHaveBeenCalledWith('> 引用消息：请回电 【手机号】\n收到')
})
