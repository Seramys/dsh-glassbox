import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'
import { createDictionaryStore } from '../../src/client/store/dictionary.ts'
import { createRecordStore } from '../../src/client/store/records.ts'
import { createSeamClient } from '../../src/client/store/seams.ts'
import { createSettingsStore } from '../../src/client/store/settings.ts'
import { GlassboxPage } from '../../src/client/ui/GlassboxPage.tsx'

afterEach(cleanup)

const t = (key: string): string => key

function mountPage(options: { sessionId?: string } = {}) {
  const store = createSettingsStore(null)
  const records = createRecordStore(null, { now: () => 1700000000000, id: () => 'r' })
  records.append({
    session: 'hashed',
    via: 'replace',
    items: [
      { category: 'phone', ruleId: 'phone', count: 1, previews: ['138****8001'], placeholder: '【手机号】' },
    ],
  })
  const dictionary = createDictionaryStore(null)
  const seams = createSeamClient(undefined)
  const sessionSource = options.sessionId === undefined
    ? undefined
    : { get: () => options.sessionId, subscribe: () => () => {} }
  render(<GlassboxPage t={t} store={store} records={records} dictionary={dictionary} seams={seams} sessionSource={sessionSource} />)
  return { store, records }
}

it('renders the brand and all five tabs', () => {
  mountPage()
  expect(screen.getByText('page.title')).toBeTruthy()
  for (const key of ['overview', 'records', 'flow', 'dictionary', 'settings']) {
    expect(screen.getByRole('tab', { name: new RegExp(`page.tab.${key}`) })).toBeTruthy()
  }
})

it('switches to the records tab and shows masked records', () => {
  mountPage()
  fireEvent.click(screen.getByRole('tab', { name: /page.tab.records/ }))
  expect(screen.getByText('page.records.note')).toBeTruthy()
  expect(screen.getByText('138****8001')).toBeTruthy()
  expect(screen.getByText('【手机号】')).toBeTruthy()
})

it('filters records by category', () => {
  mountPage()
  fireEvent.click(screen.getByRole('tab', { name: /page.tab.records/ }))
  fireEvent.click(screen.getByRole('button', { name: 'category.phone' }))
  expect(screen.getByText('138****8001')).toBeTruthy()
})

it('keeps the page up without a session id and says which scope is shown', () => {
  mountPage()
  expect(screen.getByText('page.stat.session')).toBeTruthy()
  fireEvent.click(screen.getByRole('tab', { name: /page.tab.records/ }))
  expect(screen.getByText('page.scope.all')).toBeTruthy()
})

it('shows the session scope when the host retains a session', () => {
  mountPage({ sessionId: 'session-1' })
  fireEvent.click(screen.getByRole('tab', { name: /page.tab.records/ }))
  expect(screen.getByText('page.scope.session')).toBeTruthy()
})

it('renders the settings tab with the migrated controls', () => {
  const { store } = mountPage()
  fireEvent.click(screen.getByRole('tab', { name: /page.tab.settings/ }))
  expect(screen.getByText('settings.title')).toBeTruthy()
  fireEvent.click(screen.getByLabelText('settings.enabled'))
  expect(store.get().enabled).toBe(false)
})

it('reacts to settings changed outside the page', () => {
  const { store } = mountPage()
  act(() => { store.set({ enabled: false }) })
  expect(screen.getByText('page.overview.off')).toBeTruthy()
})
