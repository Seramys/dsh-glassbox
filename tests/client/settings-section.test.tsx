import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { createRecordStore } from '../../src/client/store/records.ts'
import { createSettingsStore } from '../../src/client/store/settings.ts'
import { SettingsSection } from '../../src/client/ui/SettingsSection.tsx'

afterEach(cleanup)

const t = (key: string): string => key

const CATEGORIES = ['phone', 'idcard', 'bankcard', 'crypto', 'email', 'network', 'identity', 'apikey', 'secret', 'pem', 'dsn', 'suspicious']

it('renders eight category switches and stores a category toggle', () => {
  const store = createSettingsStore(null)
  render(<SettingsSection t={t} store={store} />)
  for (const cat of CATEGORIES) {
    expect(screen.getByLabelText(`category.${cat}`)).toBeTruthy()
  }
  fireEvent.click(screen.getByLabelText('category.phone'))
  expect(store.get().categories.phone).toBe(false)
})

it('toggles the master switch', () => {
  const store = createSettingsStore(null)
  render(<SettingsSection t={t} store={store} />)
  fireEvent.click(screen.getByLabelText('settings.enabled'))
  expect(store.get().enabled).toBe(false)
})

it('stores style, numbering, high-entropy and record mode choices', () => {
  const store = createSettingsStore(null)
  render(<SettingsSection t={t} store={store} />)

  fireEvent.click(screen.getByLabelText('settings.styleMask'))
  expect(store.get().style).toBe('mask')
  fireEvent.click(screen.getByLabelText('settings.styleTag'))
  expect(store.get().style).toBe('placeholder')

  fireEvent.click(screen.getByLabelText('settings.numberPlaceholders'))
  expect(store.get().numberPlaceholders).toBe(false)

  // The dropdown is drawn by the plugin (a native select's popup cannot be
  // styled), so the test opens it and clicks the option.
  fireEvent.click(screen.getByLabelText('settings.highEntropy'))
  fireEvent.click(screen.getByRole('option', { name: 'settings.highEntropyCheck' }))
  expect(store.get().highEntropy).toBe('check')

  fireEvent.click(screen.getByLabelText('settings.records'))
  fireEvent.click(screen.getByRole('option', { name: 'settings.recordsSession' }))
  expect(store.get().records).toBe('session')
})

it('clears records only on the second click and reports the count', () => {
  const base = createRecordStore(null, { now: () => 1, id: () => 'r' })
  const session = 'hashed-session'
  base.append({ session, via: 'replace', items: [] })
  base.append({ session, via: 'replace', items: [] })
  const clear = vi.fn(() => base.clear())
  const records = { ...base, clear, count: () => base.list(session).length }
  const store = createSettingsStore(null)

  render(<SettingsSection t={t} store={store} records={records} />)

  fireEvent.click(screen.getByLabelText('settings.clearRecords'))
  expect(clear).not.toHaveBeenCalled()
  expect(screen.getByLabelText('settings.clearConfirm')).toBeTruthy()

  fireEvent.click(screen.getByLabelText('settings.clearConfirm'))
  expect(clear).toHaveBeenCalledTimes(1)
  expect(screen.getByText('settings.cleared (2)')).toBeTruthy()
  expect(screen.getByLabelText('settings.clearRecords')).toBeTruthy()
})

it('exposes translated accessible names', () => {
  const dict: Record<string, string> = {
    'category.phone': '手机号',
    'settings.enabled': '启用提示条',
  }
  const mapped = (key: string): string => dict[key] ?? key

  render(<SettingsSection t={mapped} store={createSettingsStore(null)} />)

  expect(screen.getByLabelText('手机号')).toBeTruthy()
  expect(screen.getByLabelText('启用提示条')).toBeTruthy()
})

it('disables the clear button when no records store is provided', () => {
  render(<SettingsSection t={t} store={createSettingsStore(null)} />)
  const button = screen.getByLabelText('settings.clearRecords') as HTMLButtonElement
  expect(button.disabled).toBe(true)
})

it('reflects external settings changes', () => {
  const store = createSettingsStore(null)
  render(<SettingsSection t={t} store={store} />)
  expect((screen.getByLabelText('settings.styleTag') as HTMLInputElement).checked).toBe(true)

  act(() => {
    store.set({ style: 'mask' })
  })

  expect((screen.getByLabelText('settings.styleMask') as HTMLInputElement).checked).toBe(true)
})

