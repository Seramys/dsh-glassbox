import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { createReceiptStore } from '../../src/client/store/receipts.ts'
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

function setup(draft: string) {
  vi.useFakeTimers()
  const state: TestState = { draft, draftRev: 1, occurrences: [], phase: 'plain' }
  const receipts = createReceiptStore()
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
    receipts,
  }
  const utils = render(<RedactBar {...props} />)
  act(() => {
    vi.advanceTimersByTime(250)
  })
  return { ...utils, state, receipts, props }
}

it('records one masked receipt per redaction action', () => {
  const { receipts, getByText } = setup('电话 13800138000 和 key sk-aB3dE5fG7hJ9kL2mN4pQ6rS8')
  fireEvent.click(getByText('dock.applyOne'))

  const list = receipts.list('s1')
  expect(list).toHaveLength(1)
  const items = list[0]!.items
  expect(items).toHaveLength(2)
  // Masked before-value and the placeholder the model received.
  expect(items[0]).toMatchObject({ category: 'phone', masked: '138****8000', placeholder: '【手机号】' })
  expect(items[1]).toMatchObject({ category: 'apikey', masked: 'sk-a…', placeholder: '【API Key】' })
  // No raw value anywhere in the receipt.
  expect(JSON.stringify(list)).not.toContain('13800138000')
  expect(JSON.stringify(list)).not.toContain('sk-aB3dE5fG7hJ9kL2mN4pQ6rS8')
})

it('shows the receipt card behind the view link', () => {
  const { getByText } = setup('电话 13800138000')
  fireEvent.click(getByText('dock.applyOne'))

  // The receipt affordance appears only after an action.
  expect(getByText('receipt.view')).toBeTruthy()
  fireEvent.click(getByText('receipt.view'))

  // The bar is portalled to <body>, so the card is not inside the render root.
  const card = document.body.querySelector('.dshgb-receipt')
  expect(card).not.toBeNull()
  expect(card!.textContent).toContain('138****8000')
  expect(card!.textContent).toContain('【手机号】')
  expect(card!.textContent).toContain('receipt.note')
})

it('caps receipts per session', () => {
  const receipts = createReceiptStore()
  const item = { category: 'phone' as const, masked: '138****8000', placeholder: '【手机号】' }
  for (let i = 0; i < 60; i += 1) receipts.append('s1', [item])
  expect(receipts.list('s1')).toHaveLength(50)
  // Another session is unaffected.
  expect(receipts.list('s2')).toHaveLength(0)
})

it('records nothing for an empty item list', () => {
  const receipts = createReceiptStore()
  expect(receipts.append('s1', [])).toBeNull()
  expect(receipts.count('s1')).toBe(0)
})
